import type { Metadata } from 'next';
import { AdminBusinessesPage } from '@/views/admin/AdminBusinessesPage.tsx';

export const metadata: Metadata = { title: 'Businesses' };

export default function Page() {
  return <AdminBusinessesPage />;
}
