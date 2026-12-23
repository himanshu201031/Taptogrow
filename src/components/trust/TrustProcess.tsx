'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';

gsap.registerPlugin(ScrollTrigger);

const WORLD_W = 1200;
const WORLD_H = 1920;

interface ProcessStep {
  n: string;
  title: string;
  body: string;
  img: string;
  alt: string;
  x: number;
  y: number;
}

const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    n: '01',
    title: 'Share Your Requirements',
    body: 'Tell us about your business, your preferred stand style, and the digital links you want to share. Send us your business name, logo, brand colours, and Google Review link.',
    img: '/assets/taptogrow/process-01-brief.webp',
    alt: 'Business owner sharing brand notes, colour swatches and a QR code sheet at a desk',
    x: 1030,
    y: 250,
  },
  {
    n: '02',
    title: 'Design Your Custom Stand',
    body: 'We create a personalised stand design that reflects your brand identity. Review the layout, colours, logo placement, and QR code before approving the design.',
    img: '/assets/taptogrow/process-02-design.webp',
    alt: 'Designer tablet showing a stand layout beside a clear acrylic stand on a desk',
    x: 205,
    y: 590,
  },
  {
    n: '03',
    title: 'Digital Setup & Configuration',
    body: 'Once your design is approved, we configure your digital business page, generate your unique QR code, and set up the NFC functionality to connect customers to your selected links.',
    img: '/assets/taptogrow/process-03-setup.webp',
    alt: 'Laptop and phone showing a link page with a QR code next to an acrylic NFC stand',
    x: 995,
    y: 930,
  },
  {
    n: '04',
    title: 'Production & Quality Check',
    body: 'We prepare your customised stand and carefully check the print quality, finish, QR code readability, NFC functionality, and digital links before dispatch.',
    img: '/assets/taptogrow/process-04-quality.webp',
    alt: 'White-gloved hands checking the print quality and edges of an acrylic QR stand',
    x: 210,
    y: 1270,
  },
  {
    n: '05',
    title: 'Delivery to Your Business',
    body: 'Your finished stand is securely packed and delivered to your business. We provide guidance on placement and demonstrate how customers can tap or scan to access your links.',
    img: '/assets/taptogrow/process-05-delivery.webp',
    alt: 'Packed kraft box with a wrapped acrylic stand ready for delivery',
    x: 1020,
    y: 1470,
  },
  {
    n: '06',
    title: 'Start Connecting With Customers',
    body: 'Place your TapToGrow stand at your reception, counter, or checkout area. Give customers a convenient way to discover your business, connect on social media, and leave honest Google reviews.',
    img: '/assets/taptogrow/process-06-connect.webp',
    alt: 'Customer tapping a phone on a clear acrylic NFC stand at a hotel reception counter',
    x: 590,
    y: 1630,
  },
];

const ROUTE = [
  { x: 1030, y: 250 },
  { x: 615, y: 420 },
  { x: 205, y: 590 },
  { x: 600, y: 760 },
  { x: 995, y: 930 },
  { x: 600, y: 1100 },
  { x: 210, y: 1270 },
  { x: 600, y: 1370 },
  { x: 1020, y: 1470 },
  { x: 830, y: 1560 },
  { x: 590, y: 1630 },
];

interface Footprint {
  x: number;
  y: number;
  rot: number;
}

function buildFootprints(): Footprint[] {
  const samples: { x: number; y: number }[] = [];
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const p0 = ROUTE[Math.max(0, i - 1)];
    const p1 = ROUTE[i];
    const p2 = ROUTE[i + 1];
    const p3 = ROUTE[Math.min(ROUTE.length - 1, i + 2)];
    const steps = 48;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      samples.push({
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
      });
    }
  }
  samples.push(ROUTE[ROUTE.length - 1]);

  const prints: Footprint[] = [];
  const gap = 112;
  let travelled = 0;
  let nextAt = 36;
  let side = 1;

  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1];
    const b = samples[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    travelled += Math.hypot(dx, dy);
    if (travelled < nextAt) continue;

    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle + Math.PI / 2);
    const ny = Math.sin(angle + Math.PI / 2);
    const offset = 20 * side;
    prints.push({
      x: b.x + nx * offset,
      y: b.y + ny * offset,
      rot: (angle * 180) / Math.PI + 90 + side * 7,
    });
    side *= -1;
    nextAt += gap;
  }
  return prints;
}

const FOOTPRINTS = buildFootprints();

function FootprintGlyph({ className, footprint = false }: { className?: string; footprint?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 40"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      data-footprint={footprint ? '' : undefined}
    >
      <path d="M12 1.5c4.1 0 7.2 3.3 7.2 8.3 0 2.8-.8 5.1-2.3 6.7-1.3 1.4-2.1 2.8-2.4 4.4-.3 1.5-1.1 2.5-2.5 2.5s-2.2-1-2.5-2.5c-.3-1.6-1.1-3-2.4-4.4-1.5-1.6-2.3-3.9-2.3-6.7 0-5 3.1-8.3 7.2-8.3Z" />
      <path d="M12 28.2c3.2 0 5.6 2.4 5.6 5.7 0 3.4-2 5.9-5.6 5.9s-5.6-2.5-5.6-5.9c0-3.3 2.4-5.7 5.6-5.7Z" />
    </svg>
  );
}

interface TrustProcessProps {
  isSignedIn: boolean;
  workspacePath: string;
  supportEmail: string;
}

