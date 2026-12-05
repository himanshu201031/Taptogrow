import type { Metadata } from 'next';
import { AdminBatchesPage } from '@/views/admin/AdminBatchesPage.tsx';

export const metadata: Metadata = { title: 'Batches & Export' };

export default function Page() {
  return <AdminBatchesPage />;
}
