import { inArray, lt } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { businessLinkClicks, qrScanEvents } from '../../db/schema.ts';

// Deletes raw scan events and link clicks older than the retention window. Cumulative totals stay in
// qr_codes.scan_count and business_links.click_count, so lifetime numbers are not lost.

export const DEFAULT_ANALYTICS_RETENTION_DAYS = 90;
export const MIN_ANALYTICS_RETENTION_DAYS = 30;
const MAX_RETENTION_DAYS = 3650;
const BATCH_SIZE = 5000;

export function analyticsRetentionDays(raw: string | undefined = process.env.ANALYTICS_RETENTION_DAYS): number {
  const parsed = Number.parseInt(raw ?? '', 10);
  if (!Number.isFinite(parsed)) return DEFAULT_ANALYTICS_RETENTION_DAYS;
  return Math.min(MAX_RETENTION_DAYS, Math.max(MIN_ANALYTICS_RETENTION_DAYS, parsed));
}

async function drainBatches<T extends { id: number }>(
  fetchBatch: () => Promise<T[]>,
  deleteBatch: (ids: number[]) => Promise<unknown[]>
): Promise<number> {
  let total = 0;
  for (;;) {
    const rows = await fetchBatch();
    if (rows.length === 0) break;
    const deleted = await deleteBatch(rows.map((row) => row.id));
    total += deleted.length;
    if (rows.length < BATCH_SIZE) break;
  }
  return total;
}

export interface AnalyticsCleanupResult {
  retentionDays: number;
  cutoff: string;
  scansDeleted: number;
  clicksDeleted: number;
}

export async function cleanupOldAnalytics(
  options: { retentionDays?: number; now?: Date } = {}
): Promise<AnalyticsCleanupResult> {
  const retentionDays = Math.min(
    MAX_RETENTION_DAYS,
    Math.max(MIN_ANALYTICS_RETENTION_DAYS, options.retentionDays ?? analyticsRetentionDays())
  );
  const now = options.now ?? new Date();
  const cutoff = new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000);

  const scansDeleted = await drainBatches(
    () =>
      db
        .select({ id: qrScanEvents.id })
        .from(qrScanEvents)
        .where(lt(qrScanEvents.scannedAt, cutoff))
        .limit(BATCH_SIZE),
    (ids) =>
      db.delete(qrScanEvents).where(inArray(qrScanEvents.id, ids)).returning({ id: qrScanEvents.id })
  );

  const clicksDeleted = await drainBatches(
    () =>
      db
        .select({ id: businessLinkClicks.id })
        .from(businessLinkClicks)
        .where(lt(businessLinkClicks.clickedAt, cutoff))
        .limit(BATCH_SIZE),
    (ids) =>
      db
        .delete(businessLinkClicks)
        .where(inArray(businessLinkClicks.id, ids))
        .returning({ id: businessLinkClicks.id })
  );

  return {
    retentionDays,
    cutoff: cutoff.toISOString(),
    scansDeleted,
    clicksDeleted,
  };
}
