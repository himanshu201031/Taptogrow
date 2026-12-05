import type { Metadata } from 'next';
import { CustomerBusinessPage } from '@/views/customer/CustomerBusinessPage.tsx';

export const metadata: Metadata = { title: 'Smart Hub' };

export default function Page() {
  return <CustomerBusinessPage />;
}
