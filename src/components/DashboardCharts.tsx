import { TrendingUp } from 'lucide-react';
import { type ReactNode } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { prefersReducedMotion } from '../lib/animations.ts';

const PRIMARY_TREND_COLOR = 'var(--chart-line)';
const GRID_STROKE = 'var(--chart-grid)';
const AXIS_TICK_COLOR = 'var(--chart-axis)';

function formatShortDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

interface CustomTooltipPayloadItem<T> {
  value?: number | string;
  name?: string;
  payload?: T;
}

interface TrendPoint {
  date: string;
  label: string;
  scans: number;
}

function TrendTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<CustomTooltipPayloadItem<TrendPoint>>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-white/[0.14] bg-[#121216] px-3 py-2 shadow-xl">
      <div className="font-mono text-[11px] text-white/55">{item.date}</div>
      <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-white tabular-nums">
        <span
          aria-hidden="true"
          className="inline-block size-2 rounded-xs"
          style={{ backgroundColor: PRIMARY_TREND_COLOR }}
        />
        <span>{item.scans} scans</span>
      </div>
    </div>
  );
}

export interface DailyScanTrendChartProps {
  data: Array<{ date: string; scans: number }>;
  loading?: boolean;
  days?: 7 | 14 | 30;
  onDaysChange?: (days: 7 | 14 | 30) => void;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  height?: number;
}

export function DailyScanTrendChart({
  data,
  loading = false,
  days,
  onDaysChange,
  title = 'Daily Scan Trends',
  subtitle,
  headerAction,
  height = 250,
}: DailyScanTrendChartProps) {
  const reduceMotion = prefersReducedMotion();
  const chartData: TrendPoint[] = data.map((point) => ({
    date: point.date,
    label: formatShortDate(point.date),
    scans: point.scans,
  }));

  const totalScans = chartData.reduce((sum, p) => sum + p.scans, 0);
  const peakScans = chartData.reduce((max, p) => Math.max(max, p.scans), 0);

  return (
    <section
      data-animate="panel"
      className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 flex flex-col justify-between"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/[0.12]">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-white">{title}</h2>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/50 tabular-nums">
            <span>{subtitle ?? `${totalScans} scans in window`}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-white/70">Peak {loading ? '—' : peakScans} / day</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {days !== undefined && onDaysChange && (
            <div className="flex items-center gap-1 p-1 bg-white/[0.08] border border-white/[0.12] rounded-xl">
              {([7, 14, 30] as const).map((windowDays) => (
                <button
                  key={windowDays}
                  type="button"
                  onClick={() => onDaysChange(windowDays)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    days === windowDays
                      ? 'bg-white text-[#0B0B0C]'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {windowDays}d
                </button>
              ))}
            </div>
          )}
          {headerAction}
        </div>
      </div>

      <div className="mt-5" style={{ height }}>
        {loading ? (
          <div className="h-full w-full rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-xs text-white/50">
            Loading daily scan trend…
          </div>
        ) : chartData.length === 0 ? (
          <div className="h-full w-full rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-xs text-white/50">
            No scan trend records yet.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
              <CartesianGrid stroke={GRID_STROKE} strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                minTickGap={22}
                tick={{ fill: AXIS_TICK_COLOR, fontSize: 11, fontFamily: 'var(--font-mono)' }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                width={42}
                tick={{ fill: AXIS_TICK_COLOR, fontSize: 11, fontFamily: 'var(--font-mono)' }}
              />
              <Tooltip
                cursor={{ stroke: 'var(--chart-cursor)', strokeWidth: 1, strokeDasharray: '4 4' }}
                content={<TrendTooltip />}
              />
              <Line
                type="monotone"
                dataKey="scans"
                stroke={PRIMARY_TREND_COLOR}
                strokeWidth={2.5}
                dot={{
                  r: 3,
                  fill: 'var(--chart-dot)',
                  stroke: PRIMARY_TREND_COLOR,
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 5.5,
                  fill: PRIMARY_TREND_COLOR,
                  stroke: 'var(--chart-dot)',
                  strokeWidth: 2,
                }}
                isAnimationActive={!reduceMotion}
                animationDuration={650}
                animationEasing="ease-out"
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
