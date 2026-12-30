'use client';

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { printGallerySrcSet } from './TrustWork';

gsap.registerPlugin(ScrollTrigger);

interface ProcessStep {
  n: string;
  title: string;
  body: string;
  img: string;
  alt: string;
}

const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    n: '01',
    title: 'Share Your Requirements',
    body: 'Tell us about your business, your preferred stand style, and the digital links you want to share. Send us your business name, logo, brand colours, and Google Review link.',
    img: '/assets/taptogrow/process-01-brief.webp',
    alt: 'Laptop showing a Share Your Requirements form with a Taptogrow QR stand beside it',
  },
  {
    n: '02',
    title: 'Design Your Custom Stand',
    body: 'We create a personalised stand design that reflects your brand identity. Review the layout, colours, logo placement, and QR code before approving the design.',
    img: '/assets/taptogrow/process-02-design.webp',
    alt: 'Taptogrow NFC QR stand next to a custom stand design menu and a design preview',
  },
  {
    n: '03',
    title: 'Digital Setup & Configuration',
    body: 'Once your design is approved, we configure your digital business page, generate your unique QR code, and set up the NFC functionality to connect customers to your selected links.',
    img: '/assets/taptogrow/process-03-setup.webp',
    alt: 'Laptop showing the Taptogrow business setup page, a phone with the shop page and an NFC QR stand',
  },
  {
    n: '04',
    title: 'Production & Quality Check',
    body: 'We prepare your customised stand and carefully check the print quality, finish, QR code readability, NFC functionality, and digital links before dispatch.',
    img: '/assets/taptogrow/process-04-quality.webp',
    alt: 'White-gloved hands checking a Taptogrow NFC QR stand with a quality checklist behind it',
  },
  {
    n: '05',
    title: 'Delivery to Your Business',
    body: 'Your finished stand is securely packed and delivered to your business. We provide guidance on placement and demonstrate how customers can tap or scan to access your links.',
    img: '/assets/taptogrow/process-05-delivery.webp',
    alt: 'Packed kraft box with a wrapped acrylic stand ready for delivery',
  },
  {
    n: '06',
    title: 'Start Connecting With Customers',
    body: 'Place your Taptogrow stand at your reception, counter, or checkout area. Give customers a convenient way to discover your business, connect on social media, and leave honest Google reviews.',
    img: '/assets/taptogrow/process-06-connect.webp',
    alt: 'Customer scanning a Taptogrow QR stand at a counter while a staff member smiles',
  },
];

const TOTAL_STEPS = String(PROCESS_STEPS.length).padStart(2, '0');

// Original pixel widths of the process images. Small variants (-400, -640) sit beside each file.
const PROCESS_WIDTHS: Record<string, number> = {
  '/assets/taptogrow/process-01-brief.webp': 960,
  '/assets/taptogrow/process-02-design.webp': 960,
  '/assets/taptogrow/process-03-setup.webp': 960,
  '/assets/taptogrow/process-04-quality.webp': 960,
  '/assets/taptogrow/process-05-delivery.webp': 760,
  '/assets/taptogrow/process-06-connect.webp': 960,
};

function processSrcSet(src: string) {
  const full = PROCESS_WIDTHS[src];
  if (!full) return undefined;
  const base = src.replace(/\.webp$/, '');
  const parts: string[] = [];
  if (full > 400) parts.push(`${base}-400.webp 400w`);
  if (full > 640) parts.push(`${base}-640.webp 640w`);
  parts.push(`${src} ${full}w`);
  return parts.join(', ');
}

function FootprintGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 40" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 1.5c4.1 0 7.2 3.3 7.2 8.3 0 2.8-.8 5.1-2.3 6.7-1.3 1.4-2.1 2.8-2.4 4.4-.3 1.5-1.1 2.5-2.5 2.5s-2.2-1-2.5-2.5c-.3-1.6-1.1-3-2.4-4.4-1.5-1.6-2.3-3.9-2.3-6.7 0-5 3.1-8.3 7.2-8.3Z" />
      <path d="M12 28.2c3.2 0 5.6 2.4 5.6 5.7 0 3.4-2 5.9-5.6 5.9s-5.6-2.5-5.6-5.9c0-3.3 2.4-5.7 5.6-5.7Z" />
    </svg>
  );
}

