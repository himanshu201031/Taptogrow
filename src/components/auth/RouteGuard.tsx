'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { RouteSkeleton } from '../Skeleton.tsx';

export function RouteGuard({ adminOnly = false, children }: { adminOnly?: boolean; children: ReactNode }) {
  const { profile, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const redirectTo = profile
    ? adminOnly && profile.role !== 'admin'
      ? '/dashboard'
      : null
    : loading
      ? null
      : `/login?next=${encodeURIComponent(pathname)}`;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (!profile || redirectTo) {
    return <RouteSkeleton />;
  }

  return <>{children}</>;
}
