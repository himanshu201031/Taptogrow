import { eq } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { qrCodes } from '../db/schema.ts';
import { getPublicQrByCode, recordScanEvent } from './services/qr-codes.ts';

const UNAVAILABLE_STATUSES = new Set(['disabled', 'archived', 'revoked', 'expired']);

export interface PublicQrDecision {
  publicCode: string;
  statusCode: 200 | 404 | 410;
  // Live means the box is active and has a shop or a direct target URL, so the scan is counted.
  live: boolean;
  qrCodeId?: number;
}

// Permanent QR box URL: /q/:code renders the linked shop's page.
export async function resolvePublicQr(code: string): Promise<PublicQrDecision> {
  const resolution = await getPublicQrByCode(code);
  if (!resolution.found) {
    return { publicCode: resolution.publicCode, statusCode: 404, live: false };
  }
  const unavailable = resolution.status !== undefined && UNAVAILABLE_STATUSES.has(resolution.status);
  return {
    publicCode: resolution.publicCode,
    statusCode: unavailable ? 410 : 200,
    live:
      resolution.status === 'active' &&
      (resolution.businessId != null || resolution.targetUrl != null),
    qrCodeId: resolution.id,
  };
}

export async function recordScanForPublicCode(
  publicCode: string,
  userAgent?: string,
  knownQrCodeId?: number
): Promise<void> {
  let qrCodeId = knownQrCodeId;
  if (qrCodeId == null) {
    const rows = await db
      .select({ id: qrCodes.id })
      .from(qrCodes)
      .where(eq(qrCodes.publicCode, publicCode))
      .limit(1);
    qrCodeId = rows[0]?.id;
  }
  if (qrCodeId != null) {
    await recordScanEvent(qrCodeId, 'box', userAgent);
  }
}
