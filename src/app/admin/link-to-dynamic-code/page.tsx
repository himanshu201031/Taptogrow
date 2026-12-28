import type { Metadata } from 'next';
import { AdminDynamicCodePage } from '@/views/admin/AdminDynamicCodePage.tsx';

export const metadata: Metadata = { title: 'Link to dynamic code' };

export default function Page() {
  return <AdminDynamicCodePage />;
}
