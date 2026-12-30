'use client';

import { useEffect, useRef, useState } from 'react';

const MIN_VISIBLE_MS = 900;
const MAX_VISIBLE_MS = 2400;
const EXIT_MS = 450;

export function Preloader() {
  // The progress bar is written straight to the DOM so the animation does not re-render React every frame.
  const barRef = useRef<HTMLSpanElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    // Reset the ready flag while this preloader runs, so the hero waits for it again
    // when the visitor comes back to the home page.
    delete root.dataset.siteLoaded;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const startedAt = performance.now();
    const minVisible = reduce ? 250 : MIN_VISIBLE_MS;

    let loaded = document.readyState === 'complete';
    let current = 0;
    let finished = false;
    let raf = 0;
    let holdTimer: number | undefined;
    let removeTimer: number | undefined;

    const onLoad = () => {
      loaded = true;
    };

    const paint = (value: number) => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${value / 100})`;
      trackRef.current?.setAttribute('aria-valuenow', String(value));
    };

    const hide = () => {
      if (finished) return;
      finished = true;
      paint(100);
      root.dataset.siteLoaded = 'true';
      window.dispatchEvent(new Event('site:loaded'));
      setLeaving(true);
      removeTimer = window.setTimeout(() => setRemoved(true), reduce ? 200 : EXIT_MS);
    };

    const tick = (now: number) => {
      if (finished) return;
      const elapsed = now - startedAt;
      const ready = loaded && elapsed >= minVisible;
      const target = ready ? 100 : loaded ? 86 : 80;
      const rate = ready ? 0.12 : 0.05;
      current += (target - current) * rate;

      if (ready && current >= 99.4) {
        paint(100);
        holdTimer = window.setTimeout(hide, 140);
        return;
      }

      paint(Math.floor(current));
      raf = requestAnimationFrame(tick);
    };

    if (!loaded) window.addEventListener('load', onLoad, { once: true });
    raf = requestAnimationFrame(tick);

    const maxTimer = window.setTimeout(hide, MAX_VISIBLE_MS);

    return () => {
      window.removeEventListener('load', onLoad);
      window.clearTimeout(maxTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(holdTimer);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      className={`site-preloader${leaving ? ' is-leaving' : ''}`}
      aria-hidden={leaving || undefined}
    >
      <div className="site-preloader-inner">
        <svg
          className="site-preloader-symbol"
          viewBox="0 0 96 96"
          aria-hidden="true"
          focusable="false"
        >
          <path className="sp-arc sp-arc-1" d="M35.7 51.7 A16 16 0 0 1 60.3 51.7" />
          <path className="sp-arc sp-arc-2" d="M27.3 44.6 A27 27 0 0 1 68.7 44.6" />
          <path className="sp-arc sp-arc-3" d="M18.9 37.6 A38 38 0 0 1 77.1 37.6" />
          <circle className="sp-pulse" cx="48" cy="62" r="6" />
          <rect className="sp-tap" x="42" y="78" width="12" height="6" rx="3" />
          <circle className="sp-dot" cx="48" cy="62" r="4" />
        </svg>
        <div className="site-preloader-name">
          Taptogrow<span className="site-preloader-dot">.</span>
        </div>
        <div className="site-preloader-tag">Connecting businesses, one tap at a time.</div>
        <div
          ref={trackRef}
          className="site-preloader-bar"
          role="progressbar"
          aria-label="Loading Taptogrow"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={leaving ? 100 : 0}
        >
          <span ref={barRef} />
        </div>
      </div>
    </div>
  );
}
