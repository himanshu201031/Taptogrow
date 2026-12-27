'use client';

import { useEffect, useState } from 'react';

const MIN_VISIBLE_MS = 550;
const MAX_VISIBLE_MS = 2800;
const EXIT_MS = 380;

export function Preloader() {
  const [leaving, setLeaving] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const startedAt = performance.now();
    let exitTimer: number | undefined;
    let removeTimer: number | undefined;
    let finished = false;

    const hide = () => {
      if (finished) return;
      finished = true;
      setLeaving(true);
      removeTimer = window.setTimeout(() => setRemoved(true), EXIT_MS);
    };

    const finish = () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const minVisible = reduce ? 300 : MIN_VISIBLE_MS;
      const wait = Math.max(0, minVisible - (performance.now() - startedAt));
      exitTimer = window.setTimeout(hide, wait);
    };

    const maxTimer = window.setTimeout(hide, MAX_VISIBLE_MS);
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });

    return () => {
      window.clearTimeout(maxTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
      window.removeEventListener('load', finish);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      className={`site-preloader${leaving ? ' is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Taptogrow"
      aria-hidden={leaving || undefined}
    >
      <div className="site-preloader-content">
        <div className="site-preloader-mark">
          <img src="/logo-mark-white.png" alt="" width={72} height={63} />
        </div>
        <div className="site-preloader-name">Taptogrow</div>
        <div className="site-preloader-tag">One tap. Every link.</div>
        <div className="site-preloader-bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}
