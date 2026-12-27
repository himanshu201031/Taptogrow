'use client';

import { useEffect, useRef, useState } from 'react';
import { TrustCare, TrustFaq } from '../components/trust/TrustCare.tsx';
import { TrustFooter, TrustLookup } from '../components/trust/TrustFooter.tsx';
import { TrustHero } from '../components/trust/TrustHero.tsx';
import { TrustNav } from '../components/trust/TrustNav.tsx';
import { TrustProcess } from '../components/trust/TrustProcess.tsx';
import { TrustBestsellers, TrustGallery, TrustProfessions } from '../components/trust/TrustWork.tsx';
import { Preloader } from '../components/Preloader.tsx';
import { useAuth } from '../context/AuthContext.tsx';

export function LandingPage({ supportEmail }: { supportEmail: string }) {
  const { profile } = useAuth();
  const rootRef = useRef<HTMLDivElement>(null);
  const [motionOn, setMotionOn] = useState(false);
  const isSignedIn = Boolean(profile);
  const workspacePath = profile?.role === 'admin' ? '/admin' : '/dashboard';

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;

    // Load the animation library after first paint so it does not delay page load.
    const startTimer = window.setTimeout(() => {
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])
        .then(([{ gsap }, scrollTriggerModule, { default: Lenis }]) => {
          if (cancelled) return;
          const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
          gsap.registerPlugin(ScrollTrigger);
          setMotionOn(true);

          // Lenis smooth scroll, synced with GSAP ScrollTrigger.
          const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
          lenis.on('scroll', ScrollTrigger.update);
          const tick = (time: number) => {
            lenis.raf(time * 1000);
          };
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);

          const mm = gsap.matchMedia(rootRef);
          const revealSections = (mobile: boolean) => {
            gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
              gsap.from(el, {
                y: mobile ? 22 : 32,
                autoAlpha: 0,
                duration: mobile ? 0.65 : 0.8,
                ease: 'power3.out',
                scrollTrigger: { trigger: el, start: mobile ? 'top 92%' : 'top 90%', once: true },
              });
            });
          };
          // Phone: shorter travel and an earlier trigger, so sections do not sit empty while you scroll.
          mm.add('(max-width: 639px)', () => revealSections(true));
          mm.add('(min-width: 640px)', () => revealSections(false));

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
          }, rootRef);

          const handleAnchorClick = (e: MouseEvent) => {
            // Keyboard activation (detail === 0) keeps the native jump so focus moves.
            if (e.detail === 0) return;
            const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
            if (!target) return;
            const hash = target.getAttribute('href');
            if (!hash || hash === '#') return;
            const dest = document.querySelector(hash);
            if (dest instanceof HTMLElement) {
              e.preventDefault();
              lenis.scrollTo(dest, { offset: -96, duration: 1.05 });
            }
          };
          document.addEventListener('click', handleAnchorClick);

          let refreshTimer: number | undefined;
          document.fonts?.ready
            .then(() => {
              refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
            })
            .catch(() => undefined);

          cleanup = () => {
            document.removeEventListener('click', handleAnchorClick);
            if (refreshTimer) window.clearTimeout(refreshTimer);
            gsap.ticker.remove(tick);
            gsap.ticker.lagSmoothing(500, 33);
            lenis.destroy();
            mm.revert();
            ctx.revert();
          };
        })
        .catch(() => undefined);
    }, 50);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      data-keep-theme
      className={`trust-root relative flex min-h-screen flex-col overflow-x-clip bg-[#F9F9F9] text-[#1C1C1C] antialiased ${motionOn ? 'trust-motion' : ''}`}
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
        <TrustBestsellers supportEmail={supportEmail} />
        <TrustProfessions isSignedIn={isSignedIn} workspacePath={workspacePath} />
        <TrustProcess isSignedIn={isSignedIn} workspacePath={workspacePath} supportEmail={supportEmail} />
        <TrustCare isSignedIn={isSignedIn} workspacePath={workspacePath} supportEmail={supportEmail} />
        <TrustFaq supportEmail={supportEmail} />
        <TrustGallery />
        <TrustLookup />
      </main>

      <TrustFooter isSignedIn={isSignedIn} workspacePath={workspacePath} supportEmail={supportEmail} />
    </div>
  );
}
