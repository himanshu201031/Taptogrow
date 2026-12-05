import type { Metadata } from 'next';
import { AdminCategoryPage } from '@/views/admin/AdminCategoryPage.tsx';

export const metadata: Metadata = { title: 'Google Reviews' };

export default function Page() {
  return <AdminCategoryPage category="google_review" />;
}
