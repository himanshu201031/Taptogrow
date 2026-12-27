import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';
const isDevelopment = process.env.NODE_ENV === 'development';

// Baseline CSP for statically rendered pages. Next's inline bootstrap needs either a nonce
// (which forces every page to render dynamically) or 'unsafe-inline'; the rest of the policy
// still blocks third-party scripts, plugins, base-tag injection and form hijacking.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://cdn.21st.dev",
  "font-src 'self' data:",
  "connect-src 'self'",
  "media-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isProduction ? ['upgrade-insecure-requests'] : []),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Nothing on Taptogrow is meant to be embedded, so refusing frames blocks clickjacking outright.
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  // Only meaningful over HTTPS; sending it from localhost would pin dev to HTTPS.
  ...(isProduction
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
];

// Staging and preview deployments set SITE_NOINDEX=true so they never reach a search index.
const noindexHeaders =
  process.env.SITE_NOINDEX === 'true' ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : [];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  trailingSlash: false,
  // The preview browser opens the dev server at 127.0.0.1; allow it for HMR and dev assets.
  allowedDevOrigins: ['127.0.0.1'],
  async headers() {
    return [
      { source: '/:path*', headers: [...securityHeaders, ...noindexHeaders] },
      // API payloads are per-session or cost real money to produce; never let a cache hold them.
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
      // Local fonts never change without a file name change.
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // Landing and gallery images change rarely; cache them for a day and revalidate in the background.
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
  },
  async redirects() {
    return [
      { source: '/signin', destination: '/login', permanent: true },
      // Legacy printed links: /hub/:code and /review/:code now resolve to the permanent /q/:code page.
      { source: '/hub/:code', destination: '/q/:code', permanent: true },
      { source: '/review/:code', destination: '/q/:code', permanent: true },
    ];
  },
};

export default nextConfig;
