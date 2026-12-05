import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { indexingDisabled } from '../lib/app-url.ts';
import { resolvePublicOrigin } from '../server/origin.ts';

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (indexingDisabled()) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  const origin = resolvePublicOrigin(await headers());
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/login', '/signup'],
      disallow: ['/api/', '/dashboard/', '/admin/', '/q/', '/hub/', '/review/', '/activate/'],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
