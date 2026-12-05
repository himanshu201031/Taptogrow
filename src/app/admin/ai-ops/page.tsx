import type { Metadata } from 'next';
import { AdminAiOpsPage } from '@/views/admin/AdminAiOpsPage.tsx';

export const metadata: Metadata = { title: 'AI Operations' };

export default function Page() {
  return <AdminAiOpsPage />;
}
