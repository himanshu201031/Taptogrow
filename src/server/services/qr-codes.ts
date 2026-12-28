import { and, asc, count, desc, eq, ilike, inArray, isNotNull, or, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { businesses, businessLinks, qrBatches, qrCodes, qrScanEvents, users } from '../../db/schema.ts';
import { validateDestinationUrl, type QrStatus } from '../../lib/validation/qr.ts';
import { generateBatchCode, generatePublicCode } from '../security/crypto.ts';
import { recordAuditLog } from './audit.ts';
import { getDefaultTemplate, getTemplateById } from './templates.ts';
import type { UserProfile } from './users.ts';

export class DomainError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
  }
}

export type QrCodeRow = typeof qrCodes.$inferSelect;
export type QrBatchRow = typeof qrBatches.$inferSelect;

export interface PublicQrResolution {
  found: boolean;
  publicCode: string;
  id?: number;
  status?: QrStatus;
  businessName?: string | null;
  businessId?: number | null;
  targetUrl?: string | null;
}

async function generateUniquePublicCode(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0] | typeof db
): Promise<string> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const candidate = generatePublicCode(8);
    const existing = await tx
      .select({ id: qrCodes.id })
      .from(qrCodes)
      .where(eq(qrCodes.publicCode, candidate))
      .limit(1);
    if (existing.length === 0) {
      return candidate;
    }
  }
  throw new DomainError('Unable to allocate unique QR public code. Please retry.', 500);
}

// Every QR box is a permanent, system-assigned URL that opens its shop's page.
// What a scan shows is decided by the shop, not the box.
type BusinessRow = typeof businesses.$inferSelect;

// Boxes are created by admins: for a shop, or as unassigned stock to link to a shop later.
async function resolveBoxBusiness(
  actor: UserProfile,
  businessId?: number | null
): Promise<BusinessRow | null> {
  if (actor.role !== 'admin') {
    throw new DomainError('QR boxes are created by the Taptogrow admin.', 403);
  }
  if (businessId == null) return null;
  const [biz] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
  if (!biz) {
    throw new DomainError('Selected shop is unavailable.', 404);
  }
  return biz;
}

async function resolveBoxTemplateId(actor: UserProfile, templateId?: number | null): Promise<number | null> {
  if (templateId == null) {
    return (await getDefaultTemplate())?.id ?? null;
  }
  const tpl = await getTemplateById(templateId);
  if (!tpl || (actor.role !== 'admin' && !tpl.isPublished)) {
    throw new DomainError('Selected print template is unavailable.', 400);
  }
  return tpl.id;
}

function boxValues(actor: UserProfile, biz: BusinessRow | null, label?: string | null) {
  const live = Boolean(biz);
  return {
    ownerUid: biz?.ownerUid ?? null,
    businessId: biz?.id ?? null,
    createdByUid: actor.uid,
    status: (live ? 'active' : 'unconfigured') as QrStatus,
    destinationLabel: label?.trim() || null,
    businessName: biz?.name ?? null,
    configuredByUid: live ? actor.uid : null,
    configuredAt: live ? new Date() : null,
  };
}

export async function createSingleQrCode(params: {
  actor: UserProfile;
  businessId?: number | null;
  label?: string | null;
  templateId?: number | null;
}): Promise<{ qrCode: QrCodeRow }> {
  const { actor } = params;
  const biz = await resolveBoxBusiness(actor, params.businessId);
  const templateId = await resolveBoxTemplateId(actor, params.templateId);

  try {
    const created = await db.transaction(async (tx) => {
      const publicCode = await generateUniquePublicCode(tx);
      const [row] = await tx
        .insert(qrCodes)
        .values({ publicCode, templateId, ...boxValues(actor, biz, params.label) })
        .returning();
      return row;
    });

    await recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'qr.create',
      targetType: 'qr_code',
      targetId: created.publicCode,
      metadata: { status: created.status, businessId: created.businessId },
    });

    return { qrCode: created };
  } catch (error) {
    if (error instanceof DomainError) throw error;
    console.error('Database error in createSingleQrCode:', error);
    throw new DomainError('Failed to create QR code.', 500);
  }
}

