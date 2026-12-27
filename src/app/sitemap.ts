import type { MetadataRoute } from 'next';
import { siteUrl } from '../lib/app-url.ts';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl();
  return [
    { url: `${origin}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${origin}/terms`, lastModified: '2026-12-27', changeFrequency: 'yearly', priority: 0.4 },
    { url: `${origin}/privacy`, lastModified: '2026-12-27', changeFrequency: 'yearly', priority: 0.4 },
    { url: `${origin}/login`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${origin}/signup`, changeFrequency: 'monthly', priority: 0.7 },
  ];
}
