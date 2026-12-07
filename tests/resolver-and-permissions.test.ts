import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

interface MockBox {
  id: number;
  publicCode: string;
  ownerUid: string | null;
  businessId: number | null;
  businessName: string | null;
  status: string;
}

const mockState = {
  qrByCode: new Map<string, MockBox>(),
  scans: [] as string[],
};

vi.mock('../src/server/auth.ts', async () => {
  const { createTokenAuthMock } = await import('./helpers/auth-mock.ts');
  return createTokenAuthMock(
    {
      'customer-token': { id: 2, uid: 'customer-1', email: 'customer@example.com', displayName: 'Customer One', role: 'customer' },
      'admin-token': { id: 1, uid: 'admin-1', email: 'admin@example.com', displayName: 'Super Admin', role: 'admin' },
    },
    { resolveOptionalAuth: true }
  );
});

vi.mock('../src/server/public-resolver.ts', async () => {
  const actual = await vi.importActual<typeof import('../src/server/public-resolver.ts')>(
    '../src/server/public-resolver.ts'
  );
  return {
    ...actual,
    recordScanForPublicCode: async (publicCode: string) => {
      mockState.scans.push(publicCode);
    },
  };
});

vi.mock('../src/server/services/qr-codes.ts', async () => {
  const actual = await vi.importActual<typeof import('../src/server/services/qr-codes.ts')>(
    '../src/server/services/qr-codes.ts'
  );
  const findById = (id: number) => Array.from(mockState.qrByCode.values()).find((r) => r.id === id);
  return {
    ...actual,
    getPublicQrByCode: async (code: string) => {
      const record = mockState.qrByCode.get(code.toUpperCase());
      if (!record) return { found: false, publicCode: code.toUpperCase() };
      return {
        found: true,
        publicCode: record.publicCode,
        status: record.status as any,
        businessName: record.businessName,
        businessId: record.businessId,
      };
    },
    getQrByIdForUser: async (idOrCode: string | number, requester: any) => {
      const target = findById(Number(idOrCode));
      if (!target) throw new actual.DomainError('QR code not found.', 404);
      if (requester.role !== 'admin' && target.ownerUid !== requester.uid) {
        throw new actual.DomainError('You do not have permission to view this QR code.', 403);
      }
      return { qrCode: target as any, template: null };
    },
    adminAssignBusiness: async (params: any) => {
      if (params.admin.role !== 'admin') {
        throw new actual.DomainError('Only the Super Admin can assign QR boxes to shops.', 403);
      }
      const target = findById(params.id);
      if (!target) throw new actual.DomainError('QR code not found.', 404);
      target.businessId = params.businessId;
      target.ownerUid = params.businessId ? 'customer-1' : null;
      target.status = params.businessId ? 'active' : 'unconfigured';
      return target as any;
    },
  };
});

import { startAppServer } from './helpers/app-server.ts';

describe('Permanent QR box links, scan pages, and role boundaries', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  beforeEach(() => {
    mockState.scans.length = 0;
    mockState.qrByCode.clear();
    mockState.qrByCode.set('ACTIVE01', {
      id: 1,
      publicCode: 'ACTIVE01',
      ownerUid: 'customer-1',
      businessId: 10,
      businessName: 'Harbor Bistro',
      status: 'active',
    });
    mockState.qrByCode.set('STOCK001', {
      id: 2,
      publicCode: 'STOCK001',
      ownerUid: null,
      businessId: null,
      businessName: null,
      status: 'unconfigured',
    });
    mockState.qrByCode.set('DISABL01', {
      id: 3,
      publicCode: 'DISABL01',
      ownerUid: 'customer-1',
      businessId: 10,
      businessName: 'Harbor Bistro',
      status: 'disabled',
    });
  });

  it('renders the shop page for a linked box and never redirects, whatever the query string says', async () => {
    const res = await fetch(`${baseUrl}/q/ACTIVE01?url=https://evil.example&redirect=https://evil.example`, {
      redirect: 'manual',
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('location')).toBeNull();
    expect(res.headers.get('cache-control')).toContain('no-store');
    expect(mockState.scans).toEqual(['ACTIVE01']);
  });

  it('returns 404 for unknown codes, 410 for disabled boxes, and a plain page for unassigned stock', async () => {
    const unknownRes = await fetch(`${baseUrl}/q/NOPE9999`, { redirect: 'manual' });
    expect(unknownRes.status).toBe(404);

    const disabledRes = await fetch(`${baseUrl}/q/DISABL01`, { redirect: 'manual' });
    expect(disabledRes.status).toBe(410);

    const stockRes = await fetch(`${baseUrl}/q/STOCK001`, { redirect: 'manual' });
    expect(stockRes.status).toBe(200);
    expect(stockRes.headers.get('location')).toBeNull();

    // Only a live, shop-linked box counts as a scan
    expect(mockState.scans).toEqual([]);
  });

  it('reports box status publicly without exposing anything to configure', async () => {
    const linked = await fetch(`${baseUrl}/api/public/qr/ACTIVE01`);
    expect(linked.status).toBe(200);
    expect(await linked.json()).toEqual({
      found: true,
      publicCode: 'ACTIVE01',
      status: 'active',
      businessName: 'Harbor Bistro',
      linkedToShop: true,
    });

    const stock = await fetch(`${baseUrl}/api/public/qr/STOCK001`);
    expect((await stock.json()).linkedToShop).toBe(false);

    // The old self-service activation endpoint no longer exists
    const activate = await fetch(`${baseUrl}/api/public/qr/STOCK001/activate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ destinationUrl: 'https://hijack.example' }),
    });
    expect(activate.status).toBe(404);
  });

  it('enforces owner isolation and lets only the admin move a box between shops', async () => {
    // customer-1 cannot view an unassigned stock box (id=2)
    const crossOwner = await fetch(`${baseUrl}/api/qr-codes/2`, {
      headers: { Authorization: 'Bearer customer-token' },
    });
    expect(crossOwner.status).toBe(403);

    // A shop owner cannot claim a box for themselves
    const customerAssign = await fetch(`${baseUrl}/api/admin/qr-codes/2/business`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer customer-token' },
      body: JSON.stringify({ businessId: 10 }),
    });
    expect(customerAssign.status).toBe(403);

    const badPayload = await fetch(`${baseUrl}/api/admin/qr-codes/2/business`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ businessId: 'ten' }),
    });
    expect(badPayload.status).toBe(400);

    // The admin links the stock box to a shop; the same printed link now counts scans
    const adminAssign = await fetch(`${baseUrl}/api/admin/qr-codes/2/business`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ businessId: 10 }),
    });
    expect(adminAssign.status).toBe(200);
    expect((await adminAssign.json()).qrCode.status).toBe('active');

    const scan = await fetch(`${baseUrl}/q/STOCK001`, { redirect: 'manual' });
    expect(scan.status).toBe(200);
    expect(mockState.scans).toEqual(['STOCK001']);

    // And can move it back to unassigned stock
    const unassign = await fetch(`${baseUrl}/api/admin/qr-codes/2/business`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer admin-token' },
      body: JSON.stringify({ businessId: null }),
    });
    expect(unassign.status).toBe(200);
    expect((await unassign.json()).qrCode.status).toBe('unconfigured');
  });
});
