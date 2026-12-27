import { publicPageMetadata } from '@/lib/seo.ts';
import { LegalPage } from '@/views/LegalPage.tsx';

export const metadata = publicPageMetadata({
  title: 'Privacy Policy',
  description:
    'What data Taptogrow collects, why, who we share it with, how long we keep it, and your rights under Indian data protection law.',
  path: '/privacy',
});

export default function Page() {
  return <LegalPage page="privacy" />;
}
