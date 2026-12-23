// Moves images stored as base64 data URLs out of the database into object storage.
// Covers shop logos, profile pictures, QR page covers and placed page images.
// Safe to run more than once: rows already pointing at /media/... are skipped.
// Usage: npm run db:migrate-images
import 'dotenv/config';
import { eq, like } from 'drizzle-orm';
import { db } from '../src/db/index.ts';
import { businesses, qrPageDesigns, users } from '../src/db/schema.ts';
import { normalizePageDesign, type PageDesign } from '../src/lib/pageDesign.ts';
import {
  isImageDataUrl,
  isStorageConfigured,
  persistImage,
  persistPageDesignImages,
} from '../src/server/storage.ts';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to .env first.');
  process.exit(1);
}
if (!isStorageConfigured()) {
  console.error(
    'Object storage is not configured. Set STORAGE_ENDPOINT, STORAGE_BUCKET, STORAGE_ACCESS_KEY_ID and STORAGE_SECRET_ACCESS_KEY first.'
  );
  process.exit(1);
}

const hasInlineImage = (design: PageDesign): boolean =>
  Boolean(design.coverImage && isImageDataUrl(design.coverImage)) ||
  design.layers.some((layer) => layer.type === 'image' && isImageDataUrl(layer.src));

let logosMoved = 0;
let avatarsMoved = 0;
let designsMoved = 0;

try {
  const logoRows = await db
    .select({ id: businesses.id, logoUrl: businesses.logoUrl })
    .from(businesses)
    .where(like(businesses.logoUrl, 'data:image/%'));
  for (const row of logoRows) {
    if (!row.logoUrl || !isImageDataUrl(row.logoUrl)) continue;
    const logoUrl = await persistImage(row.logoUrl, 'logos');
    await db
      .update(businesses)
      .set({ logoUrl, updatedAt: new Date() })
      .where(eq(businesses.id, row.id));
    logosMoved += 1;
    console.log(`Business ${row.id}: logo moved`);
  }

  const avatarRows = await db
    .select({ id: users.id, avatarUrl: users.avatarUrl })
    .from(users)
    .where(like(users.avatarUrl, 'data:image/%'));
  for (const row of avatarRows) {
    if (!row.avatarUrl || !isImageDataUrl(row.avatarUrl)) continue;
    const avatarUrl = await persistImage(row.avatarUrl, 'avatars');
    await db
      .update(users)
      .set({ avatarUrl, updatedAt: new Date() })
      .where(eq(users.id, row.id));
    avatarsMoved += 1;
    console.log(`User ${row.id}: profile picture moved`);
  }

  const designRows = await db
    .select({ qrCodeId: qrPageDesigns.qrCodeId, design: qrPageDesigns.design })
    .from(qrPageDesigns);
  for (const row of designRows) {
    const normalized = normalizePageDesign(row.design);
    if (!normalized) {
      console.warn(`Box ${row.qrCodeId}: design could not be read, skipped.`);
      continue;
    }
    if (!hasInlineImage(normalized)) continue;
    const design = await persistPageDesignImages(normalized);
    await db
      .update(qrPageDesigns)
      .set({ design, updatedAt: new Date() })
      .where(eq(qrPageDesigns.qrCodeId, row.qrCodeId));
    designsMoved += 1;
    console.log(`Box ${row.qrCodeId}: page design images moved`);
  }

  console.log(
    `Image migration done: ${logosMoved} logos, ${avatarsMoved} profile pictures, ${designsMoved} page designs moved.`
  );
  process.exit(0);
} catch (error) {
  console.error(
    `Image migration stopped after ${logosMoved} logos, ${avatarsMoved} profile pictures and ${designsMoved} page designs. Fix the error and run it again:`,
    error
  );
  process.exit(1);
}
