import type { NextConfig } from 'next';

const isProduction = process.env.NODE_ENV === 'production';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Nothing on FolioQR is meant to be embedded, so refusing frames blocks clickjacking outright.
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
  async headers() {
    return [
      { source: '/:path*', headers: [...securityHeaders, ...noindexHeaders] },
      // API payloads are per-session or cost real money to produce; never let a cache hold them.
      { source: '/api/:path*', headers: [{ key: 'Cache-Control', value: 'no-store' }] },
    ];
  },
  async redirects() {
    return [
      { source: '/signin', destination: '/login', permanent: true },
      // One policy page, two familiar entry points.
      { source: '/privacy', destination: '/terms#privacy', permanent: true },
    ];
  },
};

export default nextConfig;
