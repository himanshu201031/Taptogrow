import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { qrCodes } from '../db/schema.ts';
import { getPublicQrByCode, recordScanEvent } from './services/qr-codes.ts';

const UNAVAILABLE_STATUSES = new Set(['disabled', 'archived', 'revoked', 'expired']);

export interface PublicQrDecision {
  publicCode: string;
  statusCode: 200 | 404 | 410;
  // Live means the box is active and linked to a shop, so the scan is counted.
  live: boolean;
}

// Permanent QR box URL: /q/:code always renders the shop's page (or a status page).
export async function resolvePublicQr(code: string): Promise<PublicQrDecision> {
  const resolution = await getPublicQrByCode(code);
  if (!resolution.found) {
    return { publicCode: resolution.publicCode, statusCode: 404, live: false };
  }
  const unavailable = resolution.status !== undefined && UNAVAILABLE_STATUSES.has(resolution.status);
  return {
    publicCode: resolution.publicCode,
    statusCode: unavailable ? 410 : 200,
    live: resolution.status === 'active' && resolution.businessId != null,
  };
}

export async function recordScanForPublicCode(publicCode: string, userAgent?: string): Promise<void> {
  const rows = await db
    .select({ id: qrCodes.id, category: qrCodes.category })
    .from(qrCodes)
    .where(eq(qrCodes.publicCode, publicCode))
    .limit(1);
  if (rows[0]) {
    await recordScanEvent(rows[0].id, rows[0].category, userAgent);
  }
}
