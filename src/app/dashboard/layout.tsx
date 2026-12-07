import type { ReactNode } from 'react';
import { RouteGuard } from '@/components/auth/RouteGuard.tsx';
import { AppThemeScope } from '@/lib/appTheme.ts';
import { privatePageMetadata } from '@/lib/seo.ts';

export const metadata = privatePageMetadata({
  title: 'Dashboard',
  description: 'Manage dynamic QR codes, print templates, and scan performance.',
});

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppThemeScope />
      <RouteGuard>{children}</RouteGuard>
    </>
  );
}
