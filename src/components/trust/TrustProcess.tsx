'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Check, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

const PROCESS_STEPS = [
  {
    n: '01',
    title: 'Print the box',
    body: 'Our team prints your poster or NFC card with one permanent QR code.',
    x: 1050,
    y: 140,
  },
  {
    n: '02',
    title: 'Place it on the counter',
    body: 'Stand it by the till or drop the card in the bill tray.',
    x: 210,
    y: 420,
  },
  {
    n: '03',
    title: 'Tap or scan',
    body: 'A tap on the badge, or a scan with any phone camera. No app needed.',
    x: 1000,
    y: 720,
  },
  {
    n: '04',
    title: 'The shop page opens',
    body: 'Reviews, WhatsApp, menu, map and socials on one clean page.',
    x: 200,
    y: 1010,
  },
  {
    n: '05',
    title: 'One more tap',
    body: 'The customer leaves a Google review or sends a WhatsApp message.',
    x: 1040,
    y: 1250,
  },
  {
    n: '06',
    title: 'Edit anytime',
    body: 'Change links, offers or design from your workspace. No reprint.',
    x: 620,
    y: 1340,
  },
];

export function TrustProcess() {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        gsap.utils.toArray<SVGPathElement>('[data-draw-path]').forEach((path) => {
          const length = path.getTotalLength();
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(path, {
            strokeDashoffset: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: desktopRef.current,
              start: 'top 74%',
              end: 'bottom 82%',
              scrub: 0.5,
            },
          });
        });
        gsap.utils.toArray<HTMLElement>('[data-process-node]').forEach((node) => {
          gsap.from(node, {
            y: 26,
            autoAlpha: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: { trigger: node, start: 'top 88%', once: true },
          });
        });
      },
      sectionRef,
    );

    mm.add(
      '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
      () => {
        gsap.from('[data-process-mobile] li', {
          y: 24,
          autoAlpha: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-process-mobile]', start: 'top 82%', once: true },
        });
      },
      sectionRef,
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative overflow-clip rounded-t-[36px] bg-[#005840] py-16 text-[#F9F9F9] sm:rounded-t-[48px] sm:py-24"
    >
      <div className="trust-dark trust-wrap">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between" data-reveal>
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">Process</p>
            <h2 className="trust-h2 mt-3 text-[#F9F9F9]">From print to reviews, step by step.</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F9F9F9]/70 sm:text-lg">
              One box, one page, one team. Clear steps from the print room to the counter, with no surprises.
            </p>
          </div>
          <a
            href="#how"
            className="inline-flex h-12 w-fit shrink-0 items-center gap-2 rounded-full border border-[#F9F9F9]/25 px-6 text-sm font-semibold text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/10"
          >
            See how it works
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="trust-dark trust-wrap relative">
        <div ref={desktopRef} className="relative mt-12 hidden h-[1480px] lg:block">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox="0 0 1200 1480"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              data-draw-path
              d="M 930 72 C 986 24 1046 34 1090 90"
              stroke="#E7FF25"
              strokeOpacity="0.4"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              data-draw-path
              d="M 1050 140 C 1050 260 210 260 210 420 C 210 560 1000 580 1000 720 C 1000 870 200 860 200 1010 C 200 1150 1040 1110 1040 1250 C 1040 1350 820 1340 620 1340"
              stroke="#E7FF25"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              data-draw-path
              d="M 96 1330 C 196 1408 312 1400 410 1332"
              stroke="#E7FF25"
              strokeOpacity="0.4"
              strokeWidth="2"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {PROCESS_STEPS.map((step) => (
            <div
              key={step.n}
              data-process-node
              className="absolute flex w-[250px] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 text-center"
              style={{ left: `${(step.x / 1200) * 100}%`, top: `${(step.y / 1480) * 100}%` }}
            >
              <span
                aria-hidden="true"
                className="relative z-10 size-3.5 rounded-full bg-[#E7FF25] shadow-[0_0_0_6px_rgba(231,255,37,0.2)]"
              />
              <div className="rounded-2xl border border-[#F9F9F9]/12 bg-[#004A35]/95 px-5 py-4 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] backdrop-blur-sm">
                <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#E7FF25]">{step.n}</span>
                <h3 className="mt-1.5 text-lg font-medium tracking-tight text-[#F9F9F9]">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#F9F9F9]/70">{step.body}</p>
              </div>
            </div>
          ))}
        </div>

        <ol data-process-mobile className="relative ml-4 mt-10 space-y-8 border-l border-[#E7FF25]/30 pl-7 lg:hidden">
          {PROCESS_STEPS.map((step) => (
            <li key={step.n} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[35px] top-1.5 size-3.5 rounded-full bg-[#E7FF25] ring-4 ring-[#005840]"
              />
              <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#E7FF25]">{step.n}</span>
              <h3 className="mt-1.5 text-xl font-medium tracking-tight text-[#F9F9F9]">{step.title}</h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#F9F9F9]/70">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

interface TrustStoryProps {
  isSignedIn: boolean;
  workspacePath: string;
  supportEmail: string;
}

const STORY_POINTS = [
  'Permanent QR code on every box',
  'NFC tap built in',
  'No app for your customers',
  'Edit links and design anytime',
];

const TOOLS = ['Google Reviews', 'WhatsApp', 'Google Maps', 'Instagram', 'Menu PDF', 'Booking links'];

export function TrustStory({ isSignedIn, workspacePath, supportEmail }: TrustStoryProps) {
  const ctaHref = isSignedIn ? workspacePath : '/signup';
  const ctaLabel = isSignedIn ? 'Open your workspace' : 'Create your shop page';
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about Taptogrow boxes')}`;

  return (
    <section id="story" className="bg-[#F9F9F9] py-16 sm:py-24">
      <div className="trust-wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7" data-reveal>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#005840] px-3.5 py-1.5 text-xs font-semibold text-[#F9F9F9]">The idea</span>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#1C1C1C]/12 bg-white px-3.5 py-1.5 text-xs font-medium text-[#3B3F3C]">
              <span className="relative flex size-2" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#005840] opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-[#005840]" />
              </span>
              Made for local shops
            </span>
          </div>

          <h2 className="trust-h2 mt-5">
            Your counter does
            <br className="hidden sm:block" /> the asking.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Happy customers walk out and forget to leave a review. Taptogrow puts one printed box on your counter: a tap
            on the NFC badge or a scan of the QR code opens your shop page and makes the next step easy.
          </p>

          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {STORY_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm font-medium text-[#1C1C1C] sm:text-base">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#E7FF25] text-[#1C1C1C]">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={ctaHref}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#1C1C1C] px-6 text-sm font-semibold text-[#E7FF25] transition-colors hover:bg-[#005840]"
            >
              {ctaLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href="#how"
              className="inline-flex h-12 items-center rounded-full border border-[#1C1C1C]/15 bg-white px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]/40"
            >
              See how it works
            </a>
          </div>

          <div className="mt-9 border-t border-[#E4E6E3] pt-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-[#5E5E5E]">Works with</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {TOOLS.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full border border-[#1C1C1C]/10 bg-white px-3 py-1.5 text-sm font-medium text-[#3B3F3C]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5" data-reveal>
          <div className="relative rounded-[32px] bg-[#005840] p-3 shadow-[0_40px_80px_-40px_rgba(0,88,64,0.6)] sm:p-4">
            <Sparkles className="absolute -right-3 -top-3 size-10 text-[#E7FF25] drop-shadow" aria-hidden="true" />
            <div className="overflow-hidden rounded-[24px]">
              <img
                src="/assets/print-gallery/review-card-black-desk.webp"
                alt="Black and gold Google review NFC card with QR code on a wooden desk"
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-3 rounded-2xl bg-[#F9F9F9] px-4 py-3 shadow-lg sm:bottom-8 sm:left-8 sm:right-8">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1C1C1C]">NFC + QR review card</p>
                <p className="text-xs text-[#5E5E5E]">One tap opens your shop page</p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E7FF25] text-[#1C1C1C]" aria-hidden="true">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="trust-wrap mt-14">
        <div
          data-reveal
          className="trust-dark flex flex-col items-start justify-between gap-5 rounded-[28px] bg-[#141414] p-6 text-[#F9F9F9] sm:flex-row sm:items-center sm:p-8"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">Ready when you are</p>
            <p className="mt-1.5 text-lg font-medium tracking-tight sm:text-xl">Set up your shop page in minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E7FF25] px-5 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#d6ee1b]"
            >
              {isSignedIn ? 'Open workspace' : 'Create account'}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={mailto}
              className="inline-flex h-11 items-center rounded-full border border-[#F9F9F9]/20 px-5 text-sm font-medium text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/8"
            >
              Ask about printing
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
