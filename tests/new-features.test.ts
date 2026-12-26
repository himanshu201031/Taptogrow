import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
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
    byDevice: [
      { deviceType: 'mobile', scans: 40 },
      { deviceType: 'desktop', scans: 8 },
    ],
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

  it('builds gradient-free stickers', () => {
    expect(CARD_STICKERS.length).toBeGreaterThan(0);
    for (const sticker of CARD_STICKERS) {
      const svg = buildStickerSvgString(sticker.id, '#1D4ED8');
      expect(svg).toContain('<svg');
      expect(svg).toContain('</svg>');
      expect(svg).not.toMatch(/linearGradient|radialGradient/i);
    }
  });
});
