import type { Metadata } from 'next';
import { AdminInquiriesPage } from '@/views/admin/AdminInquiriesPage.tsx';

export const metadata: Metadata = { title: 'Inquiries' };

export default function Page() {
  return <AdminInquiriesPage />;
}
