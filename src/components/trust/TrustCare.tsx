'use client';

import { ArrowRight, ArrowUpRight, Check, Mail, Plus, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { TrustMark } from './TrustNav.tsx';

const STATUS_ROWS = [
  { name: 'Google review link', status: 'Live' },
  { name: 'WhatsApp button', status: 'Live' },
  { name: 'Menu and offers', status: 'Updated' },
  { name: 'Map directions', status: 'Ready' },
  { name: 'Instagram and socials', status: 'Ready' },
];

const CARE_CHIPS = ['Link changes', 'Design updates', 'New print designs', 'Print support'];

interface TrustCareProps {
  isSignedIn: boolean;
  workspacePath: string;
  supportEmail: string;
}

export function TrustCare({ isSignedIn, workspacePath, supportEmail }: TrustCareProps) {
  const ctaHref = isSignedIn ? workspacePath : '/signup';
  const ctaLabel = isSignedIn ? 'Open workspace' : 'Create an account';
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about Taptogrow Care')}`;

  return (
    <section id="care" className="border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap" data-reveal>
        <p className="trust-eyebrow">Care after the print</p>
        <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="trust-h2 max-w-2xl">
            Printed once.
            <br className="hidden sm:block" /> Live forever.
          </h2>
          <p className="max-w-md text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Your box stays useful after day one. Change a link, swap the menu or refresh the design. The printed code
            never changes.
          </p>
        </div>
      </div>

      <div className="trust-marquee relative mt-8 overflow-hidden py-3" aria-hidden="true">
        <div className="trust-marquee-track trust-marquee-slow flex w-max items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {['Printed once.', 'Live forever.', 'Printed once.', 'Live forever.', 'Printed once.', 'Live forever.'].map(
                (word, index) => (
                  <span
                    key={`${dup}-${index}`}
                    className="flex items-center gap-5 pr-5 text-[clamp(2rem,6vw,4.8rem)] font-medium leading-none tracking-[-0.035em] text-[#1C1C1C] sm:gap-7 sm:pr-7"
                  >
                    {word}
                    <span className="size-2.5 shrink-0 rounded-full bg-[#E7FF25] ring-1 ring-[#005840]/20 sm:size-3.5" />
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="trust-wrap mt-10 grid gap-5 lg:grid-cols-2">
        <div
          data-reveal
          className="flex min-h-[340px] flex-col justify-between gap-8 rounded-[32px] bg-[#005840] p-7 text-[#F9F9F9] sm:p-9"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">
              One box · every channel
            </p>
            <h3 className="mt-4 text-3xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-4xl">
              Everything a customer needs, behind one tap.
            </h3>
          </div>
          <div>
            <div className="flex flex-wrap gap-2">
              {['Google reviews', 'WhatsApp', 'Menu', 'Maps', 'Socials'].map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-[#F9F9F9]/20 px-3.5 py-1.5 text-sm font-medium text-[#F9F9F9]/90"
                >
                  {chip}
                </span>
              ))}
            </div>
            <Link
              href={ctaHref}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#d6ee1b]"
            >
              {ctaLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div data-reveal data-status-card className="flex min-h-[340px] flex-col rounded-[32px] border border-[#E4E6E3] bg-white p-7 sm:p-9">
          <div className="flex items-center justify-between gap-4 border-b border-[#E4E6E3] pb-4">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C1C1C]">
              <TrustMark className="size-6" />
              Taptogrow Care
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E4F3EA] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#005840]">
              <span className="size-1.5 rounded-full bg-[#005840]" aria-hidden="true" />
              All live
            </span>
          </div>
          <ul className="mt-2 flex flex-1 flex-col justify-center">
            {STATUS_ROWS.map((row) => (
              <li
                key={row.name}
                data-status-row
                className="flex items-center justify-between gap-4 border-b border-[#F0F1EF] py-3.5 last:border-b-0"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-[#1C1C1C] sm:text-base">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#E4F3EA] text-[#005840]">
                    <Check className="size-3.5" aria-hidden="true" />
                  </span>
                  {row.name}
                </span>
                <span className="font-mono text-xs font-medium text-[#005840]">{row.status}</span>
              </li>
            ))}
            <li className="mt-3 flex items-center justify-between gap-4 rounded-2xl bg-[#141414] px-4 py-3 text-[#F9F9F9]">
              <span className="text-sm font-medium sm:text-base">Printed QR code</span>
              <span className="rounded-full bg-[#E7FF25] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C1C1C]">
                Never changes
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="trust-wrap mt-5" data-reveal>
        <div className="trust-dark relative overflow-hidden rounded-[36px] bg-[#141414] p-7 text-[#F9F9F9] sm:p-10 lg:p-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgba(231,255,37,0.16),transparent)]"
          />
          <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-[#F9F9F9]/50">
                  Taptogrow Care
                </span>
                <Sparkles className="size-4 text-[#E7FF25]" aria-hidden="true" />
              </div>
              <h3 className="mt-5 max-w-2xl text-3xl font-medium leading-[1.04] tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                We don&apos;t vanish after the print.
              </h3>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F9F9F9]/65">
                Link changes, design updates and help with printing come from the same team that made your box. Send a
                message whenever you need a hand.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {CARE_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-[#F9F9F9]/15 bg-[#F9F9F9]/5 px-3.5 py-1.5 text-sm font-medium text-[#F9F9F9]/85"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link
                href={ctaHref}
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#d6ee1b]"
              >
                {ctaLabel}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href={mailto}
                className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#F9F9F9]/20 px-6 text-sm font-medium text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/8"
              >
                <Mail className="size-4 text-[#E7FF25]" aria-hidden="true" />
                Ask about printing
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  {
    q: 'What is a Taptogrow box?',
    a: 'A printed poster or NFC card that carries one permanent QR code and one NFC tap point. A customer taps or scans it, and your shop page opens on their phone.',
  },
  {
    q: 'Do I need to reprint to change a link?',
    a: 'No. Change your links, menu, offer or design in your workspace. The printed QR code and the NFC tap stay exactly the same.',
  },
  {
    q: 'Can I change how my shop page looks?',
    a: 'Yes. Pick a page theme, font and buttons, and add your own logo or cover. Your changes go live right away, on every box you own.',
  },
  {
    q: 'How do I get a printed poster or card?',
    a: 'Our team makes the printed boxes. Create an account to set up your shop page and your code, then send us a message about printing.',
  },
  {
    q: 'Does a customer need an app to scan or tap?',
    a: 'No. A phone camera reads the QR code, and most modern phones read the NFC badge with no app. The shop page is a normal web page.',
  },
];

export function TrustFaq({ supportEmail }: { supportEmail: string }) {
  const [openIndex, setOpenIndex] = useState(0);
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about Taptogrow')}`;

  return (
    <section id="faq" className="border-t border-[#E4E6E3] py-16 sm:py-24">
      <div className="trust-wrap grid gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start" data-reveal>
          <p className="trust-eyebrow">FAQ</p>
          <h2 className="trust-h2 mt-3">Questions shop owners ask.</h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Still not sure? Send us a message and we will reply within one working day.
          </p>
          <a
            href={mailto}
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-full border border-[#1C1C1C]/15 bg-white px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]/40"
          >
            <Mail className="size-4 text-[#005840]" aria-hidden="true" />
            Ask a question
          </a>
        </div>

        <div className="lg:col-span-7" data-reveal>
          <div className="flex flex-col gap-3">
            {FAQS.map((item, index) => {
              const open = index === openIndex;
              const id = String(index + 1).padStart(2, '0');
              return (
                <div key={item.q} className="overflow-hidden rounded-[22px] bg-[#141414] text-[#F9F9F9]">
                  <h3>
                    <button
                      type="button"
                      id={`faq-button-${id}`}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${id}`}
                      onClick={() => setOpenIndex(open ? -1 : index)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left sm:px-6 sm:py-6"
                    >
                      <span className="flex min-w-0 items-baseline gap-3 sm:gap-4">
                        <span className="font-mono text-xs font-semibold text-[#E7FF25]">{id}</span>
                        <span className="text-base font-medium tracking-tight text-[#F9F9F9] sm:text-lg">{item.q}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid size-8 shrink-0 place-items-center rounded-full border transition-all duration-300 ${
                          open
                            ? 'rotate-45 border-[#E7FF25] bg-[#E7FF25] text-[#1C1C1C]'
                            : 'border-[#F9F9F9]/20 text-[#F9F9F9]'
                        }`}
                      >
                        <Plus className="size-4" />
                      </span>
                    </button>
                  </h3>
                  <div
                    id={`faq-panel-${id}`}
                    role="region"
                    aria-labelledby={`faq-button-${id}`}
                    aria-hidden={!open}
                    className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.16,1,.3,1)]"
                    style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl px-5 pb-6 text-sm leading-relaxed text-[#F9F9F9]/65 sm:px-6 sm:pl-[52px] sm:text-base">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
