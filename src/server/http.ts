import type { NextRequest } from 'next/server';
import type { z } from 'zod';
import { QR_CATEGORIES, type QrCategory } from '../lib/validation/qr.ts';
import { requireAdmin, requireAuth } from './auth.ts';
import { HttpError } from './errors.ts';
export { resolvePublicOrigin } from './origin.ts';
import { DomainError } from './services/qr-codes.ts';
import type { UserProfile } from './services/users.ts';

const MAX_JSON_BODY_BYTES = 1024 * 1024;

type RouteContext<P> = { params: Promise<P> };
type RouteArgs<P> = { request: NextRequest; params: P };
type RouteHandler<P, Extra = unknown> = (args: RouteArgs<P> & Extra) => Promise<Response> | Response;

export function json(data: unknown, status = 200, headers?: HeadersInit): Response {
  return Response.json(data, { status, headers });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof DomainError) {
    return json({ error: error.message }, error.statusCode);
  }
  if (error instanceof HttpError) {
    return json({ error: error.message }, error.statusCode, error.headers);
  }
  console.error('Unhandled API error:', error);
  return json({ error: 'An unexpected server error occurred.' }, 500);
}

export function publicRoute<P = object>(handler: RouteHandler<P>) {
  return async (request: NextRequest, context: RouteContext<P>): Promise<Response> => {
    try {
      return await handler({ request, params: await context.params });
    } catch (error) {
      return errorResponse(error);
    }
  };
}

function guardedRoute<P>(
  guard: (request: NextRequest) => Promise<UserProfile>,
  handler: RouteHandler<P, { profile: UserProfile }>
) {
  return publicRoute<P>(async (args) => handler({ ...args, profile: await guard(args.request) }));
}

export function authRoute<P = object>(handler: RouteHandler<P, { profile: UserProfile }>) {
  return guardedRoute(requireAuth, handler);
}

export function adminRoute<P = object>(handler: RouteHandler<P, { profile: UserProfile }>) {
  return guardedRoute(requireAdmin, handler);
}

export function parsePositiveInt(raw: string | null | undefined): number | null {
  if (!raw || !/^\d+$/.test(raw)) return null;
  const parsed = Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function requireId(raw: string | undefined, message: string): number {
  const id = parsePositiveInt(raw);
  if (!id) throw new HttpError(message, 400);
  return id;
}

export async function readJsonBody(request: Request): Promise<unknown> {
  // Reject before downloading when the client declares an oversized body.
  if (Number(request.headers.get('content-length') ?? '0') > MAX_JSON_BODY_BYTES) {
    throw new HttpError('Request body is too large.', 413);
  }
  if (!request.body) return {};
  // Count as we stream, because chunked requests carry no trustworthy Content-Length.
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_JSON_BODY_BYTES) {
      await reader.cancel();
      throw new HttpError('Request body is too large.', 413);
    }
    chunks.push(value);
  }
  const text = Buffer.concat(chunks).toString('utf8');
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new HttpError('Invalid JSON body.', 400);
  }
}

export async function parseBody<S extends z.ZodType>(
  request: Request,
  schema: S,
  fallbackMessage: string
): Promise<z.output<S>> {
  const parsed = schema.safeParse(await readJsonBody(request));
  if (!parsed.success) {
    throw new HttpError(parsed.error.issues[0]?.message ?? fallbackMessage, 400);
  }
  return parsed.data;
}

export function daysParam(request: NextRequest, fallback = 14): number {
  return parsePositiveInt(request.nextUrl.searchParams.get('days')) ?? fallback;
}

export function categoryParam(request: NextRequest): QrCategory | undefined {
  const raw = request.nextUrl.searchParams.get('category');
  return raw && (QR_CATEGORIES as readonly string[]).includes(raw) ? (raw as QrCategory) : undefined;
}

// Mirrors Express `trust proxy: 1`: the last X-Forwarded-For hop is the one added by our own proxy.
export function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const lastHop = forwarded?.split(',').pop()?.trim();
  return lastHop || request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function safeDownloadFilename(raw: string): string {
  const cleaned = raw.replace(/[^A-Za-z0-9._-]/g, '-');
  return cleaned.length > 0 ? cleaned : 'download';
}

export const SVG_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";

// Streams events to the client as newline-delimited JSON. A failure after the response has started
// cannot change the status code, so it is sent as a final { type: 'error' } event.
export function ndjsonResponse(events: AsyncIterable<unknown>): Response {
  const encoder = new TextEncoder();
  const iterator = events[Symbol.asyncIterator]();
  const line = (value: unknown) => encoder.encode(`${JSON.stringify(value)}\n`);
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        const { value, done } = await iterator.next();
        if (done) controller.close();
        else controller.enqueue(line(value));
      } catch (error) {
        const known = error instanceof DomainError || error instanceof HttpError;
        if (!known) console.error('Unhandled API stream error:', error);
        controller.enqueue(line({ type: 'error', error: known ? error.message : 'An unexpected server error occurred.' }));
        controller.close();
      }
    },
    async cancel() {
      await iterator.return?.();
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}

export function fileResponse(
  body: string | Uint8Array,
  contentType: string,
  options?: { filename?: string; headers?: Record<string, string> }
): Response {
  const headers = new Headers({ 'Content-Type': contentType, ...options?.headers });
  if (options?.filename) {
    headers.set('Content-Disposition', `attachment; filename="${safeDownloadFilename(options.filename)}"`);
  }
  return new Response(body as BodyInit, { headers });
}
