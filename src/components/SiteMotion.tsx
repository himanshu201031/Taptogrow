'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { setLenis } from '../lib/smoothScroll.ts';

type RouteHandler = () => void;

// Workspace screens, admin screens and scan pages keep their own scrolling.
const NO_MOTION_PREFIXES = ['/dashboard', '/admin', '/q'];

function allowsMotion(pathname: string): boolean {
  return !NO_MOTION_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Site-wide GSAP + Lenis setup for public pages.
 * - One Lenis instance, synced to the GSAP ticker and ScrollTrigger.
 * - Smooth in-page anchor links (header offset 96px).
 * - A short translate-only entrance for elements marked with `data-enter`.
 */
export function SiteMotion() {
  const pathname = usePathname() ?? '/';
  const enabled = allowsMotion(pathname);
  const routeHandlerRef = useRef<RouteHandler | null>(null);

  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    let idleId: number | undefined;
    let idleTimer: number | undefined;

    const boot = () => {
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')])
        .then(([{ gsap }, scrollTriggerModule, { default: Lenis }]) => {
          if (cancelled) return;
          const ScrollTrigger = scrollTriggerModule.ScrollTrigger ?? scrollTriggerModule.default;
          gsap.registerPlugin(ScrollTrigger);

          const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, autoRaf: false });
          setLenis(lenis);
          lenis.on('scroll', ScrollTrigger.update);
          const tick = (time: number) => {
            lenis.raf(time * 1000);
          };
          gsap.ticker.add(tick);
          gsap.ticker.lagSmoothing(0);

          const handleAnchorClick = (event: MouseEvent) => {
            // Keyboard activation (detail === 0) keeps the native jump so focus moves.
            if (event.detail === 0 || event.defaultPrevented) return;
            const anchor = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>(
              'a[href^="#"]',
            );
            if (!anchor) return;
            const hash = anchor.getAttribute('href');
            if (!hash || hash === '#') return;
            let target: Element | null = null;
            try {
              target = document.querySelector(hash);
            } catch {
              target = null;
            }
            if (!(target instanceof HTMLElement)) return;
            event.preventDefault();
            lenis.scrollTo(target, { offset: -96, duration: 1.05 });
          };
          document.addEventListener('click', handleAnchorClick);

          let enterCtx: { revert: () => void } | undefined;

          // Translate-only entrance: text stays readable at first paint and nothing shifts layout.
          const playEnter = () => {
            enterCtx?.revert();
            const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-enter]'));
            if (!targets.length) return;
            enterCtx = gsap.context(() => {
              const tl = gsap.timeline({ defaults: { duration: 0.6, ease: 'power3.out' } });
              tl.addLabel('enter', 0);
              targets.forEach((element, index) => {
                tl.from(element, { y: 18, clearProps: 'transform' }, `enter+=${index * 0.08}`);
              });
            });
          };

          routeHandlerRef.current = () => {
            lenis.scrollTo(0, { immediate: true });
            playEnter();
            ScrollTrigger.refresh();
          };

          playEnter();

          cleanup = () => {
            document.removeEventListener('click', handleAnchorClick);
            routeHandlerRef.current = null;
            enterCtx?.revert();
            gsap.ticker.remove(tick);
            gsap.ticker.lagSmoothing(500, 33);
            lenis.destroy();
            setLenis(null);
          };
        })
        .catch(() => undefined);
    };

    // Start after the first paint so the animation library never delays it.
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(boot, { timeout: 1800 });
    } else {
      idleTimer = window.setTimeout(boot, 500);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (idleTimer !== undefined) window.clearTimeout(idleTimer);
      cleanup?.();
    };
  }, [enabled]);

  useEffect(() => {
    routeHandlerRef.current?.();
  }, [pathname]);

  return null;
}
