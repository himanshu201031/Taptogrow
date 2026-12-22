'use client';

import type { ReactNode } from 'react';
import { ConfirmProvider } from '../components/ConfirmDialog.tsx';
import { RouteTransition } from '../components/RouteTransition.tsx';
import { AuthProvider } from '../context/AuthContext.tsx';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ConfirmProvider>
        <RouteTransition>{children}</RouteTransition>
      </ConfirmProvider>
    </AuthProvider>
  );
}
