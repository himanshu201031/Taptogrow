import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'off' },
];

// Staging and preview deployments set SITE_NOINDEX=true so they never reach a search index.
const noindexHeaders =
  process.env.SITE_NOINDEX === 'true' ? [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] : [];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  trailingSlash: false,
  async headers() {
    return [{ source: '/:path*', headers: [...securityHeaders, ...noindexHeaders] }];
  },
  async redirects() {
    return [{ source: '/signin', destination: '/login', permanent: true }];
  },
};

export default nextConfig;