// A batch is a set of boxes printed together, for one shop or as unassigned stock.
// A dynamic code is a permanent /q/<publicCode> link that opens a target URL directly.
// The printed link never changes; the admin can edit the target later.
export async function createDynamicCode(params: {
  actor: UserProfile;
  targetUrl: string;
  label?: string | null;
}): Promise<{ qrCode: QrCodeRow }> {
  const { actor } = params;
  if (actor.role !== 'admin') {
    throw new DomainError('Only the Taptogrow admin can create dynamic QR codes.', 403);
  }
  const check = validateDestinationUrl(params.targetUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new DomainError(check.error ?? 'Enter a valid HTTPS URL.', 400);
  }
  const targetUrl = check.normalizedUrl;
  const label = params.label?.trim() || new URL(targetUrl).hostname;

  try {
    const created = await db.transaction(async (tx) => {
      const publicCode = await generateUniquePublicCode(tx);
      const [row] = await tx
        .insert(qrCodes)
        .values({
          publicCode,
          ownerUid: null,
          businessId: null,
          createdByUid: actor.uid,
          status: 'active',
          destinationLabel: label,
          businessName: null,
          targetUrl,
          configuredByUid: actor.uid,
          configuredAt: new Date(),
        })
        .returning();
      return row;
    });

    await recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'dynamic_code.create',
      targetType: 'qr_code',
      targetId: created.publicCode,
      metadata: { targetUrl },
    });

    return { qrCode: created };
  } catch (error) {
    if (error instanceof DomainError) throw error;
    console.error('Database error in createDynamicCode:', error);
    throw new DomainError('Failed to create dynamic QR code.', 500);
  }
}

export async function listDynamicCodesForAdmin(): Promise<QrCodeRow[]> {
  try {
    return await db
      .select()
      .from(qrCodes)
      .where(isNotNull(qrCodes.targetUrl))
      .orderBy(desc(qrCodes.createdAt))
      .limit(200);
  } catch (error) {
    console.error('Database query failed in listDynamicCodesForAdmin:', error);
    throw new DomainError('Failed to load dynamic QR codes.', 500);
  }
}

export async function updateDynamicCodeTarget(params: {
  actor: UserProfile;
  id: number;
  targetUrl: string;
}): Promise<QrCodeRow> {
  if (params.actor.role !== 'admin') {
    throw new DomainError('Only the Taptogrow admin can edit dynamic QR codes.', 403);
  }
  const check = validateDestinationUrl(params.targetUrl);
  if (!check.valid || !check.normalizedUrl) {
    throw new DomainError(check.error ?? 'Enter a valid HTTPS URL.', 400);
  }
  const [existing] = await db.select().from(qrCodes).where(eq(qrCodes.id, params.id)).limit(1);
  if (!existing || existing.targetUrl == null) {
    throw new DomainError('Dynamic QR code not found.', 404);
  }
  const [updated] = await db
    .update(qrCodes)
    .set({ targetUrl: check.normalizedUrl, updatedAt: new Date() })
    .where(eq(qrCodes.id, existing.id))
    .returning();

  await recordAuditLog({
    actorUid: params.actor.uid,
    actorEmail: params.actor.email,
    action: 'dynamic_code.update_target',
    targetType: 'qr_code',
    targetId: existing.publicCode,
    metadata: { previousTargetUrl: existing.targetUrl, targetUrl: check.normalizedUrl },
  });

  return updated;
}

