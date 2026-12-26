import type { Metadata } from 'next';
import { AdminQrListPage } from '@/views/admin/AdminQrListPage.tsx';

export const metadata: Metadata = { title: 'QR Stands' };

export default function Page() {
  return <AdminQrListPage />;
}
