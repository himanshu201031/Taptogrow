import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteUrl } from '../lib/app-url.ts';
import { APP_THEME_BOOT_SCRIPT } from '../lib/appThemeBoot.ts';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, INDEX_ROBOTS, SITE_NAME } from '../lib/seo.ts';
import './globals.css';
import { Providers } from './providers.tsx';

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Caveat:wght@600;700&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Geist:wght@100..900&family=Geist+Mono:wght@100..900&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: DEFAULT_TITLE, template: `%s | ${SITE_NAME}` },
  description: DEFAULT_DESCRIPTION,
  openGraph: { type: 'website', siteName: SITE_NAME, locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
  robots: INDEX_ROBOTS,
};

export const viewport: Viewport = {
  themeColor: '#F9F9F9',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: APP_THEME_BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Loaded by family name (not next/font) because the canvas renderers reference "Outfit" etc. literally. */}
        <link href={GOOGLE_FONTS_URL} rel="stylesheet" />
      </head>
      <body className="bg-[#F9F9F9] text-[#1C1C1C] antialiased selection:bg-[#E7FF25] selection:text-[#1C1C1C]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
