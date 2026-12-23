import type { Metadata } from 'next';
import { AdminBusinessLinksPage } from '@/views/admin/AdminBusinessLinksPage.tsx';

export const metadata: Metadata = { title: 'Edit Smart Hub Page' };

export default function Page() {
  return <AdminBusinessLinksPage />;
}