function ProcessCtas({ ctaHref, mailto }: { ctaHref: string; mailto: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Link
        href={ctaHref}
        className="group inline-flex h-12 items-center gap-2 rounded-full bg-[#E7FF25] px-6 text-sm font-semibold text-[#1C1C1C] transition-[background-color,box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:bg-[#d6ee1b] hover:shadow-[0_16px_32px_-16px_rgba(231,255,37,0.7)]"
      >
        Get Your Custom Stand
        <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
      </Link>
      <a
        href={mailto}
        className="inline-flex h-12 items-center gap-2 rounded-full border border-[#F9F9F9]/25 px-6 text-sm font-semibold text-[#F9F9F9] transition-[background-color,border-color,translate] duration-300 hover:-translate-y-0.5 hover:border-[#F9F9F9]/45 hover:bg-[#F9F9F9]/10"
      >
        Contact Our Team
      </a>
    </div>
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
  const mobileRef = useRef<HTMLOListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const ctaHref = isSignedIn ? workspacePath : '#price';
  const mailto = `mailto:${supportEmail}?subject=${encodeURIComponent('Question about a custom Taptogrow stand')}`;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const steps = Array.from(section.querySelectorAll<HTMLElement>('[data-process-step]'));
    if (!steps.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (!visible.length) return;
        const center = window.innerHeight / 2;
        let nearest = visible[0];
        let nearestDistance = Infinity;
        for (const entry of visible) {
          const rect = entry.boundingClientRect;
          const distance = Math.abs(rect.top + rect.height / 2 - center);
          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = entry;
          }
        }
        const index = Number((nearest.target as HTMLElement).dataset.stepIndex);
        if (!Number.isNaN(index)) setActive(index);
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0 },
    );

    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktop = desktopRef.current;
    const mobile = mobileRef.current;
    if (!desktop || !mobile) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const stage = stageRef.current;
      if (stage) {
        gsap.fromTo(
          stage,
          { x: 56, autoAlpha: 0, force3D: true },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: desktop, start: 'top 78%', toggleActions: 'play none none none' },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>('[data-process-step]', desktop).forEach((step) => {
        gsap.fromTo(
          step,
          { x: -44, autoAlpha: 0, force3D: true },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: { trigger: step, start: 'top 86%', toggleActions: 'play none none none' },
          },
        );
      });
    });

    mm.add('(max-width: 1023px) and (prefers-reduced-motion: no-preference)', () => {
      const line = mobile.querySelector<HTMLElement>('[data-process-line-fill]');
      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: mobile, start: 'top 70%', end: 'bottom 70%', scrub: 0.5 },
          },
        );
      }

      gsap.utils.toArray<HTMLElement>('[data-process-step]', mobile).forEach((step, index) => {
        gsap.fromTo(
          step,
          { x: index % 2 === 0 ? -30 : 30, autoAlpha: 0, force3D: true },
          {
            x: 0,
            autoAlpha: 1,
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: { trigger: step, start: 'top 88%', toggleActions: 'play none none none' },
          },
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative overflow-clip rounded-t-[36px] bg-[#005840] py-16 text-[#F9F9F9] sm:rounded-t-[48px] sm:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-[#E7FF25]/25" />
      </div>

      <div className="trust-dark trust-wrap relative">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl" data-reveal="left">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">
              <span className="relative flex size-1.5" aria-hidden="true">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#E7FF25] opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-1.5 rounded-full bg-[#E7FF25]" />
              </span>
              Our Process
            </p>
            <h2 className="trust-h2 mt-3 text-[#F9F9F9]">From Your Brand to a Ready-to-Use Stand</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F9F9F9]/70 sm:text-lg">
              Getting your customised Taptogrow stand is simple. We handle the design, digital setup, personalisation, and
              preparation so you can focus on running your business.
            </p>
          </div>
          <div data-reveal="right">
            <ProcessCtas ctaHref={ctaHref} mailto={mailto} />
          </div>
        </div>
      </div>

      <div
        ref={desktopRef}
        className="trust-dark trust-wrap relative mt-14 hidden lg:grid lg:grid-cols-12 lg:gap-10 xl:gap-14"
      >
        <ol className="relative col-span-7">
          {PROCESS_STEPS.map((step, index) => {
            const isActive = active === index;
            return (
              <li
                key={step.n}
                data-process-step
                data-step-index={index}
                className="flex min-h-[40vh] items-center py-4"
              >
                <article
                  className={`relative w-full overflow-hidden rounded-[26px] border p-6 pl-8 transition-[background-color,border-color,box-shadow,opacity,translate] duration-500 ease-out xl:p-7 xl:pl-9 ${
                    isActive
                      ? 'translate-x-1.5 border-[#E7FF25]/40 bg-[#0B6A4E]/75 opacity-100 shadow-[0_30px_60px_-34px_rgba(0,0,0,0.7)]'
                      : 'border-[#F9F9F9]/8 bg-[#004A35]/25 opacity-55 hover:border-[#F9F9F9]/20 hover:opacity-90'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-1 top-1 select-none font-mono text-[84px] font-semibold leading-none tracking-[-0.08em] transition-colors duration-500 ${
                      isActive ? 'text-[#E7FF25]/15' : 'text-[#F9F9F9]/[0.045]'
                    }`}
                  >
                    {step.n}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-6 left-0 w-[3px] rounded-r-full bg-[#E7FF25] transition-transform duration-500 ease-out ${
                      isActive ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />
                  <div className="relative flex items-center gap-3">
                    <span
                      className={`grid size-9 place-items-center rounded-full border font-mono text-[11px] font-semibold transition-colors duration-500 ${
                        isActive
                          ? 'border-[#E7FF25] bg-[#E7FF25] text-[#1C1C1C]'
                          : 'border-[#E7FF25]/35 bg-[#005840] text-[#E7FF25]'
                      }`}
                    >
                      {step.n}
                    </span>
                    <span aria-hidden="true" className="h-px w-7 bg-[#F9F9F9]/15" />
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F9F9F9]/45">
                      Step {step.n} of {TOTAL_STEPS}
                    </span>
                  </div>
                  <h3 className="relative mt-4 max-w-md text-2xl font-medium leading-tight tracking-tight text-[#F9F9F9] xl:text-[28px]">
                    {step.title}
                  </h3>
                  <p className="relative mt-3 max-w-lg text-sm leading-relaxed text-[#F9F9F9]/70 xl:text-[15px]">
                    {step.body}
                  </p>
                </article>
              </li>
            );
          })}
        </ol>

        <div className="col-span-5">
          <div className="sticky top-24 xl:top-28">
            <div className="relative">
              <FootprintGlyph className="process-float pointer-events-none absolute -left-6 top-16 z-0 hidden w-7 text-[#E7FF25]/70 xl:block" />
              <FootprintGlyph className="process-float process-float-delayed pointer-events-none absolute -right-7 bottom-16 z-0 hidden w-9 text-[#E7FF25]/50 xl:block" />

              <div
                ref={stageRef}
                className="relative z-10 overflow-hidden rounded-[32px] border border-[#F9F9F9]/12 bg-[#004A35]/95 p-2.5 shadow-[0_36px_80px_-36px_rgba(0,0,0,0.75)] backdrop-blur-sm"
              >
                <div className="relative aspect-[3/2] overflow-hidden rounded-[24px] bg-[#003A29]">
                  {PROCESS_STEPS.map((step, index) => (
                    <img
                      key={step.n}
                      src={step.img}
                      srcSet={processSrcSet(step.img)}
                      sizes="(min-width: 1280px) 460px, (min-width: 1024px) 40vw, 560px"
                      alt={step.alt}
                      width={960}
                      height={640}
                      loading="lazy"
                      decoding="async"
                      aria-hidden={index !== active || undefined}
                      className={`absolute inset-0 h-full w-full object-cover transition-[opacity,scale,filter] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        index === active ? 'scale-100 opacity-100 blur-0' : 'scale-[1.08] opacity-0 blur-[2px]'
                      }`}
                    />
                  ))}
                </div>

                <div
                  key={PROCESS_STEPS[active].n}
                  className="process-caption mt-2.5 flex items-end justify-between gap-4 rounded-[20px] bg-[#00281D]/90 p-5 sm:p-6"
                >
                  <div>
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">
                      Step {PROCESS_STEPS[active].n} / {TOTAL_STEPS}
                    </span>
                    <p className="mt-1.5 max-w-xs text-xl font-medium leading-snug tracking-tight text-[#F9F9F9]">
                      {PROCESS_STEPS[active].title}
                    </p>
                  </div>
                  <span
                    aria-hidden="true"
                    className="hidden size-11 shrink-0 place-items-center rounded-full border border-[#E7FF25]/40 bg-[#005840]/70 text-[#E7FF25] backdrop-blur-sm sm:grid"
                  >
                    <FootprintGlyph className="size-5" />
                  </span>
                </div>

                <div className="flex items-center gap-4 px-3 pb-2 pt-4">
                  <div aria-hidden="true" className="flex flex-1 items-center gap-1.5">
                    {PROCESS_STEPS.map((step, index) => (
                      <span key={step.n} className="relative h-1 flex-1 overflow-hidden rounded-full bg-[#F9F9F9]/12">
                        <span
                          className={`absolute inset-0 origin-left rounded-full bg-[#E7FF25] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            index <= active ? 'scale-x-100' : 'scale-x-0'
                          }`}
                        />
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#F9F9F9]">
                    {PROCESS_STEPS[active].n}
                    <span className="text-[#F9F9F9]/35"> / {TOTAL_STEPS}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="trust-dark trust-wrap relative">
        <ol ref={mobileRef} className="relative mt-10 space-y-5 pl-10 lg:hidden">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-3 top-2 w-px -translate-x-1/2 bg-[#F9F9F9]/15"
          >
            <span
              data-process-line-fill
              className="absolute inset-0 origin-top bg-[#E7FF25]"
            />
          </span>
          {PROCESS_STEPS.map((step, index) => {
            const isActive = active === index;
            return (
              <li key={step.n} data-process-step data-step-index={index} className="relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-10 top-5 grid size-6 place-items-center rounded-full border transition-all duration-500 ${
                    isActive
                      ? 'scale-110 border-[#E7FF25] bg-[#E7FF25] text-[#1C1C1C] shadow-[0_0_0_5px_rgba(231,255,37,0.16)]'
                      : 'border-[#E7FF25]/40 bg-[#005840] text-[#E7FF25]'
                  }`}
                >
                  <FootprintGlyph className="size-3" />
                </span>
                <article
                  className={`overflow-hidden rounded-[22px] border transition-[background-color,border-color] duration-500 ease-out ${
                    isActive
                      ? 'border-[#E7FF25]/45 bg-[#004A35] shadow-[0_24px_50px_-28px_rgba(0,0,0,0.7)]'
                      : 'border-[#F9F9F9]/10 bg-[#004A35]/65'
                  }`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#003A29]">
                    <img
                      src={step.img}
                      srcSet={processSrcSet(step.img)}
                      sizes="(min-width: 1024px) 480px, (min-width: 641px) calc(100vw - 120px), calc(100vw - 80px)"
                      alt={step.alt}
                      width={760}
                      height={475}
                      loading="lazy"
                      decoding="async"
                      className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isActive ? 'scale-105' : 'scale-100'
                      }`}
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-[#E7FF25]/25 bg-[#005840]/80 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#E7FF25] backdrop-blur-sm">
                      STEP {step.n}
                    </span>
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="text-lg font-medium leading-snug tracking-tight text-[#F9F9F9]">{step.title}</h3>
                    <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#F9F9F9]/70">{step.body}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="trust-dark trust-wrap relative mt-12 sm:mt-16">
        <div
          className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-[#F9F9F9]/12 bg-[#004A35]/90 p-6 sm:p-8 lg:flex-row lg:items-center"
        >
          <div data-reveal="left">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">
              Ready when you are
            </p>
            <p className="mt-2 text-xl font-medium tracking-tight text-[#F9F9F9] sm:text-2xl">
              Let&apos;s Create Your Custom Stand
            </p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#F9F9F9]/65">
              Give your business a professional way to connect with customers, one tap or scan at a time.
            </p>
          </div>
          <div data-reveal="right">
            <ProcessCtas ctaHref={ctaHref} mailto={mailto} />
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
        <div className="lg:col-span-7" data-reveal="left">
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
              href="#process"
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

        <div className="lg:col-span-5" data-reveal="right">
          <div className="relative rounded-[32px] bg-[#005840] p-3 shadow-[0_40px_80px_-40px_rgba(0,88,64,0.6)] sm:p-4">
            <div className="overflow-hidden rounded-[24px]">
              <img
                src="/assets/print-gallery/customized-qr-nfc-stands.webp"
                srcSet={printGallerySrcSet('/assets/print-gallery/customized-qr-nfc-stands.webp')}
                sizes="(min-width: 1024px) 480px, calc(100vw - 40px)"
                alt="Custom-shaped Taptogrow NFC and QR stands for different types of business"
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-3 rounded-2xl bg-[#F9F9F9] px-4 py-3 shadow-lg sm:bottom-8 sm:left-8 sm:right-8">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1C1C1C]">Customised QR + NFC stand</p>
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
          className="trust-dark flex flex-col items-start justify-between gap-5 rounded-[28px] bg-[#141414] p-6 text-[#F9F9F9] sm:flex-row sm:items-center sm:p-8"
        >
          <div data-reveal="left">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E7FF25]">Ready when you are</p>
            <p className="mt-1.5 text-lg font-medium tracking-tight sm:text-xl">Set up your shop page in minutes.</p>
          </div>
          <div className="flex flex-wrap gap-3" data-reveal="right">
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
