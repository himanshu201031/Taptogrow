import type { Metadata } from 'next';
import { CustomerProfilePage } from '@/views/customer/CustomerProfilePage.tsx';

export const metadata: Metadata = { title: 'Profile' };

export default function Page() {
  return <CustomerProfilePage mode="admin" />;
}
