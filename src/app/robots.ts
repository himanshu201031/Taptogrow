import type { MetadataRoute } from 'next';
import { indexingDisabled, siteUrl } from '../lib/app-url.ts';

export default function robots(): MetadataRoute.Robots {
  if (indexingDisabled()) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  const origin = siteUrl();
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
