'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import ChessGridTransition from './ui/chess-grid-transition.tsx';

// Plays the staggered grid page transition on every route change across the site.
export function RouteTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ChessGridTransition transitionKey={pathname} duration={0.55} gridSize={6} color="#005840">
      {children}
    </ChessGridTransition>
  );
}
