import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { generateSingleTemplatePdf } from '../src/server/services/print-export.ts';
import { generateTemplateCompositeSvg } from '../src/server/services/qr-render.ts';
import {
  clampElementToCardBounds,
  clampQrPlacement,
  createTextBoxElement,
} from '../src/components/PrintCardTemplate.tsx';
import { getCardSpecByTheme } from '../src/lib/reviewPrintCards.ts';
import { buildStickerSvgString, CARD_STICKERS } from '../src/lib/cardStickers.ts';

vi.mock('../src/server/auth.ts', async () => {
  const { createTokenAuthMock } = await import('./helpers/auth-mock.ts');
  return createTokenAuthMock(
    {
      'customer-token': { id: 2, uid: 'customer-1', email: 'customer@example.com', displayName: 'Customer One', role: 'customer' },
      'admin-token': { id: 1, uid: 'admin-1', email: 'admin@example.com', displayName: 'Super Admin', role: 'admin' },
    }
  );
});

vi.mock('../src/server/services/analytics.ts', () => ({
  getAnalyticsSummary: async (params: { scope: 'admin' | 'customer'; uid?: string; days?: number }) => ({
    days: params.days ?? 14,
    totalCodes: params.scope === 'admin' ? 24 : 3,
    totalScansAllTime: params.scope === 'admin' ? 420 : 48,
    totalScansInWindow: params.scope === 'admin' ? 120 : 18,
    dailySeries: [{ date: '2026-11-21', scans: params.scope === 'admin' ? 15 : 4 }],
    byCategory: [
      { category: 'google_review', codes: 1, scans: 20 },
      { category: 'social_media', codes: 1, scans: 18 },
      { category: 'custom_url', codes: 1, scans: 10 },
    ],
    byDevice: [
      { deviceType: 'mobile', scans: 40 },
      { deviceType: 'desktop', scans: 8 },
    ],
    topCodes: [],
  }),
}));

import { startAppServer } from './helpers/app-server.ts';

