import type { Metadata } from 'next';

export const SITE_NAME = 'Taptogrow';
export const DEFAULT_TITLE = 'Taptogrow — NFC + QR Stands & Review Cards for Local Businesses';
export const DEFAULT_DESCRIPTION =
  'One tap opens your shop page: Google reviews, WhatsApp, menu, maps and social links in one place. Edit the page and its design anytime — the printed QR or NFC box never changes.';

export const INDEX_ROBOTS: Metadata['robots'] = {
  index: true,
  follow: true,
  googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
};

export const NOINDEX_ROBOTS: Metadata['robots'] = { index: false, follow: false };

export const OG_IMAGE_ALT = 'Taptogrow — one permanent page for Google reviews, socials and menus';
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

// A page that sets its own openGraph block replaces the inherited one, image included, so each block names the image.
const OPEN_GRAPH_BASE: NonNullable<Metadata['openGraph']> = {
  type: 'website',
  siteName: SITE_NAME,
  locale: 'en_US',
  images: [{ url: '/opengraph-image', ...OG_IMAGE_SIZE, alt: OG_IMAGE_ALT }],
};

// Metadata for a public, indexable page. `path` is its canonical path, resolved against metadataBase.
export function publicPageMetadata(options: { title?: string; description: string; path: string }): Metadata {
  const { title, description, path } = options;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { ...OPEN_GRAPH_BASE, title: title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE, description, url: path },
    robots: INDEX_ROBOTS,
  };
}

// Metadata for pages that must stay out of search: signed-in workspaces and per-QR public pages.
export function privatePageMetadata(options: { title: Metadata['title']; description?: string; path?: string }): Metadata {
  const { title, description, path } = options;
  return {
    title,
    description,
    alternates: path ? { canonical: path } : undefined,
    robots: NOINDEX_ROBOTS,
  };
}
