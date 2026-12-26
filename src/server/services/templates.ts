import { asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { qrTemplates, type TemplateThemeConfig } from '../../db/schema.ts';
import { recordAuditLog } from './audit.ts';

export type QrTemplateRecord = typeof qrTemplates.$inferSelect;

const DEFAULT_TEMPLATE_SLUG = 'custom-a6-menu-poster';

const DEFAULT_TEMPLATES: Array<{
  slug: string;
  name: string;
  description: string;
  widthMm: number;
  heightMm: number;
  qrXMm: number;
  qrYMm: number;
  qrSizeMm: number;
  titleText: string;
  subtitleText: string;
  ctaText: string;
  isPublished: boolean;
  hasBleedMarks: boolean;
  themeConfig: TemplateThemeConfig;
}> = [
  {
    slug: 'google-review-square-sticker',
    name: 'Google Review Square Sticker (80 × 80 mm)',
    description: 'Compact counter or window sticker with high-contrast quiet zone.',
    widthMm: 80,
    heightMm: 80,
    qrXMm: 18,
    qrYMm: 22,
    qrSizeMm: 44,
    titleText: 'Review us on Google',
    subtitleText: 'Share your experience with our team',
    ctaText: 'Scan to leave a review',
    isPublished: true,
    hasBleedMarks: false,
    themeConfig: {
      backgroundHex: '#FFFFFF',
      accentHex: '#1D4ED8',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#CBD5E1',
      layoutVariant: 'sticker',
    },
  },
  {
    slug: 'google-review-table-tent',
    name: 'Google Review Table-Top Tent (100 × 148 mm)',
    description: 'Freestanding checkout or dining table display card.',
    widthMm: 100,
    heightMm: 148,
    qrXMm: 21,
    qrYMm: 44,
    qrSizeMm: 58,
    titleText: 'How did we do today?',
    subtitleText: 'Your feedback helps local guests discover us',
    ctaText: 'Scan to review on Google',
    isPublished: true,
    hasBleedMarks: true,
    themeConfig: {
      backgroundHex: '#F8FAFC',
      accentHex: '#1E40AF',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#CBD5E1',
      layoutVariant: 'tent',
    },
  },
  {
    slug: 'social-counter-display',
    name: 'Social Counter Display (90 × 120 mm)',
    description: 'Clean vertical card for reception desks and retail counters.',
    widthMm: 90,
    heightMm: 120,
    qrXMm: 19,
    qrYMm: 34,
    qrSizeMm: 52,
    titleText: 'Follow us online',
    subtitleText: 'Latest updates, hours & announcements',
    ctaText: 'Scan to open profile',
    isPublished: true,
    hasBleedMarks: false,
    themeConfig: {
      backgroundHex: '#FFFFFF',
      accentHex: '#0F172A',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#E2E8F0',
      layoutVariant: 'counter',
    },
  },
  {
    slug: 'social-square-sticker',
    name: 'Social Profile Square Sticker (75 × 75 mm)',
    description: 'Packaging insert or storefront decal for one social channel.',
    widthMm: 75,
    heightMm: 75,
    qrXMm: 16,
    qrYMm: 20,
    qrSizeMm: 43,
    titleText: 'Connect with us',
    subtitleText: 'Point your phone camera to open',
    ctaText: 'Scan to follow',
    isPublished: true,
    hasBleedMarks: false,
    themeConfig: {
      backgroundHex: '#F8FAFC',
      accentHex: '#1D4ED8',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#CBD5E1',
      layoutVariant: 'sticker',
    },
  },
  {
    slug: 'custom-a6-menu-poster',
    name: 'A6 Menu & Link Poster (105 × 148 mm)',
    description: 'Table or wall poster for digital menus, bookings, and catalogues.',
    widthMm: 105,
    heightMm: 148,
    qrXMm: 22,
    qrYMm: 44,
    qrSizeMm: 61,
    titleText: 'Scan to view',
    subtitleText: 'Instant access on your mobile device',
    ctaText: 'Open destination link',
    isPublished: true,
    hasBleedMarks: true,
    themeConfig: {
      backgroundHex: '#FFFFFF',
      accentHex: '#0F172A',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#CBD5E1',
      layoutVariant: 'poster',
    },
  },
  {
    slug: 'universal-business-card',
    name: 'Business Card Insert (85 × 55 mm)',
    description: 'Standard European business card format compatible with all QR types.',
    widthMm: 85,
    heightMm: 55,
    qrXMm: 47,
    qrYMm: 10,
    qrSizeMm: 34,
    titleText: 'Scan to connect',
    subtitleText: 'Permanent dynamic QR code',
    ctaText: 'Point camera here',
    isPublished: true,
    hasBleedMarks: true,
    themeConfig: {
      backgroundHex: '#FFFFFF',
      accentHex: '#1D4ED8',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#CBD5E1',
      layoutVariant: 'card',
    },
  },
];

let seededOnce = false;

export async function ensureSeedTemplates(): Promise<void> {
  if (seededOnce) {
    return;
  }
  try {
    await db
      .insert(qrTemplates)
      .values(
        DEFAULT_TEMPLATES.map((tpl) => ({
          slug: tpl.slug,
          name: tpl.name,
          description: tpl.description,
          widthMm: tpl.widthMm,
          heightMm: tpl.heightMm,
          qrXMm: tpl.qrXMm,
          qrYMm: tpl.qrYMm,
          qrSizeMm: tpl.qrSizeMm,
          titleText: tpl.titleText,
          subtitleText: tpl.subtitleText,
          ctaText: tpl.ctaText,
          themeConfig: tpl.themeConfig,
          isPublished: tpl.isPublished,
          hasBleedMarks: tpl.hasBleedMarks,
          version: 1,
        }))
      )
      .onConflictDoNothing({ target: qrTemplates.slug });
    seededOnce = true;
  } catch (error) {
    console.error('Failed to seed default templates:', error);
  }
}

export async function listTemplates(options?: { publishedOnly?: boolean }): Promise<QrTemplateRecord[]> {
  await ensureSeedTemplates();
  try {
    return options?.publishedOnly
      ? await db
          .select()
          .from(qrTemplates)
          .where(eq(qrTemplates.isPublished, true))
          .orderBy(asc(qrTemplates.id))
      : await db.select().from(qrTemplates).orderBy(asc(qrTemplates.id));
  } catch (error) {
    console.error('Database query failed in listTemplates:', error);
    throw new Error('Failed to load print templates.', { cause: error });
  }
}

export async function getTemplateById(id: number): Promise<QrTemplateRecord | null> {
  await ensureSeedTemplates();
  try {
    const rows = await db.select().from(qrTemplates).where(eq(qrTemplates.id, id)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getTemplateById:', error);
    throw new Error('Failed to load print template.', { cause: error });
  }
}

// Named fallback for a box without a saved template. The A6 poster is the standard box print;
// if it is missing or unpublished, use the first published template.
export async function getDefaultTemplate(): Promise<QrTemplateRecord | null> {
  const published = await listTemplates({ publishedOnly: true });
  return published.find((tpl) => tpl.slug === DEFAULT_TEMPLATE_SLUG) ?? published[0] ?? null;
}

export async function createTemplate(
  input: {
    name: string;
    slug: string;
    description: string;
    widthMm: number;
    heightMm: number;
    qrXMm: number;
    qrYMm: number;
    qrSizeMm: number;
    titleText: string;
    subtitleText: string;
    ctaText: string;
    isPublished: boolean;
    hasBleedMarks: boolean;
    themeConfig: TemplateThemeConfig;
  },
  adminUid: string,
  adminEmail: string
): Promise<QrTemplateRecord> {
  try {
    const created = await db
      .insert(qrTemplates)
      .values({
        ...input,
        createdByUid: adminUid,
        version: 1,
      })
      .returning();

    await recordAuditLog({
      actorUid: adminUid,
      actorEmail: adminEmail,
      action: 'template.create',
      targetType: 'qr_template',
      targetId: String(created[0].id),
      metadata: { slug: created[0].slug, name: created[0].name },
    });

    return created[0];
  } catch (error) {
    console.error('Database query failed in createTemplate:', error);
    throw new Error('Failed to create print template. Slug may already exist.', { cause: error });
  }
}

export async function updateTemplate(
  id: number,
  patch: Partial<{
    name: string;
    description: string;
    widthMm: number;
    heightMm: number;
    qrXMm: number;
    qrYMm: number;
    qrSizeMm: number;
    titleText: string;
    subtitleText: string;
    ctaText: string;
    isPublished: boolean;
    hasBleedMarks: boolean;
    themeConfig: TemplateThemeConfig;
  }>,
  adminUid: string,
  adminEmail: string
): Promise<QrTemplateRecord | null> {
  try {
    const existing = await getTemplateById(id);
    if (!existing) {
      return null;
    }

    const updated = await db
      .update(qrTemplates)
      .set({
        ...patch,
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(qrTemplates.id, id))
      .returning();

    await recordAuditLog({
      actorUid: adminUid,
      actorEmail: adminEmail,
      action: 'template.update',
      targetType: 'qr_template',
      targetId: String(id),
      metadata: { version: updated[0].version, isPublished: updated[0].isPublished },
    });

    return updated[0] ?? null;
  } catch (error) {
    console.error('Database query failed in updateTemplate:', error);
    throw new Error('Failed to update print template.', { cause: error });
  }
}
