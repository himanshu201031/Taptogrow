import { asc, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { businesses, customUrls } from '../../db/schema.ts';
import type { CustomUrlKind } from '../../lib/validation/qr.ts';
import { validateDestinationUrl } from '../../lib/validation/qr.ts';
import type { UserProfile } from './users.ts';
import { recordAuditLog } from './audit.ts';
import { DomainError } from './qr-codes.ts';

export interface CustomUrlDto {
  id: number;
  slug: string;
  kind: CustomUrlKind;
  targetUrl: string | null;
  businessId: number | null;
  businessName: string | null;
  hitCount: number;
  createdAt: string;
  path: string;
}

type CustomUrlRow = typeof customUrls.$inferSelect;

function canManage(profile: UserProfile, row: CustomUrlRow): boolean {
  return profile.role === 'admin' || row.ownerUid === profile.uid;
}

function toDto(row: CustomUrlRow, businessName?: string | null): CustomUrlDto {
  return {
    id: row.id,
    slug: row.slug,
    kind: row.kind as CustomUrlKind,
    targetUrl: row.targetUrl,
    businessId: row.businessId,
    businessName: businessName ?? null,
    hitCount: row.hitCount,
    createdAt: row.createdAt.toISOString(),
    path: `/u/${row.slug}`,
  };
}

async function requireManagedRow(profile: UserProfile, id: number): Promise<CustomUrlRow> {
  const [row] = await db.select().from(customUrls).where(eq(customUrls.id, id)).limit(1);
  if (!row || !canManage(profile, row)) {
    throw new DomainError('Custom URL not found.', 404);
  }
  return row;
}

async function assertSlugFree(slug: string, excludeId?: number) {
  const [conflict] = await db
    .select({ id: customUrls.id })
    .from(customUrls)
    .where(eq(customUrls.slug, slug))
    .limit(1);
  if (conflict && conflict.id !== excludeId) {
    throw new DomainError('That custom URL is already taken. Pick another slug.', 409);
  }
}

function normalizeTargetUrl(kind: CustomUrlKind, targetUrl: string | null | undefined): string | null {
  if (kind !== 'redirect') return null;
  if (!targetUrl || !targetUrl.trim()) {
    throw new DomainError('A redirect custom URL needs a destination HTTPS URL.', 400);
  }
  const check = validateDestinationUrl(targetUrl, 'custom_url');
  if (!check.valid || !check.normalizedUrl) {
    throw new DomainError(check.error ?? 'Invalid destination URL.', 400);
  }
  return check.normalizedUrl;
}

// Page mode points at a Smart Hub the caller owns (default: their first business).
async function resolvePageBusiness(profile: UserProfile, businessId: number | null | undefined) {
  if (businessId != null) {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, businessId)).limit(1);
    if (!business || (profile.role !== 'admin' && business.ownerUid !== profile.uid)) {
      throw new DomainError('Business not found.', 404);
    }
    return business;
  }
  const [business] = await db
    .select()
    .from(businesses)
    .where(eq(businesses.ownerUid, profile.uid))
    .orderBy(asc(businesses.id))
    .limit(1);
  if (!business) {
    throw new DomainError('Set up your Smart Hub business before creating a hosted page URL.', 400);
  }
  return business;
}

export async function listCustomUrls(profile: UserProfile): Promise<CustomUrlDto[]> {
  const rows =
    profile.role === 'admin'
      ? await db.select().from(customUrls).orderBy(asc(customUrls.id))
      : await db.select().from(customUrls).where(eq(customUrls.ownerUid, profile.uid)).orderBy(asc(customUrls.id));
  if (rows.length === 0) return [];
  const bizRows = await db.select({ id: businesses.id, name: businesses.name }).from(businesses);
  const nameById = new Map(bizRows.map((b) => [b.id, b.name]));
  return rows.map((row) => toDto(row, row.businessId != null ? nameById.get(row.businessId) : null));
}

export async function createCustomUrl(
  profile: UserProfile,
  input: { slug: string; kind: CustomUrlKind; targetUrl?: string; businessId?: number | null }
): Promise<CustomUrlDto> {
  await assertSlugFree(input.slug);
  const targetUrl = normalizeTargetUrl(input.kind, input.targetUrl);
  const business = input.kind === 'page' ? await resolvePageBusiness(profile, input.businessId) : null;

  const [row] = await db
    .insert(customUrls)
    .values({
      slug: input.slug,
      ownerUid: profile.uid,
      kind: input.kind,
      targetUrl,
      businessId: business?.id ?? null,
    })
    .returning();

  await recordAuditLog({
    actorUid: profile.uid,
    actorEmail: profile.email,
    action: 'custom_url.create',
    targetType: 'custom_url',
    targetId: String(row.id),
    metadata: { slug: row.slug, kind: row.kind },
  });
  return toDto(row, business?.name);
}

export async function updateCustomUrl(
  profile: UserProfile,
  id: number,
  patch: { slug?: string; kind?: CustomUrlKind; targetUrl?: string | null; businessId?: number | null }
): Promise<CustomUrlDto> {
  const existing = await requireManagedRow(profile, id);
  if (patch.slug && patch.slug !== existing.slug) {
    await assertSlugFree(patch.slug, existing.id);
  }
  const kind = patch.kind ?? (existing.kind as CustomUrlKind);
  const targetUrl =
    patch.targetUrl !== undefined
      ? normalizeTargetUrl(kind, patch.targetUrl)
      : normalizeTargetUrl(kind, existing.targetUrl);
  const business =
    kind === 'page'
      ? await resolvePageBusiness(profile, patch.businessId ?? existing.businessId)
      : null;

  const [row] = await db
    .update(customUrls)
    .set({
      slug: patch.slug ?? existing.slug,
      kind,
      targetUrl,
      businessId: business?.id ?? null,
      updatedAt: new Date(),
    })
    .where(eq(customUrls.id, existing.id))
    .returning();

  await recordAuditLog({
    actorUid: profile.uid,
    actorEmail: profile.email,
    action: 'custom_url.update',
    targetType: 'custom_url',
    targetId: String(row.id),
    metadata: { slug: row.slug, kind: row.kind },
  });
  return toDto(row, business?.name);
}

export async function deleteCustomUrl(profile: UserProfile, id: number): Promise<void> {
  const existing = await requireManagedRow(profile, id);
  await db.delete(customUrls).where(eq(customUrls.id, existing.id));
  await recordAuditLog({
    actorUid: profile.uid,
    actorEmail: profile.email,
    action: 'custom_url.delete',
    targetType: 'custom_url',
    targetId: String(existing.id),
    metadata: { slug: existing.slug },
  });
}

// Public resolution for /u/<slug> — anyone may read; only the owner could have written it.
export async function resolveCustomUrl(slug: string): Promise<CustomUrlRow | null> {
  const [row] = await db
    .select()
    .from(customUrls)
    .where(eq(customUrls.slug, slug.trim().toLowerCase()))
    .limit(1);
  return row ?? null;
}

export async function recordCustomUrlHit(id: number): Promise<void> {
  await db
    .update(customUrls)
    .set({ hitCount: sql`${customUrls.hitCount} + 1` })
    .where(eq(customUrls.id, id));
}
