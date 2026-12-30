'use client';

import { ArrowDown, ArrowRight, Check, Download, ExternalLink, MapPin, Nfc, QrCode, Share2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { HubLinkType } from '../../lib/validation/qr.ts';
import { GoogleGlyph, HubLinkTypeIcon, LINK_TILE_BG } from '../shop/hubLinkVisuals.tsx';
import { printGallerySrcSet } from './TrustWork.tsx';

interface TrustHeroProps {
  isSignedIn: boolean;
  workspacePath: string;
}

type DemoMode = 'idle' | 'tap' | 'scan';

const HUB_LINKS: readonly { label: string; linkType: HubLinkType; key: string }[] = [
  { label: 'Instagram', linkType: 'instagram', key: 'instagram' },
  { label: 'Facebook', linkType: 'facebook', key: 'facebook' },
  { label: 'WhatsApp', linkType: 'whatsapp', key: 'whatsapp' },
  { label: 'YouTube', linkType: 'youtube', key: 'youtube' },
  { label: 'LinkedIn', linkType: 'linkedin', key: 'linkedin' },
  { label: 'Website', linkType: 'website', key: 'website' },
];

export function TrustHero({ isSignedIn, workspacePath }: TrustHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [demo, setDemo] = useState<DemoMode>('idle');
  const ctaHref = isSignedIn ? workspacePath : '#price';

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    let cancelled = false;
    let mm: any;

    // Load the animation library after first paint so the hero does not block page load.
    void import('gsap')
      .then(({ gsap }) => {
        if (cancelled) return;
        mm = gsap.matchMedia(root);

        mm.add(
          {
            desktop: '(min-width: 1024px)',
            mobile: '(max-width: 1023px)',
            reduce: '(prefers-reduced-motion: reduce)',
          },
          (context: any) => {
            const { reduce, mobile } = context.conditions as { desktop: boolean; mobile: boolean; reduce: boolean };
            if (reduce) return;

            // Hold the story until the preloader starts to lift, so the tap and
            // Smart Hub reveal are not hidden behind the loading screen.
            const build = () => {
            const q = (selector: string) => root.querySelector<HTMLElement>(selector);
            const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

            const stand = q('[data-hero-stand]');
            const phone = q('[data-hero-phone]');
            const tapLabel = q('[data-label-tap]');
            const nfcPulse = q('[data-hero-nfc]');
            const connector = q('[data-hero-connector]');
            const review = q('[data-hub-review]');
            const whatsapp = q('[data-hub-whatsapp]');
            const screen = q('[data-hero-screen]');
            const idle = q('[data-hero-idle]');

            // Mobile starts with a simple tap prompt on the phone. The Smart Hub
            // screen appears only after the phone taps the stand.
            if (mobile) {
              if (idle) gsap.set(idle, { autoAlpha: 1 });
              if (screen) gsap.set(screen, { autoAlpha: 0, y: 12 });
            }

            const tl = gsap.timeline({
              defaults: { ease: 'power3.out' },
              delay: mobile ? 0.35 : 0.3,
              onComplete: () => {
                if (stand) gsap.to(stand, { y: -3, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
                if (phone) gsap.to(phone, { y: -2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.3 });
              },
            });

            // Scene 1 — product reveal. Hero text stays readable from first paint.
            tl.from(all('[data-hero-text]'), { y: 22, duration: 0.7, stagger: 0.09 }, 0)
              .from(stand, { y: 26, autoAlpha: 0, duration: 0.85 }, 0.25)
              .from(phone, { y: 30, autoAlpha: 0, duration: 0.9 }, 0.5);

            if (mobile) {
              // Mobile story: tap prompt → phone taps the stand → Smart Hub opens.
              if (tapLabel) {
                tl.fromTo(tapLabel, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 1.55);
              }
              if (phone) {
                tl.to(phone, { x: -26, y: -4, duration: 0.45, ease: 'power2.inOut' }, 1.6).to(
                  phone,
                  { x: 0, y: 0, duration: 0.5, ease: 'power2.inOut' },
                  2.2,
                );
              }
              if (nfcPulse) {
                tl.fromTo(
                  nfcPulse,
                  { scale: 0.5, autoAlpha: 0.95 },
                  { scale: 2, autoAlpha: 0, duration: 0.8, ease: 'power2.out' },
                  1.95,
                );
                tl.fromTo(
                  nfcPulse,
                  { scale: 0.5, autoAlpha: 0.7 },
                  { scale: 1.8, autoAlpha: 0, duration: 0.7, ease: 'power2.out' },
                  2.3,
                );
              }
              if (tapLabel) {
                tl.to(tapLabel, { autoAlpha: 0, duration: 0.25 }, 2.6);
              }
              if (idle) {
                tl.to(idle, { autoAlpha: 0, duration: 0.3 }, 2.5);
              }
              if (screen) {
                tl.to(screen, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 2.6);
              }
              if (review) {
                tl.to(review, { boxShadow: '0 0 0 2px #E7FF25, 0 0 24px rgba(231,255,37,0.4)', duration: 0.35 }, 3.2).to(
                  review,
                  { boxShadow: '0 0 0 0 rgba(231,255,37,0)', duration: 0.35 },
                  3.8,
                );
              }
              if (whatsapp) {
                tl.to(
                  whatsapp,
                  { boxShadow: '0 0 0 2px #25D366, 0 0 18px rgba(37,211,102,0.4)', borderColor: 'rgba(37,211,102,0.7)', duration: 0.35 },
                  3.9,
                ).to(
                  whatsapp,
                  { boxShadow: '0 0 0 0 rgba(37,211,102,0)', borderColor: 'rgba(255,255,255,0.1)', duration: 0.35 },
                  4.45,
                );
              }
              tl.to({}, { duration: 0.2 }, 4.45);
              tl.timeScale(1.25);
              return;
            }

            // Desktop story: stand focus → tap or scan → link highlights.
            tl.from(connector, { autoAlpha: 0, duration: 0.5 }, 1.05);
            if (stand) tl.to(stand, { y: -4, duration: 0.5, ease: 'power2.out' }, 1.2).to(stand, { y: 0, duration: 0.5 }, 1.7);
            if (phone) {
              tl.to(phone, { x: -18, y: -5, duration: 0.55, ease: 'power2.inOut' }, 2.35).to(
                phone,
                { x: 0, y: 0, duration: 0.6, ease: 'power2.inOut' },
                3.05,
              );
            }
            if (nfcPulse) {
              tl.fromTo(
                nfcPulse,
                { scale: 0.5, autoAlpha: 0.95 },
                { scale: 1.9, autoAlpha: 0, duration: 0.85, ease: 'power2.out', repeat: 1 },
                2.4,
              );
            }
            if (tapLabel) {
              tl.fromTo(tapLabel, { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 2.45).to(
                tapLabel,
                { autoAlpha: 0, duration: 0.3 },
                3.2,
              );
            }
            if (review) {
              tl.to(review, { boxShadow: '0 0 0 2px #E7FF25, 0 0 24px rgba(231,255,37,0.4)', duration: 0.35 }, 3.3).to(
                review,
                { boxShadow: '0 0 0 0 rgba(231,255,37,0)', duration: 0.35 },
                3.9,
              );
            }
            if (whatsapp) {
              tl.to(
                whatsapp,
                { boxShadow: '0 0 0 2px #25D366, 0 0 18px rgba(37,211,102,0.4)', borderColor: 'rgba(37,211,102,0.7)', duration: 0.35 },
                4.05,
              ).to(
                whatsapp,
                { boxShadow: '0 0 0 0 rgba(37,211,102,0)', borderColor: 'rgba(255,255,255,0.1)', duration: 0.35 },
                4.6,
              );
            }
            tl.to({}, { duration: 0.3 }, 4.6);
            };

            if (document.documentElement.dataset.siteLoaded === 'true') {
              build();
              return;
            }
            const onReady = () => build();
            window.addEventListener('site:loaded', onReady, { once: true });
            return () => window.removeEventListener('site:loaded', onReady);
          },
        );
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      mm?.revert();
    };
  }, []);

  useEffect(() => {
    if (demo === 'idle') return;
    const root = sectionRef.current;
    if (!root) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    const timer = window.setTimeout(() => setDemo('idle'), 2200);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduce) {
      void import('gsap')
        .then(({ gsap }) => {
          if (cancelled) return;
          ctx = gsap.context(() => {
            const phone = root.querySelector<HTMLElement>('[data-hero-phone]');
            const pulse = root.querySelector<HTMLElement>('[data-hero-nfc]');
            const target = root.querySelector<HTMLElement>(demo === 'tap' ? '[data-hub-review]' : '[data-hub-whatsapp]');

            if (phone) {
              gsap.to(phone, {
                x: demo === 'tap' ? -14 : 0,
                duration: 0.4,
                ease: 'power2.inOut',
                yoyo: true,
                repeat: 1,
              });
            }
            if (pulse) {
              gsap.fromTo(
                pulse,
                { scale: 0.5, autoAlpha: 0.95 },
                { scale: 1.9, autoAlpha: 0, duration: 0.85, ease: 'power2.out', repeat: 1 },
              );
            }
            if (target) {
              gsap.to(target, {
                boxShadow:
                  demo === 'tap'
                    ? '0 0 0 2px #E7FF25, 0 0 22px rgba(231,255,37,0.45)'
                    : '0 0 0 2px #25D366, 0 0 20px rgba(37,211,102,0.45)',
                duration: 0.35,
                yoyo: true,
                repeat: 1,
                delay: 0.25,
              });
            }
          }, root);
        })
        .catch(() => undefined);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      ctx?.revert();
    };
  }, [demo]);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="trust-hero-title"
      className="relative isolate overflow-x-clip bg-[#F9F9F9] pb-10 pt-24 sm:pt-32 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-14 lg:pt-28"
    >
      <div className="trust-wrap grid grid-cols-1 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:items-center lg:gap-10 xl:gap-14">
        <div className="order-1 flex min-w-0 flex-col items-start lg:col-start-1 lg:row-start-1">
          <p
            data-hero-text
            className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#005840]"
          >
            <span aria-hidden="true" className="h-px w-6 bg-[#005840]" />
            Custom NFC + QR Acrylic Stands
          </p>

          <h1
            id="trust-hero-title"
            data-hero-text
            className="mt-5 text-[clamp(1.9rem,8.4vw,3.35rem)] font-medium leading-[1.04] tracking-[-0.04em] text-[#1C1C1C] lg:leading-[1.02]"
          >
            <span className="block">One Tap.</span>
            <span className="block">
              Grow <span className="box-decoration-clone bg-[#E7FF25] px-1">Your Business.</span>
            </span>
          </h1>

          <p data-hero-text className="mt-4 max-w-[52ch] text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
            Taptogrow turns one custom NFC + QR stand into your Smart Hub. A Smart Hub is your shop page. One tap or
            scan opens your Google Reviews, WhatsApp, menu, map and social links in one place. Get more reviews and
            connect with customers easily.
          </p>

          <div className="mt-7 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              data-hero-text
              href={ctaHref}
              className="group/cta inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1C1C1C] px-6 text-sm font-semibold text-[#F9F9F9] shadow-[0_14px_34px_-16px_rgba(28,28,28,0.7)] transition-[background-color,box-shadow] duration-200 hover:bg-[#005840] hover:shadow-[0_18px_36px_-16px_rgba(0,88,64,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005840] sm:h-13 sm:px-7 sm:text-[15px]"
            >
              Get Your Custom Stand
              <ArrowRight
                className="size-4 text-[#E7FF25] transition-transform duration-200 group-hover/cta:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <a
              data-hero-text
              href="#process"
              className="group/see inline-flex h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-[#1C1C1C] transition-colors duration-200 hover:text-[#005840] sm:h-13 sm:px-5 sm:text-[15px]"
            >
              <span className="relative">
                See How It Works
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-hover/see:scale-x-100" />
              </span>
              <ArrowDown
                className="size-4 transition-transform duration-300 group-hover/see:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </div>
        </div>

        <div data-hero-visual className="order-2 mt-8 w-full sm:mt-10 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
          <div className="relative mx-auto w-full max-w-[600px]">
            <div
              className="relative aspect-[5/6] w-full sm:aspect-[10/11]"
              style={{ containerType: 'inline-size' }}
            >
              {/* Physical stand */}
              <div
                data-hero-stand
                className="absolute bottom-[1%] left-0 w-[44%] max-w-[305px] sm:bottom-[4%] sm:left-[1%] sm:w-[48%] min-[480px]:w-[50%]"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[12%] bottom-[4%] h-[7%] rounded-[50%] bg-[#1C1C1C]/20 blur-lg"
                />
                <img
                  src="/assets/print-gallery/monochrome-google-review-qr-stand.webp"
                  srcSet={printGallerySrcSet('/assets/print-gallery/monochrome-google-review-qr-stand.webp')}
                  sizes="(min-width: 640px) 290px, 44vw"
                  alt="Taptogrow monochrome acrylic QR stand with Google review QR code and NFC tap badge"
                  width={836}
                  height={1254}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="relative z-10 h-auto w-full drop-shadow-[0_26px_32px_rgba(28,28,28,0.28)]"
                />
              </div>

              {/* Connector (desktop) */}
              <svg
                data-hero-connector
                aria-hidden="true"
                viewBox="0 0 90 60"
                fill="none"
                className="pointer-events-none absolute left-[43%] top-[44%] hidden w-[15%] text-[#005840] sm:block"
              >
                <path
                  d="M4 44C24 12 60 10 84 28"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeDasharray="4 6"
                  strokeLinecap="round"
                />
                <circle cx="84" cy="28" r="3" fill="#E7FF25" stroke="currentColor" strokeWidth="1.2" />
              </svg>

              {/* NFC pulse */}
              <span
                data-hero-nfc
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[30%] left-[30%] size-[20cqw] rounded-full border-2 border-[#005840]/50 opacity-0 sm:left-[44%] sm:size-[15cqw]"
              />

              {/* Smartphone with real Smart Hub layout */}
              <div
                data-hero-phone
                className="absolute bottom-0 right-0 w-[54%] max-w-[264px] sm:bottom-[4%] sm:right-[3%] sm:w-[45.5%]"
                style={{ containerType: 'inline-size' }}
              >
                <div className="relative aspect-[9/19] w-full rounded-[13.5cqw] bg-[#141416] p-[2.1cqw] shadow-[0_38px_70px_-24px_rgba(12,12,14,0.68),0_0_0_1px_rgba(255,255,255,0.08)]">
                  <div className="relative h-full w-full overflow-hidden rounded-[11.4cqw] bg-[#0D0D10] text-[#F9F9F9]">
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-[2cqw] z-20 h-[2.8cqw] w-[22cqw] -translate-x-1/2 rounded-full bg-[#050506]"
                    />

                    {/* Mobile tap prompt before the Smart Hub opens */}
                    <div
                      data-hero-idle
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-[3cqw] bg-[#0D0D10] px-[8cqw] text-center opacity-0"
                    >
                      <span className="grid size-[18cqw] place-items-center rounded-full border border-[#E7FF25]/40 bg-[#E7FF25]/10 text-[#E7FF25]">
                        <Nfc className="size-[8cqw]" />
                      </span>
                      <span className="text-[4.6cqw] font-bold text-white">Tap the stand</span>
                      <span className="text-[3.1cqw] leading-snug text-white/55">Your Smart Hub opens here</span>
                    </div>

                    {/* Smart Hub screen matching the live Smart Business page */}
                    <div
                      data-hero-screen
                      className="flex h-full flex-col px-[4.2cqw] pb-[3.6cqw] pt-[6cqw]"
                    >
                      {/* Top Smart Hub bar */}
                      <div className="flex shrink-0 items-center justify-between gap-[2cqw]">
                        <span className="truncate font-mono text-[2.55cqw] font-semibold uppercase tracking-[0.14em] text-white/75">
                          Taptogrow · Smart Business
                        </span>
                        <span
                          aria-hidden="true"
                          className="grid size-[6.6cqw] shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-white/85"
                        >
                          <Share2 className="size-[3.2cqw]" />
                        </span>
                      </div>

                      {/* Taptogrow banner, centered logo and Save Contact */}
                      <div className="relative mt-[2.2cqw] shrink-0">
                        <div className="relative flex h-[30cqw] w-full flex-col items-center justify-center gap-[1.2cqw] overflow-hidden rounded-[4.5cqw] border border-[#E7FF25]/25 bg-[#123B2C] px-[4cqw] pb-[8cqw] text-center">
                          <img
                            src="/logo-mark-white.png"
                            alt=""
                            width={512}
                            height={450}
                            className="h-[12cqw] w-auto"
                          />
                          <span className="text-[4.4cqw] font-bold tracking-[0.01em] text-white">Taptogrow</span>
                        </div>
                        <div className="relative z-10 -mt-[6.2cqw] flex flex-col items-center">
                          <span
                            aria-hidden="true"
                            className="grid size-[14.4cqw] shrink-0 place-items-center overflow-hidden rounded-full border-[0.8cqw] border-[#0D0D10] bg-white p-[2.4cqw] shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
                          >
                            <img
                              src="/logo-mark.png"
                              alt=""
                              width={512}
                              height={450}
                              className="h-auto w-full"
                            />
                          </span>
                          <span className="mt-[1.6cqw] inline-flex items-center gap-[1.2cqw] rounded-full bg-[#E7FF25] px-[3.6cqw] py-[1.7cqw] text-[3.1cqw] font-bold text-[#1C1C1C] shadow-sm">
                            <Download className="size-[2.9cqw]" aria-hidden="true" />
                            Save Contact
                          </span>
                        </div>
                      </div>

                      {/* Identity block */}
                      <div className="mt-[2.2cqw] shrink-0 text-left">
                        <p className="text-[5.6cqw] font-extrabold leading-[1.06] tracking-[-0.025em] text-white">
                          Taptogrow
                        </p>
                        <p className="mt-[0.8cqw] text-[3.3cqw] font-medium text-white/60">Smart Business Page</p>
                        <p className="mt-[0.9cqw] inline-flex items-center gap-[1cqw] text-[3cqw] text-white/60">
                          <MapPin className="size-[3cqw] shrink-0 text-[#E7FF25]" aria-hidden="true" />
                          <span>Bengaluru, India</span>
                        </p>
                        <div className="mt-[2cqw]">
                          <span className="inline-flex items-center gap-[1.1cqw] rounded-full border border-[#22C55E]/35 bg-[#052E16]/75 px-[2.8cqw] py-[1.1cqw] text-[2.65cqw] font-semibold text-[#6EE7B7]">
                            <Check className="size-[2.7cqw]" aria-hidden="true" />
                            Active Smart Business Page
                          </span>
                        </div>
                      </div>

                      {/* Google Review card */}
                      <div
                        data-hub-review
                        className="mt-[2.6cqw] shrink-0 rounded-[4.6cqw] border border-white/10 bg-[#181613] px-[3.4cqw] py-[2.8cqw] text-center"
                      >
                        <span className="mx-auto grid size-[10cqw] place-items-center rounded-full bg-white shadow-sm">
                          <GoogleGlyph className="size-[6.2cqw]" />
                        </span>
                        <p className="mt-[1.7cqw] text-[4.1cqw] font-extrabold leading-tight text-white">
                          Review Us on Google
                        </p>
                        <p className="mt-[0.8cqw] text-[2.9cqw] leading-snug text-white/55">
                          Share your honest experience with us.
                        </p>
                        <span className="mt-[2.3cqw] flex w-full items-center justify-center gap-[1.4cqw] rounded-full bg-[#E7FF25] py-[2.4cqw] text-[3.4cqw] font-bold text-[#1C1C1C]">
                          <span>Write a Google Review</span>
                          <ExternalLink className="size-[3.1cqw] shrink-0" aria-hidden="true" />
                        </span>
                      </div>

                      {/* Connect With Us 3-column grid using exact Smart Hub icons */}
                      <p className="mb-[1.8cqw] mt-[3cqw] shrink-0 text-left font-mono text-[2.75cqw] font-bold uppercase tracking-[0.16em] text-white/60">
                        Connect With Us
                      </p>
                      <div className="grid shrink-0 grid-cols-3 gap-[2cqw]">
                        {HUB_LINKS.map((link) => {
                          return (
                            <span
                              key={link.key}
                              {...(link.key === 'whatsapp' ? { 'data-hub-whatsapp': '' } : {})}
                              className="flex min-h-[20cqw] flex-col items-center justify-center gap-[1.4cqw] rounded-[3.8cqw] border border-white/10 bg-[#181613] px-[1.2cqw] py-[2cqw] text-center"
                            >
                              <span
                                className="grid size-[9cqw] shrink-0 place-items-center rounded-[2.4cqw] text-white shadow-sm [&_svg]:size-[5cqw] [&_svg]:text-white"
                                style={{ background: LINK_TILE_BG[link.linkType] }}
                              >
                                <HubLinkTypeIcon linkType={link.linkType} />
                              </span>
                              <span className="line-clamp-2 w-full text-[2.8cqw] font-semibold leading-[1.15] text-white/90">
                                {link.label}
                              </span>
                            </span>
                          );
                        })}
                      </div>

                      <p className="mt-auto pt-[1.5cqw] text-center font-mono text-[2.4cqw] font-medium uppercase tracking-[0.16em] text-white/40">
                        Powered by Taptogrow
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tap hint */}
              <div
                data-label-tap
                className="absolute bottom-[22%] left-[2%] z-10 flex items-center gap-1.5 rounded-full bg-[#1C1C1C] px-3 py-1.5 font-mono font-semibold uppercase tracking-[0.12em] text-[#E7FF25] opacity-0 shadow-lg sm:bottom-[34%] sm:left-[40%]"
                style={{ fontSize: 'clamp(8px, 1.7cqw, 11px)' }}
              >
                <Nfc className="size-[1.2em]" aria-hidden="true" />
                Tap or Scan
              </div>
            </div>

            {/* Optional interactive demo */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3B3F3C]">
                Try the Smart Hub
              </span>
              <div className="inline-flex rounded-full border border-[#1C1C1C]/10 bg-white p-1 shadow-[0_10px_24px_-18px_rgba(28,28,28,0.4)]">
                <button
                  type="button"
                  aria-pressed={demo === 'tap'}
                  onClick={() => setDemo('tap')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    demo === 'tap' ? 'bg-[#005840] text-[#F9F9F9]' : 'text-[#1C1C1C] hover:bg-[#F1F2EF]'
                  }`}
                >
                  <Nfc className="size-3.5" aria-hidden="true" />
                  Tap with NFC
                </button>
                <button
                  type="button"
                  aria-pressed={demo === 'scan'}
                  onClick={() => setDemo('scan')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    demo === 'scan' ? 'bg-[#005840] text-[#F9F9F9]' : 'text-[#1C1C1C] hover:bg-[#F1F2EF]'
                  }`}
                >
                  <QrCode className="size-3.5" aria-hidden="true" />
                  Scan QR
                </button>
              </div>
            </div>
            <p className="mt-2 text-center text-[10px] leading-relaxed text-[#5E5E5E]/80">
              Product mockup shown. The QR code on the stand is a visual placeholder.
            </p>
          </div>
        </div>

        <ul
          data-hero-text
          className="order-3 mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center text-[13px] text-[#3B3F3C] sm:text-sm lg:col-start-1 lg:row-start-2 lg:mt-0 lg:justify-start lg:text-left"
        >
          {['Design approved before print', 'No app for customers', 'Update links without reprinting'].map((point) => (
            <li key={point} className="inline-flex items-center gap-1.5">
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-[#E4F3EA] text-[#005840]">
                <Check className="size-2.5" aria-hidden="true" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