export function TrustProcess({ isSignedIn, workspacePath, supportEmail }: TrustProcessProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const ctaHref = isSignedIn ? workspacePath : '#get-started';
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about a custom TapToGrow stand')}`;

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      () => {
        const desktop = desktopRef.current;
        if (!desktop) return;

        const prints = gsap.utils.toArray<SVGElement>('[data-footprint]', desktop);
        if (prints.length) {
          gsap.set(prints, { transformOrigin: '50% 50%', autoAlpha: 0, scale: 0.5, y: 6 });
          gsap.to(prints, {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.16,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: desktop,
              start: 'top 72%',
              end: 'bottom 84%',
              scrub: 0.6,
            },
          });
        }

        gsap.utils.toArray<HTMLElement>('[data-process-node]', desktop).forEach((node) => {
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
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">Our Process</p>
            <h2 className="trust-h2 mt-3 text-[#F9F9F9]">From Your Brand to a Ready-to-Use Stand</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F9F9F9]/70 sm:text-lg">
              Getting your customised TapToGrow stand is simple. We handle the design, digital setup, personalisation, and
              preparation so you can focus on running your business.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#d6ee1b]"
            >
              Get Your Custom Stand
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={mailto}
              className="inline-flex h-12 items-center gap-2 rounded-full border border-[#F9F9F9]/25 px-6 text-sm font-semibold text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/10"
            >
              Contact Our Team
            </a>
          </div>
        </div>
      </div>

      <div className="trust-dark trust-wrap relative">
        <div ref={desktopRef} className="relative mt-14 hidden h-[1920px] lg:block">
          {FOOTPRINTS.map((p, index) => (
            <span
              key={index}
              aria-hidden="true"
              className="pointer-events-none absolute z-0 block w-[24px] xl:w-[30px]"
              style={{
                left: `${((p.x / WORLD_W) * 100).toFixed(2)}%`,
                top: `${((p.y / WORLD_H) * 100).toFixed(2)}%`,
                transform: `translate(-50%, -50%) rotate(${p.rot.toFixed(2)}deg)`,
              }}
            >
              <FootprintGlyph footprint className="block w-full text-[#E7FF25] opacity-70" />
            </span>
          ))}

          {PROCESS_STEPS.map((step) => (
            <div
              key={step.n}
              className="absolute z-10 flex w-[252px] justify-center xl:w-[268px]"
              style={{
                left: `${((step.x / WORLD_W) * 100).toFixed(2)}%`,
                top: `${((step.y / WORLD_H) * 100).toFixed(2)}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <div data-process-node className="flex w-full flex-col items-center gap-2.5 text-center">
              <span
                aria-hidden="true"
                className="relative z-10 flex size-9 items-center justify-center rounded-full border border-[#E7FF25]/40 bg-[#005840] text-[#E7FF25] shadow-[0_0_0_5px_rgba(231,255,37,0.14)]"
              >
                <FootprintGlyph className="size-4" />
              </span>
              <article className="w-full overflow-hidden rounded-2xl border border-[#F9F9F9]/12 bg-[#004A35]/95 text-left shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] backdrop-blur-sm">
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={step.img}
                    alt={step.alt}
                    width={760}
                    height={475}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#E7FF25]">{step.n}</span>
                  <h3 className="mt-1.5 text-base font-medium leading-snug tracking-tight text-[#F9F9F9]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#F9F9F9]/70">{step.body}</p>
                </div>
              </article>
              </div>
            </div>
          ))}
        </div>

        <ol data-process-mobile className="relative ml-3 mt-10 space-y-6 border-l border-[#E7FF25]/25 pl-7 lg:hidden">
          {PROCESS_STEPS.map((step) => (
            <li key={step.n} className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[40px] top-0 grid size-6 place-items-center rounded-full bg-[#005840] text-[#E7FF25] ring-2 ring-[#E7FF25]/40"
              >
                <FootprintGlyph className="size-3.5" />
              </span>
              <article className="overflow-hidden rounded-2xl border border-[#F9F9F9]/12 bg-[#004A35]/80">
                <div className="aspect-[16/9] w-full overflow-hidden">
                  <img
                    src={step.img}
                    alt={step.alt}
                    width={760}
                    height={475}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4 sm:p-5">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#E7FF25]">{step.n}</span>
                  <h3 className="mt-1.5 text-lg font-medium leading-snug tracking-tight text-[#F9F9F9]">{step.title}</h3>
                  <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#F9F9F9]/70">{step.body}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <div className="trust-dark trust-wrap relative mt-12 sm:mt-16">
        <div
          data-reveal
          className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-[#F9F9F9]/12 bg-[#004A35]/90 p-6 sm:p-8 lg:flex-row lg:items-center"
        >
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">
              Let&apos;s create your custom stand
            </p>
            <p className="mt-2 text-xl font-medium tracking-tight text-[#F9F9F9] sm:text-2xl">
              Let&apos;s Create Your Custom Stand
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#F9F9F9]/65">
              Give your business a professional way to connect with customers, one tap or scan at a time.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={ctaHref}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] transition-colors hover:bg-[#d6ee1b]"
            >
              Get Your Custom Stand
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <a
              href={mailto}
              className="inline-flex h-12 items-center rounded-full border border-[#F9F9F9]/25 px-6 text-sm font-medium text-[#F9F9F9] transition-colors hover:bg-[#F9F9F9]/10"
            >
              Contact Our Team
            </a>
          </div>
        </div>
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
  'Dynamic QR code on every box',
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
