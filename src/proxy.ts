import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { clientIp } from './server/http.ts';
import { qrScanRateLimiter } from './server/security/rate-limit.ts';
import { recordScanForPublicCode, resolvePublicQr } from './server/public-resolver.ts';

const QR_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function isPrefetch(request: NextRequest): boolean {
  return (
    request.headers.has('next-router-prefetch') ||
    request.headers.get('purpose') === 'prefetch' ||
    request.headers.get('sec-purpose')?.includes('prefetch') === true
  );
}

function renderPage(request: NextRequest, status: number, headers: Record<string, string>): NextResponse {
  if (status === 200) return NextResponse.next({ headers });
  // Rewriting to the same URL hangs the dev server (it proxies the request to itself).
  // Continue to the same page instead and set the status on the response.
  return NextResponse.next({ status, headers });
}

export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<NextResponse> {
  const ip = clientIp(request);
  const scanLimit = await qrScanRateLimiter.consume(ip);
  if (!scanLimit.allowed) {
    return new NextResponse('Too many requests. Please try again later.', {
      status: 429,
      headers: {
        'Retry-After': String(scanLimit.retryAfterSeconds),
        'Cache-Control': 'no-store',
      },
    });
  }

  const [, rawCode] = request.nextUrl.pathname.split('/').filter(Boolean);
  const code = safeDecode(rawCode ?? '');

  const decision = await resolvePublicQr(code);

  if (decision.live && !isPrefetch(request)) {
    event.waitUntil(
      recordScanForPublicCode(
        decision.publicCode,
        request.headers.get('user-agent') ?? undefined,
        decision.qrCodeId
      ).catch((error) => console.error('Failed to record QR scan event:', error))
    );
  }

  return renderPage(request, decision.statusCode, QR_CACHE_HEADERS);
}

export const config = {
  matcher: ['/q/:code'],
};
