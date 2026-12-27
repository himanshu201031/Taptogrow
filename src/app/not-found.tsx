import type { Metadata } from 'next';
import Link from 'next/link';
import { NOINDEX_ROBOTS } from '../lib/seo.ts';

export const metadata: Metadata = { title: 'Page not found', robots: NOINDEX_ROBOTS };

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F9F9F9] text-[#1C1C1C] flex flex-col items-center justify-center px-6 py-16 text-center">
      <Link href="/" aria-label="Taptogrow home" className="inline-flex items-center gap-2.5 mb-10">
        <span className="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[28%] border border-[#1C1C1C]/10 bg-white shadow-[0_1px_3px_rgba(28,28,28,0.12)] size-10">
          <img src="/logo-mark.png" alt="" width={512} height={512} className="size-[82%] object-contain" />
        </span>
        <span className="text-xl font-semibold tracking-tight">Taptogrow</span>
      </Link>

      <p className="font-mono text-sm text-[#005840]">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Page not found</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5E5E5E] sm:text-base">
        The page you asked for does not exist or has moved. Try one of the links below.
      </p>

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1C1C1C] px-7 text-sm font-semibold text-[#E7FF25] transition-colors hover:bg-[#005840]"
        >
          Back to home
        </Link>
        <Link
          href="/login"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#1C1C1C]/15 bg-white px-7 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#F1F3EE]"
        >
          Sign in
        </Link>
      </div>

      <nav aria-label="Legal" className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[#5E5E5E]">
        <Link href="/terms" className="underline underline-offset-4 hover:text-[#1C1C1C]">
          Terms of Service
        </Link>
        <Link href="/privacy" className="underline underline-offset-4 hover:text-[#1C1C1C]">
          Privacy Policy
        </Link>
      </nav>
    </main>
  );
}