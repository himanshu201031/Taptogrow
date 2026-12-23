import { describe, expect, it } from 'vitest';
import {
  SMART_HUB_THEME_LABELS,
  SMART_HUB_THEME_PRESETS,
  categoryDisplayName,
  upsertBusinessSchema,
  validateDestinationUrl,
} from '../src/lib/validation/qr.ts';
import { generatePublicCode } from '../src/server/security/crypto.ts';
import { generateBatchInventoryCsv } from '../src/server/services/print-export.ts';
import { buildPermanentQrUrl, generateQrSvg } from '../src/server/services/qr-render.ts';

describe('Destination URL validation (no SSRF, strict HTTPS)', () => {
  it('rejects unsafe schemes, local/private hosts, and non-HTTPS URLs', () => {
    expect(validateDestinationUrl('http://example.com', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('javascript:alert(1)', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('data:text/html,<script>', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://localhost:3000/test', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://127.0.0.1/admin', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://169.254.169.254/latest', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://192.168.1.10/menu', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://127.0.0.2/internal', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://0.0.0.0/internal', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://100.64.0.1/cgnat', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://[::ffff:127.0.0.1]/loopback', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://[fe80::1]/link-local', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://app.localhost/admin', 'custom_url').valid).toBe(false);
    expect(validateDestinationUrl('https://user:pass@example.com', 'custom_url').valid).toBe(false);
  });

  it('validates google_review domains strictly', () => {
    expect(
      validateDestinationUrl('https://g.page/r/CdE12345/review', 'google_review').valid
    ).toBe(true);
    expect(
      validateDestinationUrl('https://search.google.com/local/writereview?placeid=abc', 'google_review').valid
    ).toBe(true);
    expect(
      validateDestinationUrl('https://maps.app.goo.gl/xyz123', 'google_review').valid
    ).toBe(true);
    expect(
      validateDestinationUrl('https://evil-review-phish.com/google', 'google_review').valid
    ).toBe(false);
  });

  it('validates social_media platform-specific hosts and allows other HTTPS', () => {
    expect(
      validateDestinationUrl('https://instagram.com/foliocafe', 'social_media', 'instagram').valid
    ).toBe(true);
    expect(
      validateDestinationUrl('https://facebook.com/foliocafe', 'social_media', 'instagram').valid
    ).toBe(false);
    expect(
      validateDestinationUrl('https://wa.me/15551234567', 'social_media', 'whatsapp').valid
    ).toBe(true);
    expect(
      validateDestinationUrl('https://threads.net/@foliocafe', 'social_media', 'other').valid
    ).toBe(true);
  });

  it('accepts valid HTTPS custom_url destinations', () => {
    const res = validateDestinationUrl('  https://harborbistro.example/menu  ', 'custom_url');
    expect(res.valid).toBe(true);
    expect(res.normalizedUrl).toBe('https://harborbistro.example/menu');
  });
});

describe('System-assigned QR box codes', () => {
  it('generates non-sequential random public codes', () => {
    const codes = new Set(Array.from({ length: 20 }, () => generatePublicCode(8)));
    expect(codes.size).toBe(20);
    for (const c of codes) {
      expect(c).toMatch(/^[A-Z2-9]{8}$/);
    }
  });
});

describe('Shared QR rendering & CSV inventory', () => {
  it('encodes permanent /q/[code] URL into SVG with quiet zone', async () => {
    const permanentUrl = buildPermanentQrUrl('https://folioqr.example', 'A8F2K9M4');
    expect(permanentUrl).toBe('https://folioqr.example/q/A8F2K9M4');
    const svg = await generateQrSvg(permanentUrl);
    expect(svg).toContain('<svg');
    expect(svg).toContain('viewBox=');
  });

  it('lists each box with its permanent link in the batch CSV and neutralizes formula cells', () => {
    const csv = generateBatchInventoryCsv({
      origin: 'https://folioqr.example',
      batchCode: 'B-123456',
      items: [
        {
          id: 1,
          publicCode: 'A8F2K9M4',
          category: 'google_review',
          platform: null,
          ownerUid: null,
          createdByUid: 'admin-uid',
          businessId: null,
          hubMode: false,
          batchId: 1,
          templateId: 1,
          status: 'unconfigured',
          destinationUrl: null,
          destinationLabel: null,
          businessName: null,
          configuredByUid: null,
          configuredAt: null,
          scanCount: 0,
          createdAt: new Date('2026-11-21T00:00:00Z'),
          updatedAt: new Date('2026-11-21T00:00:00Z'),
        },
      ],
    });
    expect(csv).toContain('A8F2K9M4');
    expect(csv).toContain('https://folioqr.example/q/A8F2K9M4');
    expect(csv.split('\n')[0]).toBe(
      'public_code,permanent_url,status,shop,box_label,batch_code,owner_uid,created_at'
    );

    const formulaCsv = generateBatchInventoryCsv({
      origin: 'https://folioqr.example',
      batchCode: '+SUM(1,2)',
      items: [
        {
          id: 2,
          publicCode: 'B9G3L8N5',
          category: 'custom_url',
          platform: null,
          ownerUid: '=CMD|"/C calc"!A0',
          createdByUid: 'admin-uid',
          businessId: null,
          hubMode: false,
          batchId: 1,
          templateId: 1,
          status: 'active',
          destinationUrl: 'https://example.com',
          destinationLabel: null,
          businessName: null,
          configuredByUid: null,
          configuredAt: null,
          scanCount: 0,
          createdAt: new Date('2026-11-21T00:00:00Z'),
          updatedAt: new Date('2026-11-21T00:00:00Z'),
        },
      ],
    });
    expect(formulaCsv).toContain("'+SUM(1,2)");
    expect(formulaCsv).toContain("'=CMD|");
  });
});

describe('Business category & theme catalog', () => {
  it('uses the custom name only for the "other" category', () => {
    expect(categoryDisplayName('other', '  Photography Studio ')).toBe('Photography Studio');
    expect(categoryDisplayName('other', '   ')).toBe('General Business');
    expect(categoryDisplayName('cafe', 'Ignored Studio')).toBe('Cafe');
    expect(categoryDisplayName('other', 'x'.repeat(80))).toHaveLength(60);
  });

  it('accepts a custom category name through the business schema', () => {
    const base = { name: 'Lens & Light', categorySlug: 'other' };
    expect(
      upsertBusinessSchema.safeParse({ ...base, categoryCustomName: 'Photography Studio' }).success
    ).toBe(true);
    expect(upsertBusinessSchema.safeParse({ ...base, categoryCustomName: null }).success).toBe(true);
    expect(
      upsertBusinessSchema.safeParse({ ...base, categoryCustomName: 'x'.repeat(61) }).success
    ).toBe(false);
    expect(upsertBusinessSchema.safeParse({ name: 'New Gym', categorySlug: 'gym' }).success).toBe(true);
  });

  it('offers exactly the white and black page themes', () => {
    const labels = SMART_HUB_THEME_PRESETS.map((preset) => SMART_HUB_THEME_LABELS[preset]);
    expect(new Set(labels).size).toBe(labels.length);
    expect([...SMART_HUB_THEME_PRESETS]).toEqual(['white', 'black']);
  });
});
