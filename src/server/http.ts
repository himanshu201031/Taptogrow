import crypto from 'node:crypto';
import { isIP } from 'node:net';
import type { NextRequest } from 'next/server';
import type { z } from 'zod';
import { QR_CATEGORIES, type QrCategory } from '../lib/validation/qr.ts';
import { requireAdmin, requireAuth } from './auth.ts';
import { HttpError } from './errors.ts';
import { logError } from './observability.ts';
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

type ErrorContext = {
  requestId?: string;
  method?: string;
  path?: string;
};

export function errorResponse(error: unknown, context: ErrorContext = {}): Response {
  const headers = new Headers();
  if (context.requestId) headers.set('x-request-id', context.requestId);

  if (error instanceof DomainError) {
    return json({ error: error.message }, error.statusCode, headers);
  }
  if (error instanceof HttpError) {
    const merged = new Headers(error.headers);
    if (context.requestId) merged.set('x-request-id', context.requestId);
    return json({ error: error.message }, error.statusCode, merged);
  }

  logError('api.unhandled', error, {
    requestId: context.requestId,
    method: context.method,
    path: context.path,
  });
  return json(
    { error: 'An unexpected server error occurred.', requestId: context.requestId },
    500,
    headers
  );
}

export function publicRoute<P = object>(handler: RouteHandler<P>) {
  return async (request: NextRequest, context: RouteContext<P>): Promise<Response> => {
    const requestId = crypto.randomUUID();
    try {
      const response = await handler({ request, params: await context.params });
      try {
        response.headers.set('x-request-id', requestId);
      } catch {
        // A response with immutable headers still reaches the client; the ID stays in the logs.
      }
      return response;
    } catch (error) {
      return errorResponse(error, {
        requestId,
        method: request.method,
        path: request.nextUrl?.pathname ?? new URL(request.url).pathname,
      });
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

// Accepts a bare IP, an IPv4 address with a port, or a bracketed IPv6 address. Returns null for
// anything else, so a spoofed header value becomes "unknown" instead of a fake identity.
function normalizeIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let value = raw.trim().replace(/^"|"$/g, '');
  if (!value) return null;
  if (value.startsWith('[')) {
    const end = value.indexOf(']');
    if (end > 1) value = value.slice(1, end);
  } else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(value)) {
    value = value.slice(0, value.lastIndexOf(':'));
  }
  return isIP(value) !== 0 ? value.toLowerCase() : null;
}

// Trusted client IP for rate limits.
// 1. TRUSTED_PROXY_IP_HEADER names the header your edge or reverse proxy overwrites with the peer
//    address (for example "x-real-ip" behind Nginx, "cf-connecting-ip" behind Cloudflare, or
//    "x-vercel-forwarded-for" on Vercel). Only that header is read when it is set.
// 2. Without it, X-Forwarded-For is read at TRUSTED_PROXY_HOPS from the right (default 1). That hop is
//    the one your own proxy appended; values a client put to its left are ignored.
// Values that are not valid IP addresses are rejected, so the request falls back to "unknown".
export function clientIp(request: Request): string {
  const trustedHeader = process.env.TRUSTED_PROXY_IP_HEADER?.trim().toLowerCase();
  if (trustedHeader) {
    return normalizeIp(request.headers.get(trustedHeader)?.split(',')[0]) ?? 'unknown';
  }
  const rawHops = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? '1', 10);
  const hops = Number.isFinite(rawHops) ? Math.min(10, Math.max(1, rawHops)) : 1;
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((part) => part.trim()).filter(Boolean);
    const ip = normalizeIp(parts[parts.length - hops]);
    if (ip) return ip;
  }
  return 'unknown';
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
        if (!known) logError('api.stream.unhandled', error);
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
