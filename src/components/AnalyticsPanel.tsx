'use client';

import { Activity, QrCode, TrendingUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useDashboardEntrance } from '../lib/animations.ts';
import { apiFetch } from '../lib/api.ts';
import type { AnalyticsSummaryDto } from '../types/domain.ts';
import dynamic from 'next/dynamic';
const DailyScanTrendChart = dynamic(
  () => import('./DashboardCharts.tsx').then((m) => m.DailyScanTrendChart),
  { ssr: false, loading: () => <div className="h-[280px] rounded-3xl bg-[#0D0D10] border border-white/[0.12]" aria-hidden="true" /> }
);

const DEVICE_BAR_COLORS: Record<string, string> = {
  mobile: 'bg-[#68EF3F]',
  desktop: 'bg-[#A9B2FF]',
  tablet: 'bg-[#58B58C]',
  other: 'bg-[#FFB37A]',
};

export function AnalyticsPanel(props: { mode: 'admin' | 'customer' }) {
  const { mode } = props;
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [data, setData] = useState<AnalyticsSummaryDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useDashboardEntrance(containerRef, [loading, Boolean(data)]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const endpoint =
      mode === 'admin' ? `/api/admin/analytics?days=${days}` : `/api/analytics?days=${days}`;
    apiFetch<AnalyticsSummaryDto>(endpoint)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load analytics.'))
      .finally(() => setLoading(false));
  }, [mode, days]);

  const totalDeviceScans = Math.max(
    1,
    (data?.byDevice ?? []).reduce((sum, item) => sum + item.scans, 0),
  );

  return (
    <div ref={containerRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            {mode === 'admin' ? 'Platform Scan Analytics' : 'My QR Scan Analytics'}
          </h1>
          <p className="text-xs text-white/55 mt-0.5">
            Privacy-preserving aggregate scan totals and device categories without IP or personal tracking.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white/[0.08] border border-white/[0.12] rounded-xl">
          {([7, 14, 30] as const).map((windowDays) => (
            <button
              key={windowDays}
              type="button"
              onClick={() => setDays(windowDays)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                days === windowDays
                  ? 'bg-white text-[#0B0B0C]'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {windowDays} days
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Bento KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          data-animate="kpi"
          className="rounded-3xl bg-[#68EF3F] text-[#0B0B0C] p-5 flex items-center justify-between"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-black/65">
              Tracked QR Codes
            </div>
            <div className="text-3xl font-bold mt-1.5 tabular-nums">
              {loading ? '—' : data?.totalCodes ?? 0}
            </div>
          </div>
          <span className="grid size-10 place-items-center rounded-2xl bg-[#0B0B0C] text-[#68EF3F]">
            <QrCode className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div
          data-animate="kpi"
          className="rounded-3xl bg-[#2E43FF] text-white p-5 flex items-center justify-between"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
              Scans (Last {days} Days)
            </div>
            <div className="text-3xl font-bold mt-1.5 tabular-nums">
              {loading ? '—' : data?.totalScansInWindow ?? 0}
            </div>
          </div>
          <span className="grid size-10 place-items-center rounded-2xl bg-black/30 text-[#68EF3F]">
            <TrendingUp className="size-5" aria-hidden="true" />
          </span>
        </div>

        <div
          data-animate="kpi"
          className="rounded-3xl border border-white/[0.12] bg-white/[0.06] p-5 flex items-center justify-between"
        >
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
              All-Time Scans
            </div>
            <div className="text-3xl font-bold text-[#58B58C] mt-1.5 tabular-nums">
              {loading ? '—' : data?.totalScansAllTime ?? 0}
            </div>
          </div>
          <span className="grid size-10 place-items-center rounded-2xl bg-[#236B4E] text-white">
            <Activity className="size-5" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Daily Scan Trend Line Chart (Recharts) */}
      <DailyScanTrendChart
        title="Daily Scan Volume"
        data={data?.dailySeries ?? []}
        loading={loading}
        subtitle={`${data?.totalScansInWindow ?? 0} scans across last ${days} days`}
        height={260}
      />

      <section data-animate="panel" className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
          <h2 className="text-sm font-semibold text-white">Device Category (Window)</h2>
          <div className="mt-4 space-y-3.5">
            {(data?.byDevice ?? []).map((dev) => {
              const pct = Math.round((dev.scans / totalDeviceScans) * 100);
              const barColor =
                DEVICE_BAR_COLORS[dev.deviceType.toLowerCase()] ?? 'bg-white/60';
              return (
                <div key={dev.deviceType} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="capitalize text-white/85 font-medium">{dev.deviceType}</span>
                    <span className="font-mono text-white/60 tabular-nums">
                      {dev.scans} ({data?.totalScansInWindow ? pct : 0}%)
                    </span>
                  </div>
                  <div className="h-2 bg-white/[0.08] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${data?.totalScansInWindow ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
    </div>
  );
}
