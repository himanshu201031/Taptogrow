import type { Metadata } from 'next';
import { CustomerQrListPage } from '@/views/customer/CustomerQrListPage.tsx';

export const metadata: Metadata = { title: 'My QR Codes' };

export default function Page() {
  return <CustomerQrListPage />;
}
