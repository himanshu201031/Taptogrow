import { and, asc, count, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { businesses, businessLinks, qrBatches, qrCodes, qrScanEvents, users } from '../../db/schema.ts';
import type { QrCategory, QrStatus } from '../../lib/validation/qr.ts';
import { generateBatchCode, generatePublicCode } from '../security/crypto.ts';
import { recordAuditLog } from './audit.ts';
import { getDefaultTemplateForCategory, getTemplateById } from './templates.ts';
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
  status?: QrStatus;
  businessName?: string | null;
  businessId?: number | null;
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
// New boxes share one stored category; what a scan shows is decided by the shop, not the box.
const BOX_CATEGORY: QrCategory = 'custom_url';

type BusinessRow = typeof businesses.$inferSelect;

// Shop owners create boxes for their own shop. Admins may also create unassigned stock boxes.
async function resolveBoxBusiness(
  actor: UserProfile,
  businessId?: number | null
): Promise<BusinessRow | null> {
  const isAdmin = actor.role === 'admin';
  if (businessId != null) {
    const [biz] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    if (!biz || (!isAdmin && biz.ownerUid !== actor.uid)) {
      throw new DomainError('Selected shop is unavailable.', 403);
    }
    return biz;
  }
  if (isAdmin) return null;
  const [biz] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.ownerUid, actor.uid))
    .orderBy(asc(businesses.id))
    .limit(1);
  if (!biz) {
    throw new DomainError('Set up your shop profile before creating QR boxes.', 400);
  }
  return biz;
}

async function resolveBoxTemplateId(actor: UserProfile, templateId?: number | null): Promise<number | null> {
  if (templateId == null) {
    return (await getDefaultTemplateForCategory(BOX_CATEGORY))?.id ?? null;
  }
  const tpl = await getTemplateById(templateId);
  if (!tpl || (actor.role !== 'admin' && !tpl.isPublished)) {
    throw new DomainError('Selected print template is unavailable.', 400);
  }
  return tpl.id;
}

