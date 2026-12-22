import type { Metadata } from 'next';
import Link from 'next/link';
import { NOINDEX_ROBOTS } from '../lib/seo.ts';

export const metadata: Metadata = { title: 'Page not found', robots: NOINDEX_ROBOTS };

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#F9F9F9] text-[#1C1C1C] flex flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="font-mono text-sm text-[#005840]">404</p>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link href="/" className="text-sm text-[#1C1C1C]/65 hover:text-[#1C1C1C] underline underline-offset-4">
        Back to Taptogrow
      </Link>
    </main>
  );
}