export async function createQrBatch(params: {
  actor: UserProfile;
  name: string;
  quantity: number;
  orderReference?: string | null;
  businessId?: number | null;
  templateId?: number | null;
}): Promise<{ batch: QrBatchRow; items: Array<{ qrCode: QrCodeRow }> }> {
  const { actor } = params;
  const biz = await resolveBoxBusiness(actor, params.businessId);
  const templateId = await resolveBoxTemplateId(actor, params.templateId);

  try {
    const result = await db.transaction(async (tx) => {
      const [batch] = await tx
        .insert(qrBatches)
        .values({
          batchCode: generateBatchCode(),
          name: params.name,
          orderReference: params.orderReference ?? null,
          quantityRequested: params.quantity,
          quantityCreated: params.quantity,
          createdByUid: actor.uid,
        })
        .returning();

      const items: Array<{ qrCode: QrCodeRow }> = [];
      for (let i = 0; i < params.quantity; i++) {
        const publicCode = await generateUniquePublicCode(tx);
        const [qrRow] = await tx
          .insert(qrCodes)
          .values({ publicCode, batchId: batch.id, templateId, ...boxValues(actor, biz) })
          .returning();
        items.push({ qrCode: qrRow });
      }
      return { batch, items };
    });

    await recordAuditLog({
      actorUid: actor.uid,
      actorEmail: actor.email,
      action: 'qr_batch.create',
      targetType: 'qr_batch',
      targetId: result.batch.batchCode,
      metadata: {
        quantityCreated: result.items.length,
        orderReference: params.orderReference ?? null,
        templateId,
        businessId: biz?.id ?? null,
      },
    });

    return result;
  } catch (error) {
    if (error instanceof DomainError) throw error;
    console.error('Database error in createQrBatch:', error);
    throw new DomainError('Failed to generate QR batch.', 500);
  }
}