describe('Scan analytics and print cards', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('renders White and Black review print cards in SVG preview and PDF with dynamic QR replacement', async () => {
    const baseQr = {
      id: 77,
      publicCode: 'REVW7788',
      category: 'google_review',
      platform: null,
      ownerUid: 'customer-1',
      createdByUid: 'customer-1',
      businessId: null,
      hubMode: false,
      batchId: null,
      templateId: 7,
      status: 'active',
      destinationUrl: 'https://g.page/r/example/review',
      destinationLabel: 'Front Desk',
      businessName: 'Harbor Cafe',
      configuredByUid: 'customer-1',
      configuredAt: new Date(),
      scanCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    for (const variant of ['white_review_card', 'black_review_card'] as const) {
      const tpl = {
        id: variant === 'white_review_card' ? 7 : 8,
        slug: `test-${variant}`,
        name: variant,
        description: 'Review card',
        compatibleCategories: ['google_review'],
        widthMm: 90,
        heightMm: 90,
        qrXMm: 59,
        qrYMm: 34,
        qrSizeMm: 23,
        titleText: 'Review us on Google',
        subtitleText: 'Share feedback',
        ctaText: 'SCAN QR CODE',
        themeConfig: {
          backgroundHex: '#FFFFFF',
          accentHex: '#1D4ED8',
          textHex: '#0F172A',
          mutedTextHex: '#475569',
          borderHex: '#CBD5E1',
          layoutVariant: 'card' as const,
          cardImageVariant: variant,
        },
        version: 1,
        isPublished: true,
        hasBleedMarks: false,
        createdByUid: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const svg = await generateTemplateCompositeSvg({
        permanentUrl: 'https://folioqr.example/q/REVW7788',
        publicCode: 'REVW7788',
        template: tpl,
        businessName: 'Harbor Cafe',
      });
      expect(svg).toContain('data:image/png;base64,');
      expect(svg).toContain('REVW7788');

      const pdf = await generateSingleTemplatePdf({
        origin: 'https://folioqr.example',
        qr: baseQr,
        template: tpl,
      });
      expect(Buffer.from(pdf.slice(0, 5)).toString('ascii')).toBe('%PDF-');
      expect(pdf.length).toBeGreaterThan(10000);
    }
  });

  it('scopes analytics endpoints by role and no longer serves destination or activation routes', async () => {
    const custAnalytics = await fetch(`${baseUrl}/api/analytics?days=7`, {
      headers: { Authorization: 'Bearer customer-token' },
    });
    expect(custAnalytics.status).toBe(200);
    const custData = await custAnalytics.json();
    expect(custData.totalCodes).toBe(3);

    const forbiddenAdminAnalytics = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { Authorization: 'Bearer customer-token' },
    });
    expect(forbiddenAdminAnalytics.status).toBe(403);

    const adminAnalytics = await fetch(`${baseUrl}/api/admin/analytics?days=30`, {
      headers: { Authorization: 'Bearer admin-token' },
    });
    expect(adminAnalytics.status).toBe(200);
    const adminData = await adminAnalytics.json();
    expect(adminData.totalCodes).toBe(24);

    // Routes from the old destination-URL model are gone for everyone
    const removed = [
      ['POST', '/api/admin/batches/insert-sheet.pdf'],
      ['POST', '/api/qr-codes/1/change-requests'],
      ['GET', '/api/admin/change-requests'],
      ['PATCH', '/api/admin/qr-codes/1/destination'],
      ['POST', '/api/admin/qr-codes/1/reissue-activation'],
      ['GET', '/api/custom-urls'],
    ] as const;
    for (const [method, path] of removed) {
      const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
        body: method === 'GET' ? undefined : JSON.stringify({}),
      });
      expect(res.status, `${method} ${path}`).toBe(404);
    }
  });

  it('clamps PrintCardTemplate QR placement strictly within card bounds and builds gradient-free stickers', () => {
    for (const theme of ['white', 'black', 'hub'] as const) {
      const bounds = getCardSpecByTheme(theme).cardBounds;
      const topLeftClamped = clampQrPlacement({ x: -100, y: -50, size: 200 }, theme);
      expect(topLeftClamped.x).toBe(bounds.x);
      expect(topLeftClamped.y).toBe(bounds.y);
      expect(topLeftClamped.size).toBe(200);

      const bottomRightClamped = clampQrPlacement({ x: 2000, y: 2000, size: 220 }, theme);
      expect(bottomRightClamped.x).toBe(bounds.x + bounds.w - 220);
      expect(bottomRightClamped.y).toBe(bounds.y + bounds.h - 220);

      const sizeClamped = clampQrPlacement({ x: 300, y: 300, size: 999 }, theme);
      expect(sizeClamped.size).toBeLessThanOrEqual(440);
      const minSizeClamped = clampQrPlacement({ x: 300, y: 300, size: 10 }, theme);
      expect(minSizeClamped.size).toBeGreaterThanOrEqual(100);
    }

    expect(CARD_STICKERS.length).toBeGreaterThan(0);
    for (const sticker of CARD_STICKERS) {
      const svg = buildStickerSvgString(sticker.id, '#1D4ED8');
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).not.toMatch(/linearGradient|radialGradient/i);
    }

    const whiteBounds = getCardSpecByTheme('white').cardBounds;
    const createdText = createTextBoxElement('white', {
      text: 'Leave a 5-star review!',
      fontFamily: 'playfair',
      fontSize: 42,
      color: '#1D4ED8',
      x: -200,
      y: 2500,
    });
    expect(createdText.text).toBe('Leave a 5-star review!');
    expect(createdText.fontFamily).toBe('playfair');
    expect(createdText.fontSize).toBe(42);
    expect(createdText.color).toBe('#1D4ED8');
    expect(createdText.x).toBe(whiteBounds.x);
    expect(createdText.y).toBe(whiteBounds.y + whiteBounds.h - createdText.height);

    const clampedSize = clampElementToCardBounds(
      { ...createdText, fontSize: 120 },
      'black'
    );
    expect(clampedSize.type === 'text' && clampedSize.fontSize).toBe(72);
  });
});
