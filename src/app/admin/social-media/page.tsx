import type { Metadata } from 'next';
import { AdminCategoryPage } from '@/views/admin/AdminCategoryPage.tsx';

export const metadata: Metadata = { title: 'Social Media' };

export default function Page() {
  return <AdminCategoryPage category="social_media" />;
}
