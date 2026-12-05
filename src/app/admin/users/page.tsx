import type { Metadata } from 'next';
import { AdminUsersPage } from '@/views/admin/AdminUsersPage.tsx';

export const metadata: Metadata = { title: 'Users' };

export default function Page() {
  return <AdminUsersPage />;
}
