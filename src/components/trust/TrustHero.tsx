'use client';

import { gsap } from 'gsap';
import {
  ArrowDown,
  ArrowRight,
  Facebook,
  Globe,
  Instagram,
  MessageCircle,
  Nfc,
  QrCode,
  Store,
  ThumbsUp,
  UtensilsCrossed,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

interface TrustHeroProps {
  isSignedIn: boolean;
  workspacePath: string;
}

type DemoMode = 'idle' | 'tap' | 'scan';

const HUB_LINKS = [
  { label: 'Google Reviews', icon: ThumbsUp, key: 'review' },
  { label: 'Instagram', icon: Instagram, key: 'instagram' },
  { label: 'Facebook', icon: Facebook, key: 'facebook' },
  { label: 'WhatsApp', icon: MessageCircle, key: 'whatsapp' },
  { label: 'Menu & Website', icon: UtensilsCrossed, key: 'menu' },
  { label: 'Find us on Maps', icon: Globe, key: 'maps' },
] as const;

export function TrustHero({ isSignedIn, workspacePath }: TrustHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [demo, setDemo] = useState<DemoMode>('idle');
  const ctaHref = isSignedIn ? workspacePath : '#get-started';

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;

    const mm = gsap.matchMedia(root);

    mm.add(
      {
        desktop: '(min-width: 1024px)',
        mobile: '(max-width: 1023px)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { reduce, mobile } = context.conditions as { desktop: boolean; mobile: boolean; reduce: boolean };
        if (reduce) return;

        const q = (selector: string) => root.querySelector<HTMLElement>(selector);
        const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

        const stand = q('[data-hero-stand]');
        const phone = q('[data-hero-phone]');
        const sheen = q('[data-hero-sheen]');
        const idle = q('[data-phone-idle]');
        const standLabel = q('[data-label-stand]');
        const hubLabel = q('[data-label-hub]');
        const tapLabel = q('[data-label-tap]');
        const nfcPulse = q('[data-hero-nfc]');
        const connector = q('[data-hero-connector]');
        const review = q('[data-hub-review]');
        const whatsapp = q('[data-hub-whatsapp]');
        const hubCover = q('[data-hub-cover]');
        const hubItems = all('[data-hub-item]');

        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          delay: mobile ? 0.05 : 0.1,
          onComplete: () => {
            if (stand) gsap.to(stand, { y: -3, duration: 2.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
            if (phone) gsap.to(phone, { y: -2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 0.3 });
          },
        });

        // Scene 1 — product reveal (0–1.2s)
        tl.from(all('[data-hero-text]'), { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.09 }, 0)
          .from(stand, { y: 26, autoAlpha: 0, duration: 0.85 }, 0.25)
          .from(phone, { y: 30, autoAlpha: 0, duration: 0.9 }, 0.5)
          .from(connector, { autoAlpha: 0, duration: 0.5 }, 1.05);

        // Scene 2 — focus on the stand (1.2–2.3s)
        if (stand) tl.to(stand, { y: -4, duration: 0.5, ease: 'power2.out' }, 1.2).to(stand, { y: 0, duration: 0.5 }, 1.7);
        if (sheen) {
          tl.fromTo(
            sheen,
            { xPercent: -160, autoAlpha: 0 },
            { xPercent: 180, autoAlpha: 0.9, duration: 1.05, ease: 'power2.inOut' },
            1.2,
          ).set(sheen, { autoAlpha: 0 }, 2.3);
        }
        if (standLabel) tl.from(standLabel, { autoAlpha: 0, y: 8, duration: 0.45 }, 1.35);

        // Scene 3 — phone interaction (2.3–3.5s)
        if (phone) {
          tl.to(phone, { x: -18, y: -5, duration: 0.55, ease: 'power2.inOut' }, 2.35)
            .to(phone, { x: 0, y: 0, duration: 0.6, ease: 'power2.inOut' }, 3.05);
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

        // Scene 4 — Smart Hub opens (3.5–5s)
        if (idle) tl.to(idle, { autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 3.5);
        if (hubCover) tl.from(hubCover, { autoAlpha: 0, y: 10, duration: 0.5 }, 3.65);
        if (hubItems.length) {
          tl.from(hubItems, { autoAlpha: 0, y: 10, duration: 0.42, stagger: 0.11 }, 3.85);
        }
        if (hubLabel) tl.from(hubLabel, { autoAlpha: 0, y: 8, duration: 0.45 }, 4.2);

        // Scene 5 — review and link interaction (5–6.5s)
        if (review) {
          tl.to(
            review,
            { boxShadow: '0 0 0 2px #E7FF25, 0 0 24px rgba(231,255,37,0.4)', duration: 0.35 },
            4.95,
          ).to(review, { boxShadow: '0 0 0 0 rgba(231,255,37,0)', duration: 0.35 }, 5.55);
        }
        if (whatsapp) {
          tl.to(
            whatsapp,
            { boxShadow: '0 0 0 2px #005840, backgroundColor: #E4F3EA', duration: 0.35 },
            5.75,
          ).to(
            whatsapp,
            { boxShadow: '0 0 0 0 rgba(0,88,64,0)', backgroundColor: '#FFFFFF', duration: 0.35 },
            6.3,
          );
        }

        // Scene 6 — final composition settles (6.5–7.5s)
        tl.to({}, { duration: 0.5 }, 6.5);

        if (mobile) tl.timeScale(1.4);
      },
    );

    return () => mm.revert();
  }, []);

  useEffect(() => {
    if (demo === 'idle') return;
    const root = sectionRef.current;
    if (!root) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setDemo('idle'), 2200);
    if (reduce) return () => window.clearTimeout(timer);

    const ctx = gsap.context(() => {
      const phone = root.querySelector<HTMLElement>('[data-hero-phone]');
      const pulse = root.querySelector<HTMLElement>('[data-hero-nfc]');
      const idle = root.querySelector<HTMLElement>('[data-phone-idle]');
      const target = root.querySelector<HTMLElement>(demo === 'tap' ? '[data-hub-review]' : '[data-hub-whatsapp]');

      gsap.set('[data-hub-cover], [data-hub-item]', { autoAlpha: 1, y: 0 });
      if (idle) gsap.set(idle, { autoAlpha: 0 });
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
          boxShadow: '0 0 0 2px #005840, 0 0 20px rgba(0,88,64,0.25)',
          backgroundColor: demo === 'tap' ? '#006B4C' : '#E4F3EA',
          duration: 0.35,
          yoyo: true,
          repeat: 1,
          delay: 0.25,
        });
      }
    }, root);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, [demo]);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="trust-hero-title"
      className="relative isolate overflow-x-clip bg-[#F9F9F9] pb-10 pt-28 sm:pt-32 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:pb-14 lg:pt-28"
    >
      <div
        aria-hidden="true"
        className="trust-hero-glow pointer-events-none absolute left-1/2 top-[-240px] -z-10 h-[560px] w-[min(1040px,118vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(231,255,37,0.28),rgba(231,255,37,0))] blur-2xl"
      />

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
              className="mt-5 text-[clamp(2.35rem,3.95vw,3.7rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[#1C1C1C]"
            >
              <span className="block">One Tap.</span>
              <span className="block whitespace-nowrap">
                Every{' '}
                <span className="bg-[linear-gradient(transparent_72%,rgba(231,255,37,0.8)_72%)] px-0.5">Connection.</span>
              </span>
            </h1>

            <p data-hero-text className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#005840] sm:text-xl">
              Your Business, Connected.
            </p>

            <p data-hero-text className="mt-4 max-w-[46ch] text-base leading-relaxed text-[#5E5E5E] sm:text-lg">
              Turn every customer interaction into an opportunity to connect. Your custom NFC + QR stand opens a branded
              Smart Hub with Google Reviews, social media, menus, WhatsApp and all your important business links in one
              place.
            </p>

          <div className="mt-8 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link
              data-hero-text
              href={ctaHref}
              className="group/cta inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1C1C1C] px-6 text-sm font-semibold text-[#F9F9F9] shadow-[0_14px_34px_-16px_rgba(28,28,28,0.7)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#005840] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005840] sm:h-13 sm:px-7 sm:text-[15px]"
            >
              Get Your Custom Stand
              <ArrowRight
                className="size-4 text-[#E7FF25] transition-transform duration-200 group-hover/cta:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <a
              data-hero-text
              href="#how"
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

        <div data-hero-visual className="order-2 mt-10 w-full lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
            <div className="relative mx-auto w-full max-w-[600px]">
              <div
                className="relative aspect-[10/11] w-full overflow-hidden rounded-[32px] border border-[#1C1C1C]/8 bg-[linear-gradient(160deg,#F6F2E7_0%,#EFEDE3_55%,#E9EFE2_100%)] sm:rounded-[38px]"
                style={{ containerType: 'inline-size' }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-16 top-10 size-[240px] rounded-full bg-[radial-gradient(closest-side,rgba(231,255,37,0.35),transparent)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 bottom-0 size-[280px] rounded-full bg-[radial-gradient(closest-side,rgba(0,88,64,0.14),transparent)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[6%] top-[15%] size-[46%] rounded-full border border-[#005840]/10"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-[4.5%] left-[5%] h-[9%] w-[48%] rounded-[50%] bg-[#1C1C1C]/12 blur-xl"
                />

                {/* Physical stand */}
                <div
                  data-hero-stand
                  className="absolute bottom-[5%] left-[3%] w-[52%] max-w-[330px]"
                  style={{ containerType: 'inline-size' }}
                >
                  <div className="relative aspect-[720/968] w-full overflow-hidden rounded-[20px] shadow-[0_34px_60px_-26px_rgba(28,28,28,0.45)] sm:rounded-[24px]">
                    <img
                      src="/assets/taptogrow/hero-stand.webp"
                      alt="Custom clear acrylic NFC and QR stand with black base on a counter"
                      width={720}
                      height={968}
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute left-[28%] top-[20.5%] flex h-[19%] w-[44%] rotate-[5.5deg] flex-col items-center justify-center bg-[#F3EDDA] font-serif uppercase tracking-[0.12em] text-[#2B2A26]"
                      style={{
                        fontFamily: 'Georgia, "Times New Roman", serif',
                        fontSize: 'clamp(7px, 4.6cqw, 15px)',
                        lineHeight: 1.2,
                      }}
                    >
                      <span>Business</span>
                      <span>Name</span>
                    </div>
                    <span
                      data-hero-sheen
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0"
                    />
                  </div>
                </div>

                {/* Connector */}
                <svg
                  data-hero-connector
                  aria-hidden="true"
                  viewBox="0 0 90 60"
                  fill="none"
                  className="pointer-events-none absolute left-[46%] top-[44%] w-[16%] text-[#005840]"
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
                  className="pointer-events-none absolute bottom-[30%] left-[47%] size-[16cqw] rounded-full border-2 border-[#005840]/50 opacity-0"
                />

                {/* Smartphone with Smart Hub */}
                <div
                  data-hero-phone
                  className="absolute bottom-[4%] right-[4%] w-[41%] max-w-[236px]"
                  style={{ containerType: 'inline-size' }}
                >
                  <div className="relative aspect-[9/19] w-full rounded-[14cqw] bg-[#1C1C1C] p-[2.4cqw] shadow-[0_36px_64px_-26px_rgba(28,28,28,0.55)]">
                    <div className="relative h-full w-full overflow-hidden rounded-[11.6cqw] bg-[#F9F9F9]">
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-[2cqw] z-20 h-[3.2cqw] w-[24cqw] -translate-x-1/2 rounded-full bg-[#1C1C1C]"
                      />

                      {/* Neutral branded screen before the hub opens */}
                      <div
                        data-phone-idle
                        aria-hidden="true"
                        className="trust-phone-idle absolute inset-0 z-10 flex flex-col items-center justify-center gap-[3cqw] bg-[linear-gradient(165deg,#005840,#0F6B4E_55%,#2E7D32)] text-center text-[#F9F9F9]"
                      >
                        <span className="grid size-[16cqw] place-items-center rounded-full bg-[#F9F9F9] text-[#1C1C1C]">
                          <Store className="size-[7.5cqw]" aria-hidden="true" />
                        </span>
                        <span className="px-[6cqw] text-[5cqw] font-medium tracking-[-0.02em]">Business Name</span>
                        <span className="inline-flex items-center gap-[1.6cqw] rounded-full bg-[#F9F9F9]/15 px-[3.4cqw] py-[1.6cqw] text-[3.4cqw] text-[#F9F9F9]/85">
                          <Nfc className="size-[3.6cqw]" />
                          Tap or scan the stand
                        </span>
                      </div>

                      {/* Smart Hub screen */}
                      <div className="flex h-full flex-col">
                        <div
                          data-hub-cover
                          className="relative h-[22cqw] shrink-0 bg-[linear-gradient(135deg,#005840_0%,#0E6E4F_55%,#2E7D32_100%)]"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute right-[4cqw] top-[4cqw] size-[14cqw] rounded-full bg-[#E7FF25]/15"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute left-[4cqw] top-[5cqw] rounded-full bg-[#F9F9F9]/15 px-[2.6cqw] py-[1cqw] font-mono text-[2.6cqw] uppercase tracking-[0.14em] text-[#F9F9F9]"
                          >
                            Smart Hub
                          </span>
                        </div>
                        <div className="flex min-h-0 flex-1 flex-col px-[4cqw]">
                          <span
                            aria-hidden="true"
                            className="-mt-[6.5cqw] grid size-[14cqw] shrink-0 place-items-center rounded-full border-[0.8cqw] border-[#F9F9F9] bg-[#F1E9D6] text-[#1C1C1C]"
                          >
                            <Store className="size-[6.5cqw]" aria-hidden="true" />
                          </span>
                          <p className="mt-[2cqw] text-[5.2cqw] font-semibold leading-tight tracking-[-0.02em] text-[#1C1C1C]">
                            Business Name
                          </p>
                          <p className="mt-[1cqw] text-[3.5cqw] leading-snug text-[#5E5E5E]">
                            Tap to review us or connect with us.
                          </p>

                          <div className="mt-[3.6cqw] flex flex-col gap-[2.2cqw]">
                            {HUB_LINKS.map((link, index) => {
                              const Icon = link.icon;
                              const primary = index === 0;
                              const attrs: Record<string, string> = { 'data-hub-item': '' };
                              if (link.key === 'review') attrs['data-hub-review'] = '';
                              if (link.key === 'whatsapp') attrs['data-hub-whatsapp'] = '';
                              return (
                                <span
                                  key={link.key}
                                  {...attrs}
                                  className={`flex items-center justify-center gap-[2cqw] rounded-full py-[3.2cqw] text-[4.1cqw] font-semibold ${
                                    primary
                                      ? 'bg-[#005840] text-[#F9F9F9]'
                                      : 'border border-[#1C1C1C]/10 bg-white text-[#1C1C1C]'
                                  }`}
                                >
                                  <Icon className={`size-[4.4cqw] ${primary ? 'text-[#E7FF25]' : 'text-[#005840]'}`} />
                                  {link.label}
                                </span>
                              );
                            })}
                          </div>
                          <p className="mt-auto pb-[5cqw] text-center font-mono text-[2.7cqw] font-medium uppercase tracking-[0.16em] text-[#5E5E5E]/70">
                            Powered by TapToGrow
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Product annotations */}
                <div
                  data-label-stand
                  className="absolute left-[4%] top-[5%] flex items-center gap-1.5 rounded-full border border-[#1C1C1C]/10 bg-white/95 px-2.5 py-1.5 font-medium text-[#1C1C1C] shadow-[0_12px_26px_-16px_rgba(28,28,28,0.4)]"
                  style={{ fontSize: 'clamp(8px, 1.9cqw, 12px)' }}
                >
                  <QrCode className="size-[1.4em] text-[#005840]" aria-hidden="true" />
                  Custom QR + NFC Stand
                </div>
                <div
                  data-label-hub
                  className="absolute right-[4%] top-[5%] flex items-center gap-1.5 rounded-full border border-[#1C1C1C]/10 bg-white/95 px-2.5 py-1.5 font-medium text-[#1C1C1C] shadow-[0_12px_26px_-16px_rgba(28,28,28,0.4)]"
                  style={{ fontSize: 'clamp(8px, 1.9cqw, 12px)' }}
                >
                  <span aria-hidden="true" className="size-1.5 rounded-full bg-[#E7FF25] ring-1 ring-[#005840]/30" />
                  Your Smart Hub
                </div>
                <div
                  data-label-tap
                  className="absolute bottom-[34%] left-[40%] z-10 flex items-center gap-1.5 rounded-full bg-[#1C1C1C] px-3 py-1.5 font-mono font-semibold uppercase tracking-[0.12em] text-[#E7FF25] opacity-0 shadow-lg"
                  style={{ fontSize: 'clamp(8px, 1.7cqw, 11px)' }}
                >
                  <Nfc className="size-[1.2em]" aria-hidden="true" />
                  Tap or Scan
                </div>
              </div>

              {/* Optional interactive demo */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5E5E5E]">
                  Explore the Smart Hub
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

        <p
          data-hero-text
          className="order-3 mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-sm text-[#5E5E5E] lg:col-start-1 lg:row-start-2 lg:mt-0 lg:justify-start lg:text-left"
        >
          <span>Custom branded</span>
          <span aria-hidden="true" className="size-1 rounded-full bg-[#005840]/40" />
          <span>QR + NFC</span>
          <span aria-hidden="true" className="size-1 rounded-full bg-[#005840]/40" />
          <span>Your own Smart Hub</span>
        </p>
      </div>
    </section>
  );
}
