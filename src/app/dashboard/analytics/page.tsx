import type { Metadata } from 'next';
import { AnalyticsPanel } from '@/components/AnalyticsPanel.tsx';
import { WorkspaceShell } from '@/components/WorkspaceShell.tsx';

export const metadata: Metadata = { title: 'Analytics' };

export default function Page() {
  return (
    <WorkspaceShell mode="customer" breadcrumb="Dashboard / Analytics">
      <AnalyticsPanel mode="customer" />
    </WorkspaceShell>
  );
}
