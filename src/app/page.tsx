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
    'Permanent system-assigned /q/[code] link on every QR box',
    'Google Review & Social Media print-ready templates',
    'Batch A4 PDF, SVG, and CSV exports',
    'Shop page with links the owner edits anytime',
  ],
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <LandingPage />
    </>
  );
}
