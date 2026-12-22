import { configuredAppUrl, PRODUCTION_URL, siteUrl } from '../lib/app-url.ts';
import { HttpError } from './errors.ts';

export function resolvePublicOrigin(headers: Headers): string {
  const configured = configuredAppUrl();
  if (configured) return configured;
  // Printed QR codes must always encode the canonical domain, whatever host served the request.
  if (process.env.NODE_ENV === 'production') return PRODUCTION_URL;
  const rawProto = headers.get('x-forwarded-proto')?.split(',')[0].trim().toLowerCase();
  const proto = rawProto === 'https' ? 'https' : 'http';
  const rawHost = headers.get('x-forwarded-host') || headers.get('host') || 'localhost:3000';
  const firstHost = rawHost.split(',')[0].trim();
  const safeHost = /^[a-zA-Z0-9.-]+(:\d{1,5})?$/.test(firstHost) ? firstHost : 'localhost:3000';
  return `${proto}://${safeHost}`;
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function normalizeOrigin(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.origin : null;
  } catch {
    return null;
  }
}

function isOurOrigin(request: Request, origin: string): boolean {
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const parsed = URL.parse(origin);
  if (!parsed) return false;
  if (host && parsed.host.toLowerCase() === host) return true;
  const canonical = configuredAppUrl() ?? siteUrl();
  try {
    if (parsed.origin === new URL(canonical).origin) return true;
  } catch {
    // A malformed APP_URL cannot match anything.
  }
  return origin === siteUrl();
}

// Lenient check for the public auth entry points (sign-in, sign-up, sign-out) and the Google OAuth
// handshake: a request that names another site is blocked, and non-browser clients that send no
// Origin header still work because those calls carry no ambient session cookie.
export function assertSameOrigin(request: Request): void {
  if (SAFE_METHODS.has(request.method)) return;
  const origin = normalizeOrigin(request.headers.get('origin'));
  if (!origin) return;
  if (!isOurOrigin(request, origin)) {
    throw new HttpError('Cross-site request blocked.', 403);
  }
}

// Strict check for writes that act on a signed-in session (cookie-authenticated API calls).
// Browsers always send Origin (or at least Referer) on such writes, so a missing header means the
// request did not come from our own pages and is refused.
export function assertTrustedOrigin(request: Request): void {
  if (SAFE_METHODS.has(request.method)) return;
  const origin =
    normalizeOrigin(request.headers.get('origin')) ??
    normalizeOrigin(request.headers.get('referer'));
  if (!origin || !isOurOrigin(request, origin)) {
    throw new HttpError('Cross-site request blocked.', 403);
  }
}
