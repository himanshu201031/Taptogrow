import type { Metadata } from 'next';
import { AnalyticsPanel } from '@/components/AnalyticsPanel.tsx';
import { WorkspaceShell } from '@/components/WorkspaceShell.tsx';

export const metadata: Metadata = { title: 'Analytics' };

export default function Page() {
  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Analytics">
      <AnalyticsPanel mode="admin" />
    </WorkspaceShell>
  );
}
