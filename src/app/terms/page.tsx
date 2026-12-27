import { publicPageMetadata } from '@/lib/seo.ts';
import { LegalPage } from '@/views/LegalPage.tsx';

export const metadata = publicPageMetadata({
  title: 'Terms of Service',
  description:
    'Order, design approval, delivery, refund, warranty and acceptable use rules for Taptogrow stands and Smart Hub pages.',
  path: '/terms',
});

export default function Page() {
  return <LegalPage page="terms" />;
}
