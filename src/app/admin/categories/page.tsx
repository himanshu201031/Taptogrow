import type { Metadata } from 'next';
import { AdminCategoryTagsPage } from '@/views/admin/AdminCategoryTagsPage.tsx';

export const metadata: Metadata = { title: 'Categories & Tags' };

export default function Page() {
  return <AdminCategoryTagsPage />;
}
