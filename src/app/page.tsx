import { siteUrl } from '@/lib/app-url.ts';
import { DEFAULT_DESCRIPTION, publicPageMetadata, SITE_NAME } from '@/lib/seo.ts';
import { LandingPage } from '@/views/LandingPage.tsx';

export const metadata = publicPageMetadata({ description: DEFAULT_DESCRIPTION, path: '/' });

const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: SITE_NAME,
  url: siteUrl(),
  description: DEFAULT_DESCRIPTION,
  serviceType: 'Custom NFC + QR stands with a branded Smart Hub page',
  provider: {
    '@type': 'Organization',
    name: SITE_NAME,
    url: siteUrl(),
  },
  featureList: [
    'Custom NFC + QR acrylic stand personalised with your logo and brand colours',
    'One branded Smart Hub page for Google reviews, WhatsApp, menu, maps and social links',
    'Tap with NFC or scan the QR code — no app needed for customers',
    'Update links and page design anytime without reprinting the QR code',
  ],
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
