import type { Metadata } from 'next';
import { AdminTemplatesPage } from '@/views/admin/AdminTemplatesPage.tsx';

export const metadata: Metadata = { title: 'Print Templates' };

export default function Page() {
  return <AdminTemplatesPage />;
}