export async function listQrCodes(params: {
  requester: UserProfile;
  status?: QrStatus | 'inactive';
  batchId?: number;
  search?: string;
}) {
  try {
    const conditions = [];

    if (params.requester.role !== 'admin') {
      conditions.push(eq(qrCodes.ownerUid, params.requester.uid));
    }
    if (params.status === 'inactive') {
      conditions.push(inArray(qrCodes.status, ['unconfigured', 'disabled']));
    } else if (params.status) {
      conditions.push(eq(qrCodes.status, params.status));
    }
    if (params.batchId) {
      conditions.push(eq(qrCodes.batchId, params.batchId));
    }
    if (params.search && params.search.trim().length > 0) {
      const q = `%${params.search.trim()}%`;
      conditions.push(
        or(
          ilike(qrCodes.publicCode, q),
          ilike(qrCodes.businessName, q),
          ilike(qrCodes.destinationLabel, q)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    return await db
      .select()
      .from(qrCodes)
      .where(whereClause)
      .orderBy(desc(qrCodes.createdAt))
      .limit(200);
  } catch (error) {
    console.error('Database query failed in listQrCodes:', error);
    throw new DomainError('Failed to load QR codes.', 500);
  }
}

export async function getQrByIdForUser(idOrCode: string | number, requester: UserProfile) {
  try {
    const rows =
      typeof idOrCode === 'number'
        ? await db.select().from(qrCodes).where(eq(qrCodes.id, idOrCode)).limit(1)
        : await db
            .select()
            .from(qrCodes)
            .where(eq(qrCodes.publicCode, idOrCode.trim().toUpperCase()))
            .limit(1);

    const qr = rows[0];
    if (!qr) {
      throw new DomainError('QR code not found.', 404);
    }

    if (requester.role !== 'admin' && qr.ownerUid !== requester.uid) {
      throw new DomainError('You do not have permission to view this QR code.', 403);
    }

    const template = qr.templateId ? await getTemplateById(qr.templateId) : null;
    return {
      qrCode: qr,
      template,
    };
  } catch (error) {
    if (error instanceof DomainError) throw error;
    console.error('Database query failed in getQrByIdForUser:', error);
    throw new DomainError('Failed to fetch QR details.', 500);
  }
}

export async function getPublicQrByCode(publicCode: string): Promise<PublicQrResolution> {
  try {
    const normalized = publicCode.trim().toUpperCase();
    const rows = await db
      .select()
      .from(qrCodes)
      .where(eq(qrCodes.publicCode, normalized))
      .limit(1);

    const qr = rows[0];
    if (!qr) {
      return { found: false, publicCode: normalized };
    }

    return {
      found: true,
      publicCode: qr.publicCode,
      id: qr.id,
      status: qr.status as QrStatus,
      businessName: qr.businessName,
      businessId: qr.businessId,
      targetUrl: qr.targetUrl,
    };
  } catch (error) {
    console.error('Database query failed in getPublicQrByCode:', error);
    throw new DomainError('Unable to resolve QR code.', 500);
  }
}

export async function adminUpdateStatus(params: {
  id: number;
  admin: UserProfile;
  status: 'active' | 'disabled' | 'archived' | 'revoked' | 'expired';
  reason?: string;
}): Promise<QrCodeRow> {
  if (params.admin.role !== 'admin') {
    throw new DomainError('Only the Super Admin can change QR code status.', 403);
  }

  const rows = await db.select().from(qrCodes).where(eq(qrCodes.id, params.id)).limit(1);
  const existing = rows[0];
  if (!existing) {
    throw new DomainError('QR code not found.', 404);
  }

  if (params.status === 'active' && !existing.businessId) {
    throw new DomainError('Assign this QR box to a shop before activating it.', 400);
  }

  const updated = await db
    .update(qrCodes)
    .set({ status: params.status, updatedAt: new Date() })
    .where(eq(qrCodes.id, existing.id))
    .returning();

  await recordAuditLog({
    actorUid: params.admin.uid,
    actorEmail: params.admin.email,
    action: 'qr.status_change',
    targetType: 'qr_code',
    targetId: existing.publicCode,
    metadata: {
      previousStatus: existing.status,
      newStatus: params.status,
      reason: params.reason ?? null,
    },
  });

  return updated[0];
}

// Move a box between shops, or back to unassigned stock. The printed URL never changes.
export async function adminAssignBusiness(params: {
  id: number;
  admin: UserProfile;
  businessId: number | null;
}): Promise<QrCodeRow> {
  if (params.admin.role !== 'admin') {
    throw new DomainError('Only the Super Admin can assign QR boxes to shops.', 403);
  }

  const [existing] = await db.select().from(qrCodes).where(eq(qrCodes.id, params.id)).limit(1);
  if (!existing) {
    throw new DomainError('QR code not found.', 404);
  }

  let biz: BusinessRow | null = null;
  if (params.businessId !== null) {
    const [found] = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, params.businessId))
      .limit(1);
    if (!found) {
      throw new DomainError('Shop not found.', 404);
    }
    biz = found;
  }

  if (existing.businessId !== (biz?.id ?? null)) {
    await db.delete(businessLinks).where(eq(businessLinks.qrCodeId, existing.id));
  }

  const wasLive = existing.status === 'active' || existing.status === 'unconfigured';
  const [updated] = await db
    .update(qrCodes)
    .set({
      businessId: biz?.id ?? null,
      ownerUid: biz?.ownerUid ?? null,
      businessName: biz?.name ?? null,
      status: wasLive ? (biz ? 'active' : 'unconfigured') : existing.status,
      configuredByUid: biz ? params.admin.uid : null,
      configuredAt: biz ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(eq(qrCodes.id, existing.id))
    .returning();

  await recordAuditLog({
    actorUid: params.admin.uid,
    actorEmail: params.admin.email,
    action: 'qr.assign_business',
    targetType: 'qr_code',
    targetId: existing.publicCode,
    metadata: { previousBusinessId: existing.businessId, newBusinessId: biz?.id ?? null },
  });

  return updated;
}

export async function updateQrTemplateSelection(params: {
  id: number;
  requester: UserProfile;
  templateId: number;
}): Promise<QrCodeRow> {
  const rows = await db.select().from(qrCodes).where(eq(qrCodes.id, params.id)).limit(1);
  const existing = rows[0];
  if (!existing) {
    throw new DomainError('QR code not found.', 404);
  }
  if (params.requester.role !== 'admin' && existing.ownerUid !== params.requester.uid) {
    throw new DomainError('Permission denied.', 403);
  }

  const tpl = await getTemplateById(params.templateId);
  if (!tpl || (params.requester.role !== 'admin' && !tpl.isPublished)) {
    throw new DomainError('Unpublished or missing print template.', 400);
  }

  const updated = await db
    .update(qrCodes)
    .set({ templateId: tpl.id, updatedAt: new Date() })
    .where(eq(qrCodes.id, existing.id))
    .returning();

  return updated[0];
}

export function detectDeviceType(userAgent?: string | null): 'mobile' | 'tablet' | 'desktop' | 'other' {
  if (!userAgent) return 'other';
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet/.test(ua)) return 'tablet';
  if (/mobi|android|iphone/.test(ua)) return 'mobile';
  if (/mozilla|chrome|safari|firefox|edge/.test(ua)) return 'desktop';
  return 'other';
}

export async function recordScanEvent(
  qrCodeId: number,
  category: string,
  userAgent?: string | null
): Promise<void> {
  try {
    await Promise.all([
      db
        .update(qrCodes)
        .set({ scanCount: sql`${qrCodes.scanCount} + 1` })
        .where(eq(qrCodes.id, qrCodeId)),
      db.insert(qrScanEvents).values({
        qrCodeId,
        category,
        deviceType: detectDeviceType(userAgent),
      }),
    ]);
  } catch (error) {
    console.error('Non-blocking scan event recording failed:', error);
  }
}

export async function listBatchesForAdmin() {
  try {
    return await db.select().from(qrBatches).orderBy(desc(qrBatches.createdAt)).limit(100);
  } catch (error) {
    console.error('Database query failed in listBatchesForAdmin:', error);
    throw new DomainError('Failed to load batches.', 500);
  }
}

export async function getAdminOverviewStats() {
  try {
    const [summaryRows, totalUsersRows, recentCodes] = await Promise.all([
      db
        .select({
          totalCodes: count(),
          activeCount: sql<number>`count(*) filter (where ${qrCodes.status} = 'active')`.mapWith(Number),
          unconfiguredCount: sql<number>`count(*) filter (where ${qrCodes.status} = 'unconfigured')`.mapWith(Number),
          disabledCount: sql<number>`count(*) filter (where ${qrCodes.status} = 'disabled')`.mapWith(Number),
          totalScans: sql<number>`coalesce(sum(${qrCodes.scanCount}), 0)`.mapWith(Number),
        })
        .from(qrCodes),
      db.select({ value: count() }).from(users),
      db.select().from(qrCodes).orderBy(desc(qrCodes.createdAt)).limit(8),
    ]);
    const summary = summaryRows[0];

    return {
      totalCodes: summary?.totalCodes ?? 0,
      activeCount: summary?.activeCount ?? 0,
      unconfiguredCount: summary?.unconfiguredCount ?? 0,
      disabledCount: summary?.disabledCount ?? 0,
      totalScans: summary?.totalScans ?? 0,
      totalUsers: totalUsersRows[0]?.value ?? 0,
      recentCodes,
    };
  } catch (error) {
    console.error('Database query failed in getAdminOverviewStats:', error);
    throw new DomainError('Failed to load admin overview.', 500);
  }
}

export async function getCustomerOverviewStats(uid: string) {
  try {
    const where = eq(qrCodes.ownerUid, uid);
    const [summaryRows, recentCodes] = await Promise.all([
      db
        .select({
          totalCodes: count(),
          activeCount: sql<number>`count(*) filter (where ${qrCodes.status} = 'active')`.mapWith(Number),
          unconfiguredCount: sql<number>`count(*) filter (where ${qrCodes.status} = 'unconfigured')`.mapWith(Number),
          disabledCount: sql<number>`count(*) filter (where ${qrCodes.status} = 'disabled')`.mapWith(Number),
          totalScans: sql<number>`coalesce(sum(${qrCodes.scanCount}), 0)`.mapWith(Number),
        })
        .from(qrCodes)
        .where(where),
      db.select().from(qrCodes).where(where).orderBy(desc(qrCodes.createdAt)).limit(6),
    ]);
    const summary = summaryRows[0];

    return {
      totalCodes: summary?.totalCodes ?? 0,
      activeCount: summary?.activeCount ?? 0,
      unconfiguredCount: summary?.unconfiguredCount ?? 0,
      disabledCount: summary?.disabledCount ?? 0,
      totalScans: summary?.totalScans ?? 0,
      recentCodes,
    };
  } catch (error) {
    console.error('Database query failed in getCustomerOverviewStats:', error);
    throw new DomainError('Failed to load customer overview.', 500);
  }
}
