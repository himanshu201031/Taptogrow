'use client';

import type { ReactNode } from 'react';
import { ConfirmProvider } from '../components/ConfirmDialog.tsx';
import { SiteMotion } from '../components/SiteMotion.tsx';
import { AuthProvider } from '../context/AuthContext.tsx';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ConfirmProvider>
        {children}
        <SiteMotion />
      </ConfirmProvider>
    </AuthProvider>
  );
}
