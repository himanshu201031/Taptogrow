import { publicPageMetadata } from '@/lib/seo.ts';
import { LegalPage } from '@/views/LegalPage.tsx';

export const metadata = publicPageMetadata({
  title: 'Terms & Privacy Policy',
  description:
    'How the FolioQR AI review assistant works, what customers control, the Google and Indian consumer rules we follow, and what business owners are responsible for.',
  path: '/terms',
});

export default function Page() {
  return <LegalPage />;
}
