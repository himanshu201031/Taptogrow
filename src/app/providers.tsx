'use client';

import type { ReactNode } from 'react';
import { ConfirmProvider } from '../components/ConfirmDialog.tsx';
import { Preloader } from '../components/Preloader.tsx';
import { AuthProvider } from '../context/AuthContext.tsx';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <ConfirmProvider>
        <Preloader />
        {children}
      </ConfirmProvider>
    </AuthProvider>
  );
}
