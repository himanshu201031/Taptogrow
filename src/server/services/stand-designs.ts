import { eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { qrStandDesigns } from '../../db/schema.ts';
import { getQrByIdForUser } from './qr-codes.ts';
import { persistImage } from '../storage.ts';
import type { UserProfile } from './users.ts';

export interface StandDesign {
  image: string;
  qrX: number;
  qrY: number;
  qrSize: number;
  pageWidthMm: number;
  pageHeightMm: number;
}

export async function getStandDesign(profile: UserProfile, id: number): Promise<StandDesign | null> {
  await getQrByIdForUser(id, profile);
  const [row] = await db.select().from(qrStandDesigns).where(eq(qrStandDesigns.qrCodeId, id)).limit(1);
  if (!row) return null;
  return {
    image: row.image,
    qrX: row.qrX,
    qrY: row.qrY,
    qrSize: row.qrSize,
    pageWidthMm: row.pageWidthMm,
    pageHeightMm: row.pageHeightMm,
  };
}

export async function saveStandDesign(profile: UserProfile, id: number, input: StandDesign): Promise<StandDesign> {
  await getQrByIdForUser(id, profile);
  const image = await persistImage(input.image, 'stand-designs');
  const values = {
    qrCodeId: id,
    image,
    qrX: input.qrX,
    qrY: input.qrY,
    qrSize: input.qrSize,
    pageWidthMm: input.pageWidthMm,
    pageHeightMm: input.pageHeightMm,
    updatedAt: new Date(),
  };
  const [existing] = await db.select().from(qrStandDesigns).where(eq(qrStandDesigns.qrCodeId, id)).limit(1);
  if (existing) {
    await db.update(qrStandDesigns).set(values).where(eq(qrStandDesigns.qrCodeId, id));
  } else {
    await db.insert(qrStandDesigns).values(values);
  }
  return { ...input, image };
}

export async function deleteStandDesign(profile: UserProfile, id: number): Promise<void> {
  await getQrByIdForUser(id, profile);
  await db.delete(qrStandDesigns).where(eq(qrStandDesigns.qrCodeId, id));
}