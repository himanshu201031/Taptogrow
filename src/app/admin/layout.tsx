import type { ReactNode } from 'react';
import { RouteGuard } from '@/components/auth/RouteGuard.tsx';
import { AppThemeScope } from '@/lib/appTheme.ts';
import { privatePageMetadata } from '@/lib/seo.ts';

export const metadata = privatePageMetadata({
  title: { default: 'Admin Console', template: '%s — Admin | Taptogrow' },
  description: 'Taptogrow administrative operations, batch fulfillment, and audit logs.',
});

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppThemeScope />
      <RouteGuard adminOnly>{children}</RouteGuard>
    </>
  );
}
