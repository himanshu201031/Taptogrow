import type { Metadata } from 'next';
import { AdminBusinessLinksPage } from '@/views/admin/AdminBusinessLinksPage.tsx';

export const metadata: Metadata = { title: 'Business Links' };

export default function Page() {
  return <AdminBusinessLinksPage />;
}
