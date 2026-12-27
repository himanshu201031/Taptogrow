import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { siteUrl } from '../lib/app-url.ts';
import { APP_THEME_BOOT_SCRIPT } from '../lib/appThemeBoot.ts';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, INDEX_ROBOTS, SITE_NAME } from '../lib/seo.ts';
import './fonts.css';
import './globals.css';
import { Preloader } from '../components/Preloader.tsx';
import { Providers } from './providers.tsx';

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
        <link rel="preload" href="/fonts/geist-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/geist-mono-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/logo-mark-white.png" as="image" type="image/png" />
      </head>
      <body className="bg-[#F9F9F9] text-[#1C1C1C] antialiased selection:bg-[#E7FF25] selection:text-[#1C1C1C]">
        <Preloader />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
