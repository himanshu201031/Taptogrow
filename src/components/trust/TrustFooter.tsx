'use client';

import { ArrowRight, ArrowUpRight, Mail, QrCode, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { TrustMark } from './TrustNav.tsx';

export function TrustLookup() {
  const router = useRouter();
  const [code, setCode] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    router.push(`/q/${encodeURIComponent(clean)}`);
  };

  return (
    <section id="lookup" className="border-t border-[#E4E6E3] py-14 sm:py-16">
      <div className="trust-wrap">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center" data-reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#1C1C1C]/12 bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#005840]">
            <QrCode className="size-3.5" aria-hidden="true" />
            Have a box?
          </span>
          <h2 className="mt-4 text-2xl font-medium tracking-[-0.03em] text-[#1C1C1C] sm:text-3xl">
            Enter the code under your QR square.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#5E5E5E] sm:text-base">
            The code opens the shop page that belongs to that box.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 flex w-full max-w-md flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="e.g. A8F2K9M4"
              aria-label="QR box code"
              autoComplete="off"
              spellCheck={false}
              className="h-12 flex-1 rounded-full border border-[#1C1C1C]/15 bg-white px-5 font-mono text-sm uppercase tracking-wider text-[#1C1C1C] placeholder:text-[#1C1C1C]/35 focus:border-[#005840] focus:outline-none focus:ring-2 focus:ring-[#005840]/20"
            />
            <button
              type="submit"
              className="inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1C1C1C] px-6 text-sm font-semibold text-[#E7FF25] transition-colors hover:bg-[#005840]"
            >
              Open page
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

interface TrustFooterProps {
  isSignedIn: boolean;
  workspacePath: string;
  supportEmail: string;
}

const LINK_CLASS = 'text-sm text-[#F9F9F9]/60 transition-colors duration-200 hover:text-[#E7FF25]';
const COLUMN_TITLE = 'font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F9F9F9]/40';

export function TrustFooter({ isSignedIn, workspacePath, supportEmail }: TrustFooterProps) {
  const ctaHref = isSignedIn ? workspacePath : '/signup';
  const ctaLabel = isSignedIn ? 'Open workspace' : 'Create account';
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about Taptogrow')}`;

  return (
    <footer className="trust-dark relative overflow-hidden bg-[#141414] text-[#F9F9F9]">
      <section id="get-started" className="trust-wrap pt-16 sm:pt-24">
        <div className="flex flex-col items-center text-center" data-reveal>
          <div className="flex items-center gap-2 text-3xl font-medium tracking-[-0.04em] sm:gap-3 sm:text-5xl lg:text-6xl">
            <span>Trust</span>
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-full bg-[#E7FF25] text-[#1C1C1C] sm:size-11 lg:size-13"
            >
              <Sparkles className="size-5 sm:size-6 lg:size-7" />
            </span>
            <span>Tapper</span>
          </div>
          <p className="mt-3 font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-[#F9F9F9]/45">
            From counter to Google reviews
          </p>

          <div className="mt-8 w-full max-w-4xl rounded-[32px] border border-[#F9F9F9]/10 bg-[#0F0F0F] px-6 py-10 sm:rounded-[40px] sm:px-10 sm:py-14">
            <h2 className="mx-auto max-w-2xl text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl lg:text-5xl">
              Have a shop? Let&apos;s get it reviewed.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#F9F9F9]/60 sm:text-lg">
              Create your page, choose a design, and let your counter do the asking. No commitment.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={ctaHref}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#E7FF25] px-7 text-sm font-semibold text-[#1C1C1C] shadow-[0_10px_30px_-10px_rgba(231,255,37,0.5)] transition-colors hover:bg-[#d6ee1b]"
              >
                {ctaLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href={mailto}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#F9F9F9]/20 px-7 text-sm font-medium text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/8"
              >
                <Mail className="size-4 text-[#E7FF25]" aria-hidden="true" />
                Ask about printing
              </a>
            </div>
            <p className="mt-6 text-sm text-[#F9F9F9]/45">
              Questions? Write to{' '}
              <a
                href={`mailto:${supportEmail}`}
                className="text-[#F9F9F9]/80 underline underline-offset-4 transition-colors hover:text-[#E7FF25]"
              >
                {supportEmail}
              </a>
            </p>
          </div>
        </div>
      </section>

      <div className="trust-wrap mt-16 grid gap-10 border-t border-[#F9F9F9]/10 pt-12 sm:mt-20 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Link href="/" aria-label="Taptogrow home" className="inline-flex items-center gap-2.5">
            <TrustMark className="size-9" />
            <span className="text-xl font-semibold tracking-tight">Taptogrow</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#F9F9F9]/55">
            One printed box, one permanent QR code, and one shop page for your reviews, WhatsApp, menu, map and social
            links.
          </p>
          <a
            href={`mailto:${supportEmail}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#F9F9F9]/80 transition-colors hover:text-[#E7FF25]"
          >
            <Mail className="size-4" aria-hidden="true" />
            {supportEmail}
          </a>
        </div>

        <nav aria-label="Explore" className="lg:col-span-3">
          <p className={COLUMN_TITLE}>Explore</p>
          <ul className="mt-4 space-y-3">
            <li>
              <a href="#bestsellers" className={LINK_CLASS}>
                Bestsellers
              </a>
            </li>
            <li>
              <a href="#professions" className={LINK_CLASS}>
                Shop by Profession
              </a>
            </li>
            <li>
              <a href="#print-gallery" className={LINK_CLASS}>
                Print Gallery
              </a>
            </li>
            <li>
              <a href="#how" className={LINK_CLASS}>
                How It Works
              </a>
            </li>
            <li>
              <a href="#process" className={LINK_CLASS}>
                Process
              </a>
            </li>
            <li>
              <a href="#care" className={LINK_CLASS}>
                Care
              </a>
            </li>
            <li>
              <a href="#faq" className={LINK_CLASS}>
                FAQ
              </a>
            </li>
          </ul>
        </nav>

        <nav aria-label="Account" className="lg:col-span-2">
          <p className={COLUMN_TITLE}>Account</p>
          <ul className="mt-4 space-y-3">
            <li>
              <Link href={ctaHref} className={LINK_CLASS}>
                {isSignedIn ? 'Open workspace' : 'Create account'}
              </Link>
            </li>
            {!isSignedIn && (
              <li>
                <Link href="/login" className={LINK_CLASS}>
                  Sign in
                </Link>
              </li>
            )}
            <li>
              <a href="#lookup" className={LINK_CLASS}>
                Look up a box
              </a>
            </li>
            <li>
              <Link href="/terms" className={LINK_CLASS}>
                Terms &amp; privacy
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Printing" className="lg:col-span-2">
          <p className={COLUMN_TITLE}>Printing</p>
          <ul className="mt-4 space-y-3">
            <li>
              <a href={mailto} className={`inline-flex items-center gap-1.5 ${LINK_CLASS}`}>
                Ask about printing
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href="#bestsellers" className={LINK_CLASS}>
                Review posters
              </a>
            </li>
            <li>
              <a href="#bestsellers" className={LINK_CLASS}>
                NFC review cards
              </a>
            </li>
            <li>
              <a href="#print-gallery" className={LINK_CLASS}>
                Print Gallery
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="trust-wrap mt-12 flex flex-col gap-2 border-t border-[#F9F9F9]/10 py-6 text-xs text-[#F9F9F9]/40 sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Taptogrow. All rights reserved.</p>
        <p className="font-mono uppercase tracking-[0.18em]">Made for local shops</p>
      </div>

      <div aria-hidden="true" className="pointer-events-none select-none overflow-hidden px-2">
        <p className="trust-wordmark -mb-[0.1em] text-center font-medium leading-[0.8] tracking-[-0.055em] text-[#F9F9F9]/[0.07]">
          trusttap
        </p>
      </div>
    </footer>
  );
}
