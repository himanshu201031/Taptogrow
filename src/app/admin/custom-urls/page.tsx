import type { Metadata } from 'next';
import { AdminCategoryPage } from '@/views/admin/AdminCategoryPage.tsx';

export const metadata: Metadata = { title: 'Custom URLs' };

export default function Page() {
  return <AdminCategoryPage category="custom_url" />;
}
