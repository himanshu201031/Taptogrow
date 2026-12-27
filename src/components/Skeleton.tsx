import type { CSSProperties } from 'react';

// Shared loading placeholders for dashboard and admin pages. Colours use the same utility
// classes as the screens, so the generated light theme maps them automatically.

export function Skeleton({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      style={style}
      className={`animate-pulse rounded-xl bg-white/[0.07] motion-reduce:animate-none ${className}`}
    />
  );
}

/** Full workspace placeholder shown while the session is checked. */
export function RouteSkeleton() {
  return (
    <div role="status" aria-label="Loading workspace" className="min-h-screen flex bg-black text-white">
      <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:w-64 bg-[#070709] border-r border-white/[0.12]">
        <div className="h-16 flex items-center gap-2.5 px-5 border-b border-white/[0.12]">
          <Skeleton className="size-7 rounded-lg" />
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="flex-1 p-3 space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full rounded-xl" />
          ))}
        </div>
        <div className="p-4 border-t border-white/[0.12] space-y-3">
          <Skeleton className="h-9 w-full rounded-xl" />
          <Skeleton className="h-8 w-full rounded-xl" />
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        <header className="h-16 bg-black/90 border-b border-white/[0.12] px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="size-8 rounded-lg lg:hidden" />
            <Skeleton className="h-4 w-36 sm:w-48" />
          </div>
          <Skeleton className="size-8 rounded-lg" />
        </header>
        <main className="flex-1 p-4 sm:p-8 w-full">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-2">
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-3.5 w-64 max-w-[75vw]" />
              </div>
              <Skeleton className="h-10 w-28 rounded-xl" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-64 w-full rounded-3xl" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Skeleton className="h-40 rounded-3xl" />
              <Skeleton className="h-40 rounded-3xl" />
            </div>
          </div>
        </main>
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Page body placeholder: heading, optional stat cards and content panels. */
export function PageSkeleton({
  cards = 0,
  rows = 2,
  className = '',
}: {
  cards?: number;
  rows?: number;
  className?: string;
}) {
  return (
    <div role="status" aria-label="Loading page" className={`space-y-6 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <Skeleton className="h-7 w-52 max-w-[70vw]" />
          <Skeleton className="h-3.5 w-72 max-w-[80vw]" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      {cards > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: cards }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-3xl border border-white/[0.12] bg-[#0D0D10] p-6 space-y-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-4/5" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Rows placeholder for tables and lists. */
export function TableSkeleton({
  rows = 6,
  columns = 5,
  className = '',
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  return (
    <div role="status" aria-label="Loading list" className={`p-5 sm:p-6 space-y-4 ${className}`}>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4">
          {Array.from({ length: columns }).map((__, c) => (
            <Skeleton
              key={c}
              className={`h-4 ${c === 0 ? 'w-24 sm:w-32' : c === columns - 1 ? 'w-12 sm:w-16' : 'flex-1'}`}
            />
          ))}
        </div>
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Small placeholder for a card or panel that loads its own data. */
export function PanelSkeleton({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading panel" className={`space-y-3 ${className}`}>
      <Skeleton className="h-4 w-40" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={`h-3.5 ${i % 2 === 0 ? 'w-full' : 'w-3/4'}`} />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Chart-shaped placeholder. */
export function ChartSkeleton({ height = 280 }: { height?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading chart"
      className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] p-5 flex items-end gap-2 sm:gap-3"
      style={{ height }}
    >
      {[38, 62, 48, 80, 56, 70, 44, 66].map((h, i) => (
        <Skeleton key={i} className="flex-1 rounded-t-lg" style={{ height: `${h}%` }} />
      ))}
      <span className="sr-only">Loading…</span>
    </div>
  );
}
