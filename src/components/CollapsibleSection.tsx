'use client';

import { ChevronDown } from 'lucide-react';
import { useEffect, useId, useState, type ReactNode } from 'react';

const STORAGE_PREFIX = 'folioqr:section-open:';

// A page section that folds away under its heading. The content stays mounted while folded,
// so unsaved edits inside it are kept. The open/closed choice is remembered per section.
export function CollapsibleSection(props: {
  storageKey: string;
  title: string;
  description?: string;
  icon?: ReactNode;
  defaultOpen?: boolean;
  // Opens the section when the page is reached with this #anchor (e.g. "Go to Print Cards")
  anchorId?: string;
  children: ReactNode;
}) {
  const { storageKey, title, description, icon, defaultOpen = true, anchorId, children } = props;
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  useEffect(() => {
    if (anchorId && window.location.hash === `#${anchorId}`) {
      setOpen(true);
      return;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_PREFIX + storageKey);
      if (saved === '1' || saved === '0') setOpen(saved === '1');
    } catch {
      // Storage unavailable: keep the default
    }
  }, [anchorId, storageKey]);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_PREFIX + storageKey, next ? '1' : '0');
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <h2 className="m-0">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={contentId}
          className={`group w-full flex items-center gap-3 px-5 py-3.5 text-left rounded-2xl border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F] ${
            open
              ? 'bg-[#0D0D10] border-white/[0.12] hover:bg-[#141418]'
              : 'bg-[#141418] border-white/[0.16] hover:bg-[#1A1A20]'
          }`}
        >
          {icon && <span className="shrink-0 text-[#68EF3F]">{icon}</span>}
          <span className="flex-1 min-w-0">
            <span className="block text-sm font-semibold text-white">{title}</span>
            {description && (
              <span className="block text-xs font-normal text-white/55 mt-0.5 truncate">{description}</span>
            )}
          </span>
          <span className="shrink-0 text-xs font-medium text-white/55 group-hover:text-white">
            {open ? 'Hide' : 'Show'}
          </span>
          <ChevronDown
            className={`w-4 h-4 shrink-0 text-white/60 transition-transform motion-reduce:transition-none ${
              open ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      </h2>
      <div id={contentId} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
