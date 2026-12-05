import type { Metadata } from 'next';
import { DynamicQrGeneratorPage } from '@/views/customer/DynamicQrGeneratorPage.tsx';

export const metadata: Metadata = { title: 'QR Generator' };

export default function Page() {
  return <DynamicQrGeneratorPage />;
}
