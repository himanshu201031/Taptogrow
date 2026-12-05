import type { Metadata } from 'next';
import { AdminChangeRequestsPage } from '@/views/admin/AdminChangeRequestsPage.tsx';

export const metadata: Metadata = { title: 'Change Requests' };

export default function Page() {
  return <AdminChangeRequestsPage />;
}
