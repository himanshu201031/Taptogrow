import type { Metadata } from 'next';
import { CustomerQrDetailPage } from '@/views/customer/CustomerQrDetailPage.tsx';

export const metadata: Metadata = { title: 'QR Code Details' };

export default function Page() {
  return <CustomerQrDetailPage />;
}
