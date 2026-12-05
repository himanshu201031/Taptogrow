import type { Metadata } from 'next';
import { AdminQrDetailPage } from '@/views/admin/AdminQrDetailPage.tsx';

export const metadata: Metadata = { title: 'QR Code Details' };

export default function Page() {
  return <AdminQrDetailPage />;
}
