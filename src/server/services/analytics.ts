import { and, desc, eq, gte, inArray } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { qrCodes, qrScanEvents } from '../../db/schema.ts';
import { DomainError } from './qr-codes.ts';

export interface DailyScanPoint {
  date: string;
  scans: number;
}

export interface DeviceBreakdownItem {
  deviceType: string;
  scans: number;
}

export interface AnalyticsSummary {
  days: number;
  totalCodes: number;
  totalScansAllTime: number;
  totalScansInWindow: number;
  dailySeries: DailyScanPoint[];
  byDevice: DeviceBreakdownItem[];
}

function formatDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export async function getAnalyticsSummary(params: {
  scope: 'admin' | 'customer';
  uid?: string;
  days?: number;
}): Promise<AnalyticsSummary> {
  const days = Math.min(90, Math.max(7, params.days ?? 14));

  try {
    const ownedOrAllCodes =
      params.scope === 'customer' && params.uid
        ? await db.select().from(qrCodes).where(eq(qrCodes.ownerUid, params.uid))
        : await db.select().from(qrCodes);

    const startDate = new Date();
    startDate.setUTCHours(0, 0, 0, 0);
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));

    const codeIds = ownedOrAllCodes.map((c) => c.id);
    let events: Array<typeof qrScanEvents.$inferSelect> = [];

    if (codeIds.length > 0) {
      events =
        params.scope === 'customer'
          ? await db
              .select()
              .from(qrScanEvents)
              .where(
                and(
                  inArray(qrScanEvents.qrCodeId, codeIds),
                  gte(qrScanEvents.scannedAt, startDate)
                )
              )
              .orderBy(desc(qrScanEvents.scannedAt))
          : await db
              .select()
              .from(qrScanEvents)
              .where(gte(qrScanEvents.scannedAt, startDate))
              .orderBy(desc(qrScanEvents.scannedAt));
    }

    const dailyMap = new Map<string, number>();
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setUTCDate(startDate.getUTCDate() + i);
      dailyMap.set(formatDayKey(d), 0);
    }

    const deviceMap = new Map<string, number>([
      ['mobile', 0],
      ['desktop', 0],
      ['tablet', 0],
      ['other', 0],
    ]);

    for (const ev of events) {
      const dayKey = formatDayKey(ev.scannedAt);
      if (dailyMap.has(dayKey)) {
        dailyMap.set(dayKey, (dailyMap.get(dayKey) ?? 0) + 1);
      }
      deviceMap.set(ev.deviceType, (deviceMap.get(ev.deviceType) ?? 0) + 1);
    }

    let totalScansAllTime = 0;
    for (const c of ownedOrAllCodes) {
      totalScansAllTime += c.scanCount;
    }

    return {
      days,
      totalCodes: ownedOrAllCodes.length,
      totalScansAllTime,
      totalScansInWindow: events.length,
      dailySeries: Array.from(dailyMap.entries()).map(([date, scans]) => ({ date, scans })),
      byDevice: Array.from(deviceMap.entries()).map(([deviceType, scans]) => ({
        deviceType,
        scans,
      })),
    };
  } catch (error) {
    console.error('Database query failed in getAnalyticsSummary:', error);
    throw new DomainError('Failed to load scan analytics.', 500);
  }
}
