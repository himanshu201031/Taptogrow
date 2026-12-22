'use client';

import Link from 'next/link';
import { useEffect } from 'react';

// Catches render errors in any route segment, so a bad payload shows a recoverable page instead of a blank screen.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error:', error);
  }, [error]);

  return (
    <main className="min-h-screen bg-[#F9F9F9] text-[#1C1C1C] flex flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm text-[#005840]">Something broke</p>
      <h1 className="text-2xl font-bold">This page could not load</h1>
      <p className="max-w-sm text-sm text-[#1C1C1C]/60">
        The rest of Taptogrow is unaffected. Try again, and if it keeps happening come back in a moment.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center rounded-xl bg-[#E7FF25] px-5 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#D6EE1B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005840]"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-xl border border-[#1C1C1C]/[0.16] px-5 text-sm font-medium text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]/30 hover:bg-white/[0.08]"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
