'use client';

import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  QrCode,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CategoryDistributionChart,
  DailyScanTrendChart,
} from '../../components/DashboardCharts.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { useDashboardEntrance } from '../../lib/animations.ts';
import { apiFetch } from '../../lib/api.ts';
import type { AnalyticsSummaryDto } from '../../types/domain.ts';

interface AdminOverviewResponse {
  totalCodes: number;
  activeCount: number;
  unconfiguredCount: number;
  disabledCount: number;
  totalScans: number;
  totalUsers: number;
}

export function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsSummaryDto | null>(null);
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [loading, setLoading] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useDashboardEntrance(containerRef, [loading, Boolean(data)]);

  useEffect(() => {
    setLoading(true);
    apiFetch<AdminOverviewResponse>('/api/admin/overview')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load admin overview.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setLoadingAnalytics(true);
    apiFetch<AnalyticsSummaryDto>(`/api/admin/analytics?days=${days}`)
      .then(setAnalytics)
      .catch((err) =>
        setError((prev) => prev ?? (err instanceof Error ? err.message : 'Unable to load scan charts.')),
      )
      .finally(() => setLoadingAnalytics(false));
  }, [days]);

  const kpiCards = [
    {
      label: 'Total QR Codes',
      value: data?.totalCodes ?? 0,
      accent: 'bg-[#68EF3F]',
      textColor: 'text-[#0B0B0C]',
      labelColor: 'text-black/65',
      iconBg: 'bg-[#0B0B0C] text-[#68EF3F]',
      Icon: QrCode,
    },
    {
      label: 'Active',
      value: data?.activeCount ?? 0,
      accent: 'border border-white/[0.12] bg-white/[0.06]',
      textColor: 'text-[#58B58C]',
      labelColor: 'text-white/55',
      iconBg: 'bg-[#58B58C]/15 text-[#58B58C]',
      Icon: CheckCircle2,
    },
    {
      label: 'Unassigned stock',
      value: data?.unconfiguredCount ?? 0,
      accent: 'border border-white/[0.12] bg-white/[0.06]',
      textColor: 'text-[#FFB37A]',
      labelColor: 'text-white/55',
      iconBg: 'bg-[#FFB37A]/15 text-[#FFB37A]',
      Icon: Clock,
    },
    {
      label: 'Disabled',
      value: data?.disabledCount ?? 0,
      accent: 'border border-white/[0.12] bg-white/[0.06]',
      textColor: 'text-[#FF77B4]',
      labelColor: 'text-white/55',
      iconBg: 'bg-[#FF77B4]/15 text-[#FF77B4]',
      Icon: ShieldAlert,
    },
    {
      label: 'Total Scans',
      value: data?.totalScans ?? 0,
      accent: 'border border-white/[0.12] bg-white/[0.06]',
      textColor: 'text-[#68EF3F]',
      labelColor: 'text-white/55',
      iconBg: 'bg-[#68EF3F]/15 text-[#68EF3F]',
      Icon: Activity,
    },
    {
      label: 'Customers',
      value: data?.totalUsers ?? 0,
      accent: 'border border-white/[0.12] bg-white/[0.06]',
      textColor: 'text-white',
      labelColor: 'text-white/55',
      iconBg: 'bg-white/[0.12] text-white',
      Icon: Users,
    },
  ];

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Overview">
      <div ref={containerRef} className="space-y-6">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        {/* 6 Bento Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.Icon;
            return (
              <div
                key={card.label}
                data-animate="kpi"
                className={`rounded-3xl p-4 ${card.accent}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`text-[11px] font-semibold uppercase tracking-wider ${card.labelColor}`}>
                    {card.label}
                  </div>
                  <span className={`grid size-7 place-items-center rounded-xl ${card.iconBg}`}>
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
                <div className={`text-2xl font-bold mt-2.5 tabular-nums ${card.textColor}`}>
                  {loading ? '—' : card.value}
                </div>
              </div>
            );
          })}
        </div>

        {/* Solid Admin Console Quick Shortcuts */}
        <div data-animate="panel" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Link
            href="/admin/qr-codes"
            className="group rounded-3xl bg-[#68EF3F] hover:bg-[#56DC2E] p-5 text-[#0B0B0C] transition-all hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">QR Boxes</div>
              <div className="text-[11px] text-black/65 mt-0.5">All boxes across shops</div>
            </div>
            <QrCode className="size-5 text-[#0B0B0C] group-hover:scale-110 transition-transform" />
          </Link>

          <Link
            href="/admin/batches"
            className="group rounded-3xl bg-[#0B1712] hover:bg-[#141418] p-5 text-white transition-all hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">Batches &amp; Export</div>
              <div className="text-[11px] text-white/65 mt-0.5">Insert sheets &amp; bundles</div>
            </div>
            <Layers className="size-5 text-[#68EF3F] group-hover:scale-110 transition-transform" />
          </Link>

          <Link
            href="/admin/analytics"
            className="group rounded-3xl bg-[#141418] border border-white/[0.12] hover:border-[#68EF3F]/50 p-5 text-white transition-all hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">Scan Analytics</div>
              <div className="text-[11px] text-white/55 mt-0.5">Platform scan telemetry</div>
            </div>
            <BarChart3 className="size-5 text-[#68EF3F] group-hover:scale-110 transition-transform" />
          </Link>

          <Link
            href="/admin/templates"
            className="group rounded-3xl bg-[#0D0D10] border border-white/[0.12] hover:border-[#68EF3F]/50 p-5 text-white transition-all hover:-translate-y-0.5 flex items-center justify-between"
          >
            <div>
              <div className="text-sm font-semibold">Print Templates</div>
              <div className="text-[11px] text-white/55 mt-0.5">Commercial millimeter specs</div>
            </div>
            <FolderKanban className="size-5 text-[#68EF3F] group-hover:scale-110 transition-transform" />
          </Link>
        </div>

        {/* Platform Recharts Analytics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <DailyScanTrendChart
              title="Platform Daily Scan Trends"
              data={analytics?.dailySeries ?? []}
              loading={loadingAnalytics}
              days={days}
              onDaysChange={setDays}
              headerAction={
                <Link
                  href="/admin/analytics"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline whitespace-nowrap"
                >
                  <span>Full analytics</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              }
            />
          </div>

          <div className="lg:col-span-5">
            <CategoryDistributionChart
              title="Platform Category Distribution"
              data={analytics?.byCategory ?? []}
              loading={loadingAnalytics}
              headerAction={
                <Link href="/admin/qr-codes" className="text-xs font-medium text-[#68EF3F] hover:underline whitespace-nowrap">
                  All QR boxes
                </Link>
              }
            />
          </div>
        </div>

      </div>
    </WorkspaceShell>
  );
}