function boxValues(actor: UserProfile, biz: BusinessRow | null, label?: string | null) {
  return {
    category: BOX_CATEGORY,
    platform: null,
    ownerUid: biz?.ownerUid ?? null,
    businessId: biz?.id ?? null,
    hubMode: true,
    createdByUid: actor.uid,
    status: (biz ? 'active' : 'unconfigured') as QrStatus,
    destinationUrl: null,
    destinationLabel: label?.trim() || null,
    businessName: biz?.name ?? null,
    configuredByUid: biz ? actor.uid : null,
    configuredAt: biz ? new Date() : null,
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

// A batch is a set of boxes printed together. Customers always get boxes for their own shop;
// admins can leave businessId empty to print unassigned stock and link it to a shop later.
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
          category: BOX_CATEGORY,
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
  category?: QrCategory;
  status?: QrStatus | 'inactive';
  batchId?: number;
  search?: string;
}) {
  try {
    const conditions = [];

    if (params.requester.role !== 'admin') {
      conditions.push(eq(qrCodes.ownerUid, params.requester.uid));
    }
    if (params.category) {
      conditions.push(eq(qrCodes.category, params.category));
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
      status: qr.status as QrStatus,
      businessName: qr.businessName,
      businessId: qr.businessId,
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
      hubMode: true,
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
  if (
    !tpl ||
    (params.requester.role !== 'admin' && !tpl.isPublished) ||
    !tpl.compatibleCategories.includes(existing.category)
  ) {
    throw new DomainError('Incompatible or unpublished print template.', 400);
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
    await db
      .update(qrCodes)
      .set({ scanCount: sql`${qrCodes.scanCount} + 1` })
      .where(eq(qrCodes.id, qrCodeId));

    await db.insert(qrScanEvents).values({
      qrCodeId,
      category,
      deviceType: detectDeviceType(userAgent),
    });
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

export async function listBatchesForUser(requester: UserProfile) {
  try {
    if (requester.role === 'admin') {
      return await listBatchesForAdmin();
    }
    return await db
      .select()
      .from(qrBatches)
      .where(eq(qrBatches.createdByUid, requester.uid))
      .orderBy(desc(qrBatches.createdAt))
      .limit(100);
  } catch (error) {
    console.error('Database query failed in listBatchesForUser:', error);
    throw new DomainError('Failed to load generated batches.', 500);
  }
}

export async function getBatchDetailForUser(batchId: number, requester: UserProfile) {
  try {
    const batchRows = await db
      .select()
      .from(qrBatches)
      .where(eq(qrBatches.id, batchId))
      .limit(1);
    const batch = batchRows[0];
    if (!batch) {
      throw new DomainError('Batch not found.', 404);
    }

    const items = await db
      .select()
      .from(qrCodes)
      .where(eq(qrCodes.batchId, batch.id))
      .orderBy(qrCodes.id);

    if (requester.role !== 'admin') {
      const ownsBatch =
        batch.createdByUid === requester.uid ||
        (items.length > 0 && items.every((item) => item.ownerUid === requester.uid));
      if (!ownsBatch) {
        throw new DomainError('You do not have permission to access this batch.', 403);
      }
    }

    return { batch, items };
  } catch (error) {
    if (error instanceof DomainError) throw error;
    console.error('Database query failed in getBatchDetailForUser:', error);
    throw new DomainError('Failed to load batch details.', 500);
  }
}

export async function updateBatchTemplateForUser(params: {
  batchId: number;
  requester: UserProfile;
  templateId: number;
}) {
  const { batch, items } = await getBatchDetailForUser(params.batchId, params.requester);
  const tpl = await getTemplateById(params.templateId);
  if (
    !tpl ||
    (params.requester.role !== 'admin' && !tpl.isPublished) ||
    !tpl.compatibleCategories.includes(batch.category)
  ) {
    throw new DomainError('Incompatible or unpublished print template.', 400);
  }

  if (items.length > 0) {
    await db
      .update(qrCodes)
      .set({ templateId: tpl.id, updatedAt: new Date() })
      .where(eq(qrCodes.batchId, batch.id));
  }

  await recordAuditLog({
    actorUid: params.requester.uid,
    actorEmail: params.requester.email,
    action: 'qr_batch.template_update',
    targetType: 'qr_batch',
    targetId: batch.batchCode,
    metadata: { templateId: tpl.id, templateName: tpl.name },
  });

  return { batch, template: tpl, updatedCount: items.length };
}

export async function verifyQrCodesOwnership(publicCodes: string[], requester: UserProfile) {
  if (requester.role === 'admin') return;
  const normalized = Array.from(new Set(publicCodes.map((c) => c.trim().toUpperCase())));
  const rows = await db
    .select({ publicCode: qrCodes.publicCode, ownerUid: qrCodes.ownerUid })
    .from(qrCodes)
    .where(inArray(qrCodes.publicCode, normalized));

  const byCode = new Map(rows.map((r) => [r.publicCode, r.ownerUid]));
  for (const code of normalized) {
    const owner = byCode.get(code);
    if (!owner || owner !== requester.uid) {
      throw new DomainError('You can only export insert sheets for QR codes you own.', 403);
    }
  }
}

export async function getAdminOverviewStats() {
  try {
    const allCodes = await db.select().from(qrCodes);
    const totalUsersRows = await db.select({ value: count() }).from(users);
    const totalUsers = totalUsersRows[0]?.value ?? 0;

    let activeCount = 0;
    let unconfiguredCount = 0;
    let disabledCount = 0;
    let totalScans = 0;

    for (const c of allCodes) {
      totalScans += c.scanCount;
      if (c.status === 'active') activeCount += 1;
      else if (c.status === 'unconfigured') unconfiguredCount += 1;
      else if (c.status === 'disabled') disabledCount += 1;
    }

    return {
      totalCodes: allCodes.length,
      activeCount,
      unconfiguredCount,
      disabledCount,
      totalScans,
      totalUsers,
      recentCodes: allCodes
        .slice()
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 8),
    };
  } catch (error) {
    console.error('Database query failed in getAdminOverviewStats:', error);
    throw new DomainError('Failed to load admin overview.', 500);
  }
}

export async function getCustomerOverviewStats(uid: string) {
  try {
    const ownedCodes = await db
      .select()
      .from(qrCodes)
      .where(eq(qrCodes.ownerUid, uid))
      .orderBy(desc(qrCodes.createdAt));

    let activeCount = 0;
    let unconfiguredCount = 0;
    let disabledCount = 0;
    let totalScans = 0;

    for (const c of ownedCodes) {
      totalScans += c.scanCount;
      if (c.status === 'active') activeCount += 1;
      else if (c.status === 'unconfigured') unconfiguredCount += 1;
      else if (c.status === 'disabled') disabledCount += 1;
    }

    return {
      totalCodes: ownedCodes.length,
      activeCount,
      unconfiguredCount,
      disabledCount,
      totalScans,
      recentCodes: ownedCodes.slice(0, 6),
    };
  } catch (error) {
    console.error('Database query failed in getCustomerOverviewStats:', error);
    throw new DomainError('Failed to load customer overview.', 500);
  }
}
