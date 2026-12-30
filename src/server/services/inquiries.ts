import { desc } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { inquiries } from '../../db/schema.ts';
import type { InquiryDto } from '../../types/domain.ts';
import { sendInquiryEmail } from './inquiry-email.ts';
import { sendInquiryWhatsApp } from './inquiry-whatsapp.ts';

export async function createInquiry(input: { name: string; shop: string; phone: string }): Promise<void> {
  await db.insert(inquiries).values(input);
  // Send both alerts together. allSettled keeps the form successful even if one sender throws.
  await Promise.allSettled([sendInquiryEmail(input), sendInquiryWhatsApp(input)]);
}

export async function listInquiries(): Promise<InquiryDto[]> {
  const rows = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(200);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    shop: row.shop,
    phone: row.phone,
    createdAt: row.createdAt.toISOString(),
  }));
}
