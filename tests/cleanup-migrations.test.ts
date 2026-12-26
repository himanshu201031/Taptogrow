import fs from 'node:fs';
import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { startAppServer } from './helpers/app-server.ts';
import { generateSingleTemplatePdf } from '../src/server/services/print-export.ts';

describe('Removed routes and cleanup migrations', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('returns 404 for the removed hub, review and customer box pages', async () => {
    for (const path of ['/hub/BOX00001', '/review/BOX00001', '/dashboard/qr-codes/1']) {
      const res = await fetch(`${baseUrl}${path}`);
      expect(res.status, path).toBe(404);
    }
  });

  it('0005 deletes only the two legacy review-card template rows', () => {
    const sql = fs.readFileSync('drizzle/0005_delete_old_review_card_templates.sql', 'utf8');
    expect(sql).toMatch(/DELETE FROM "qr_templates"/);
    expect(sql).toContain("'white_review_card'");
    expect(sql).toContain("'black_review_card'");
    expect(sql).not.toMatch(/WHERE id\s*=/i);
    expect(fs.existsSync('drizzle/rollback/0005_delete_old_review_card_templates.down.sql')).toBe(true);
  });

  it('0006 drops the legacy tables and columns and the untracked custom_urls table', () => {
    const sql = fs.readFileSync('drizzle/0006_far_apocalypse.sql', 'utf8');
    for (const table of [
      'activation_credentials',
      'destination_change_logs',
      'destination_change_requests',
      'category_catalog',
      'category_tags',
      'custom_urls',
    ]) {
      expect(sql, table).toMatch(new RegExp(`DROP TABLE( IF EXISTS)? "${table}"`));
    }
    for (const column of ['category', 'platform', 'hub_mode', 'destination_url']) {
      expect(sql, column).toMatch(new RegExp(`ALTER TABLE "qr_codes" DROP COLUMN "${column}"`));
    }
    expect(sql).toContain('ALTER TABLE "qr_templates" DROP COLUMN "compatible_categories"');
  });

  it('prints a box with the fallback template when template_id is null', async () => {
    const now = new Date();
    const template = {
      id: 5,
      slug: 'custom-a6-menu-poster',
      name: 'A6 Menu & Link Poster (105 × 148 mm)',
      description: 'Fallback print template.',
      widthMm: 105,
      heightMm: 148,
      qrXMm: 22,
      qrYMm: 44,
      qrSizeMm: 61,
      titleText: 'Scan to view',
      subtitleText: 'Instant access on your mobile device',
      ctaText: 'Open destination link',
      hasBleedMarks: true,
      createdByUid: null,
      version: 1,
      isPublished: true,
      themeConfig: {
        backgroundHex: '#FFFFFF',
        accentHex: '#0F172A',
        textHex: '#0F172A',
        mutedTextHex: '#475569',
        borderHex: '#CBD5E1',
        layoutVariant: 'poster' as const,
      },
      createdAt: now,
      updatedAt: now,
    };
    const qrCode = {
      id: 1,
      publicCode: 'BEHBT9FF',
      ownerUid: 'owner-1',
      businessId: 10,
      createdByUid: 'admin-1',
      batchId: null,
      templateId: null,
      status: 'active',
      destinationLabel: 'Counter',
      businessName: 'Medicover',
      targetUrl: null,
      configuredByUid: 'admin-1',
      configuredAt: now,
      scanCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    const pdf = await generateSingleTemplatePdf({
      origin: 'https://example.com',
      qr: qrCode,
      template,
    });
    expect(pdf.length).toBeGreaterThan(1000);
    expect(new TextDecoder().decode(pdf.slice(0, 5))).toBe('%PDF-');
  });
});
