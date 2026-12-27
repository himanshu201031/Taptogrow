'use client';

import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  QrCode,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
const DailyScanTrendChart = dynamic(
  () => import('../../components/DashboardCharts.tsx').then((m) => m.DailyScanTrendChart),
  { ssr: false, loading: () => <div className="h-[330px] rounded-3xl bg-[#0D0D10] border border-white/[0.12]" aria-hidden="true" /> }
);
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { useDashboardEntrance } from '../../lib/animations.ts';
import { apiFetch } from '../../lib/api.ts';
import type { AnalyticsSummaryDto } from '../../types/domain.ts';

interface CustomerOverviewResponse {
  totalCodes: number;
  activeCount: number;
  unconfiguredCount: number;
  disabledCount: number;
  totalScans: number;
}

export function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerOverviewResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummaryDto | null>(null);
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [loading, setLoading] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  useDashboardEntrance(dashboardRef, [loading, Boolean(data)]);

  const loadOverview = useCallback(() => {
    setLoading(true);
    setError(null);
    apiFetch<CustomerOverviewResponse>('/api/overview')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load overview.'))
      .finally(() => setLoading(false));
  }, []);

  const loadAnalytics = useCallback(() => {
    setLoadingAnalytics(true);
    apiFetch<AnalyticsSummaryDto>(`/api/analytics?days=${days}`)
      .then(setAnalytics)
      .catch((err) =>
        setError((prev) => prev ?? (err instanceof Error ? err.message : 'Unable to load scan charts.')),
      )
      .finally(() => setLoadingAnalytics(false));
  }, [days]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const totalCodes = data?.totalCodes ?? 0;
  const activePct = totalCodes > 0 ? Math.round(((data?.activeCount ?? 0) / totalCodes) * 100) : 0;

  return (
    <WorkspaceShell
      mode="customer"
      breadcrumb="Dashboard / Overview"
    >
      <div ref={dashboardRef} className="space-y-6">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        {/* Bento KPI Strip (Featured Neon Green + Dark Glass + Cobalt) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            data-animate="kpi"
            className="rounded-3xl bg-[#68EF3F] text-[#0B0B0C] p-5 flex flex-col justify-between min-h-[126px]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-black/65">
                My QR Codes
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0B0B0C] px-2.5 py-0.5 text-[11px] font-mono font-semibold text-white">
                <QrCode className="size-3 text-[#68EF3F]" aria-hidden="true" />
                <span>Boxes</span>
              </span>
            </div>
            <div className="text-4xl font-light tracking-tight mt-3 tabular-nums">
              {loading ? (
                <span className="inline-block h-9 w-16 align-middle rounded-lg bg-current opacity-20 animate-pulse motion-reduce:animate-none" />
              ) : (
                data?.totalCodes ?? 0
              )}
            </div>
          </div>

          <div
            data-animate="kpi"
            className="rounded-3xl border border-white/[0.12] bg-white/[0.06] p-5 flex flex-col justify-between min-h-[126px]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                Active
              </div>
              <span className="grid size-8 place-items-center rounded-xl bg-[#58B58C]/15 text-[#58B58C]">
                <CheckCircle2 className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2 mt-3">
              <div className="text-4xl font-light tracking-tight text-white tabular-nums">
                {loading ? (
                  <span className="inline-block h-9 w-16 align-middle rounded-lg bg-current opacity-20 animate-pulse motion-reduce:animate-none" />
                ) : (
                  data?.activeCount ?? 0
                )}
              </div>
              {!loading && <span className="font-mono text-xs text-[#58B58C] tabular-nums">{activePct}% live</span>}
            </div>
          </div>

          <div
            data-animate="kpi"
            className="rounded-3xl border border-white/[0.12] bg-white/[0.06] p-5 flex flex-col justify-between min-h-[126px]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                Not linked
              </div>
              <span className="grid size-8 place-items-center rounded-xl bg-[#FFB37A]/15 text-[#FFB37A]">
                <Clock className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2 mt-3">
              <div className="text-4xl font-light tracking-tight text-white tabular-nums">
                {loading ? (
                  <span className="inline-block h-9 w-16 align-middle rounded-lg bg-current opacity-20 animate-pulse motion-reduce:animate-none" />
                ) : (
                  data?.unconfiguredCount ?? 0
                )}
              </div>
            </div>
          </div>

          <div
            data-animate="kpi"
            className="rounded-3xl bg-[#0B1712] text-white p-5 flex flex-col justify-between min-h-[126px]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/75">
                Total Scans
              </div>
              <span className="grid size-8 place-items-center rounded-xl bg-[#68EF3F]/15 text-[#68EF3F]">
                <Activity className="size-4" aria-hidden="true" />
              </span>
            </div>
            <div className="text-4xl font-light tracking-tight mt-3 tabular-nums">
              {loading ? (
                <span className="inline-block h-9 w-16 align-middle rounded-lg bg-current opacity-20 animate-pulse motion-reduce:animate-none" />
              ) : (
                data?.totalScans ?? 0
              )}
            </div>
          </div>
        </div>

        {/* Bento Quick Actions */}
        <div data-animate="panel" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/dashboard/business"
              className="group rounded-3xl bg-[#68EF3F] hover:bg-[#56DC2E] p-5 text-[#0B0B0C] transition-all hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <Building2 className="size-5 text-[#0B0B0C]" aria-hidden="true" />
                <ArrowRight className="size-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-4">
                <div className="text-sm font-semibold">Shop Page</div>
                <div className="text-[11px] text-black/65 mt-0.5">Details, logo &amp; links</div>
              </div>
            </Link>

            <Link
              href="/dashboard/analytics"
              className="group rounded-3xl bg-[#0B1712] hover:bg-[#141418] p-5 text-white transition-all hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <BarChart3 className="size-5 text-[#68EF3F]" aria-hidden="true" />
                <ArrowRight className="size-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-4">
                <div className="text-sm font-semibold">Scan Analytics</div>
                <div className="text-[11px] text-white/65 mt-0.5">Daily volume &amp; devices</div>
              </div>
            </Link>

            <Link
              href="/dashboard/qr-codes"
              className="group rounded-3xl bg-[#0D0D10] border border-white/[0.12] hover:border-[#68EF3F]/50 p-5 text-white transition-all hover:-translate-y-0.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <QrCode className="size-5 text-[#68EF3F]" aria-hidden="true" />
                <ArrowRight className="size-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
              </div>
              <div className="mt-4">
                <div className="text-sm font-semibold">My QR Stands</div>
                <div className="text-[11px] text-white/55 mt-0.5">Design &amp; links per stand</div>
              </div>
            </Link>
        </div>

        {/* Responsive Recharts Analytics Row */}
        <DailyScanTrendChart
          data={analytics?.dailySeries ?? []}
          loading={loadingAnalytics}
          days={days}
          onDaysChange={setDays}
          headerAction={
            <Link
              href="/dashboard/analytics"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline whitespace-nowrap"
            >
              <span>Full analytics</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          }
        />
      </div>

    </WorkspaceShell>
  );
}
