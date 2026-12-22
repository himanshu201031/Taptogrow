import { siteUrl } from '@/lib/app-url.ts';
import { DEFAULT_DESCRIPTION, publicPageMetadata, SITE_NAME } from '@/lib/seo.ts';
import { LandingPage } from '@/views/LandingPage.tsx';

export const metadata = publicPageMetadata({ description: DEFAULT_DESCRIPTION, path: '/' });

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: SITE_NAME,
  url: siteUrl(),
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'All',
  description: DEFAULT_DESCRIPTION,
  featureList: [
    'Permanent system-assigned /q/[code] link on every QR and NFC box',
    'One editable shop page with Google review, WhatsApp, menu, maps and social buttons',
    'Per-box page design with themes, fonts, cover image and custom layers',
    'Print-ready A4 PDF, SVG and PNG exports with ISO quiet zones',
    'Batch box creation with combined PDF, ZIP and CSV inventory exports',
  ],
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl(),
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <LandingPage supportEmail={process.env.SUPPORT_EMAIL?.trim() || 'support@premdivyan.dev'} />
    </>
  );
}
