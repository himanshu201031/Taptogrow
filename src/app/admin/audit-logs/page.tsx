import type { Metadata } from 'next';
import { AdminAuditLogsPage } from '@/views/admin/AdminAuditLogsPage.tsx';

export const metadata: Metadata = { title: 'Audit Logs' };

export default function Page() {
  return <AdminAuditLogsPage />;
}
