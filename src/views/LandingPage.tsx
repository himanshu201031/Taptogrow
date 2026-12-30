'use client';

import { useEffect, useRef } from 'react';
import { TrustCare, TrustFaq } from '../components/trust/TrustCare.tsx';
import { TrustFooter, TrustLookup } from '../components/trust/TrustFooter.tsx';
import { TrustHero } from '../components/trust/TrustHero.tsx';
import { TrustInquiry } from '../components/trust/TrustInquiry.tsx';
import { TrustNav } from '../components/trust/TrustNav.tsx';
import { TrustProcess } from '../components/trust/TrustProcess.tsx';
import { TrustBestsellers, TrustGallery, TrustProfessions } from '../components/trust/TrustWork.tsx';
import { Preloader } from '../components/Preloader.tsx';
import { useAuth } from '../context/AuthContext.tsx';

export function LandingPage({ supportEmail }: { supportEmail: string }) {
  const { profile } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);
  const isSignedIn = Boolean(profile);
  const workspacePath = profile?.role === 'admin' ? '/admin' : '/dashboard';

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    let startTimer: number | undefined;

    // Load the animation library only after the preloader has gone, so it does not block the first paint.
    // Smooth scrolling (Lenis) is set up once for the whole site in SiteMotion.
    const startMotion = () => {
      startTimer = window.setTimeout(() => {
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
        .then(([{ gsap }, scrollTriggerModule]) => {
          if (cancelled) return;
          const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
          gsap.registerPlugin(ScrollTrigger);

          const mm = gsap.matchMedia(rootRef);
          const revealItems = gsap.utils.toArray<HTMLElement>('[data-reveal]', rootRef.current);
          // One batched trigger for all reveal blocks instead of one trigger per block.
          // Blocks fade and rise in one after another when they scroll into view, and fade
          // back out in reverse order when the visitor scrolls back up.
          const revealSections = (mobile: boolean) => {
            // A block with data-reveal="left" or "right" slides in from that side; any other
            // block rises into place from below. Blocks stay visible after they show once.
            const hiddenFor = (el: Element) => {
              const direction = (el as HTMLElement).dataset.reveal;
              const slide = mobile ? 30 : 56;
              if (direction === 'left') return { autoAlpha: 0, x: -slide, y: 0 };
              if (direction === 'right') return { autoAlpha: 0, x: slide, y: 0 };
              return { autoAlpha: 0, x: 0, y: mobile ? 26 : 40 };
            };
            gsap.set(revealItems, {
              autoAlpha: 0,
              force3D: true,
              x: (i, el) => hiddenFor(el).x,
              y: (i, el) => hiddenFor(el).y,
            });
            ScrollTrigger.batch(revealItems, {
              start: mobile ? 'top 92%' : 'top 88%',
              onEnter: (batch) =>
                gsap.to(batch, {
                  autoAlpha: 1,
                  force3D: true,
                  x: 0,
                  y: 0,
                  duration: mobile ? 0.7 : 0.9,
                  ease: 'power3.out',
                  stagger: mobile ? 0.06 : 0.09,
                  overwrite: true,
                }),
            });
          };
          // Phone: shorter travel and an earlier trigger, so sections do not sit empty while you scroll.
          mm.add('(max-width: 639px)', () => revealSections(true));
          mm.add('(min-width: 640px)', () => revealSections(false));

          // Desktop only: a small scroll-linked drift on the hero mockup.
          mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
            const heroVisual = rootRef.current?.querySelector<HTMLElement>('[data-hero-visual]');
            if (!heroVisual) return;
            gsap.to(heroVisual, {
              y: -36,
              ease: 'none',
              scrollTrigger: { trigger: heroVisual, start: 'top top', end: 'bottom top', scrub: 0.6 },
            });
          });

          const ctx = gsap.context(() => {
            const statusCard = rootRef.current?.querySelector<HTMLElement>('[data-status-card]');
            if (statusCard) {
              gsap.from(statusCard.querySelectorAll('[data-status-row]'), {
                x: -14,
                autoAlpha: 0,
                duration: 0.5,
                stagger: 0.07,
                ease: 'power2.out',
                scrollTrigger: { trigger: statusCard, start: 'top 80%', once: true },
              });
            }
            // Footer wordmark drifts sideways as it enters and leaves the viewport.
            const wordmark = rootRef.current?.querySelector<HTMLElement>('[data-footer-wordmark]');
            if (wordmark) {
              gsap.fromTo(
                wordmark,
                { xPercent: -3 },
                {
                  xPercent: 3,
                  ease: 'none',
                  scrollTrigger: { trigger: wordmark, start: 'top bottom', end: 'bottom top', scrub: 0.8 },
                },
              );
            }
          }, rootRef);

          let refreshTimer: number | undefined;
          document.fonts?.ready
            .then(() => {
              refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
            })
            .catch(() => undefined);

          cleanup = () => {
            if (refreshTimer) window.clearTimeout(refreshTimer);
            mm.revert();
            ctx.revert();
          };
        })
        .catch(() => undefined);
      }, 0);
    };

    if (document.documentElement.dataset.siteLoaded === 'true') {
      startMotion();
    } else {
      window.addEventListener('site:loaded', startMotion, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('site:loaded', startMotion);
      window.clearTimeout(startTimer);
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-keep-theme
      className="trust-root relative flex min-h-screen flex-col overflow-x-clip bg-[#F9F9F9] text-[#1C1C1C] antialiased"
    >
      <Preloader />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-full focus:bg-[#005840] focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-[#F9F9F9]"
      >
        Skip to content
      </a>

      <TrustNav isSignedIn={isSignedIn} workspacePath={workspacePath} />

      <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
        <TrustHero isSignedIn={isSignedIn} workspacePath={workspacePath} />
        <TrustBestsellers />
        <TrustGallery />
        <TrustProfessions isSignedIn={isSignedIn} workspacePath={workspacePath} />
        <TrustProcess isSignedIn={isSignedIn} workspacePath={workspacePath} supportEmail={supportEmail} />
        <TrustInquiry />
        <TrustCare isSignedIn={isSignedIn} workspacePath={workspacePath} />
        <TrustFaq supportEmail={supportEmail} />
        <TrustLookup />
      </main>

      <TrustFooter isSignedIn={isSignedIn} workspacePath={workspacePath} supportEmail={supportEmail} />
    </div>
  );
}
