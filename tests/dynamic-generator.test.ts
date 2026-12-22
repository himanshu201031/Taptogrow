import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createBatchSchema, createQrSchema } from '../src/lib/validation/qr.ts';

const created = { batches: 0, boxes: 0 };

vi.mock('../src/server/auth.ts', async () => {
  const { createTokenAuthMock } = await import('./helpers/auth-mock.ts');
  return createTokenAuthMock({
    'customer-token': { id: 2, uid: 'customer-1', email: 'owner@example.com', displayName: 'Shop Owner', role: 'customer' },
    'admin-token': { id: 1, uid: 'admin-1', email: 'admin@example.com', displayName: 'Admin', role: 'admin' },
  });
});

const box = (id: number, ownerUid: string | null) => ({
  id,
  publicCode: `BOX${String(id).padStart(5, '0')}`,
  category: 'custom_url',
  platform: null,
  ownerUid,
  businessId: ownerUid ? 10 : null,
  hubMode: true,
  createdByUid: 'admin-1',
  batchId: null,
  templateId: null,
  status: ownerUid ? 'active' : 'unconfigured',
  destinationUrl: null,
  destinationLabel: null,
  businessName: ownerUid ? 'Harbor Bistro' : null,
  configuredByUid: null,
  configuredAt: null,
  scanCount: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
});

vi.mock('../src/server/services/qr-codes.ts', async () => {
  const actual = await vi.importActual<typeof import('../src/server/services/qr-codes.ts')>(
    '../src/server/services/qr-codes.ts'
  );
  return {
    ...actual,
    createSingleQrCode: async (params: any) => {
      if (params.actor.role !== 'admin') throw new actual.DomainError('QR boxes are created by the Taptogrow admin.', 403);
      created.boxes += 1;
      return { qrCode: box(100 + created.boxes, 'customer-1') };
    },
    createQrBatch: async (params: any) => {
      if (params.actor.role !== 'admin') throw new actual.DomainError('QR boxes are created by the Taptogrow admin.', 403);
      created.batches += 1;
      return {
        batch: { id: created.batches, batchCode: 'B-TEST01', name: params.name, quantityCreated: params.quantity },
        items: Array.from({ length: params.quantity }, (_, i) => ({ qrCode: box(200 + i, 'customer-1') })),
      };
    },
    // Box 1 belongs to the shop owner
    getQrByIdForUser: async (idOrCode: string | number, requester: any) => {
      if (Number(idOrCode) !== 1) throw new actual.DomainError('QR code not found.', 404);
      if (requester.role !== 'admin' && requester.uid !== 'customer-1') {
        throw new actual.DomainError('You do not have permission to view this QR code.', 403);
      }
      return { qrCode: box(1, 'customer-1') as any, template: null };
    },
  };
});

import { startAppServer } from './helpers/app-server.ts';

const json = (token: string | null, body?: unknown, method = 'POST'): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  body: body === undefined ? undefined : JSON.stringify(body),
});

describe('Creating and printing QR boxes is for the admin only', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('validates box and batch input: quantity 1-100, and no destination URL', () => {
    expect(createBatchSchema.safeParse({ name: 'Patio Tables', quantity: 12, templateId: 1 }).success).toBe(true);
    expect(createBatchSchema.safeParse({ name: 'Zero Batch', quantity: 0 }).success).toBe(false);
    expect(createBatchSchema.safeParse({ name: 'Oversized Batch', quantity: 101 }).success).toBe(false);

    // A destination URL is not part of a box: unknown keys are dropped, not stored
    expect(createBatchSchema.parse({ name: 'Patio', quantity: 2, destinationUrl: 'https://x.example' })).not.toHaveProperty(
      'destinationUrl'
    );
    expect(createQrSchema.parse({ label: 'Table 4', destinationUrl: 'https://x.example' })).not.toHaveProperty(
      'destinationUrl'
    );
  });

  it('refuses a shop owner who tries to create boxes', async () => {
    const single = await fetch(`${baseUrl}/api/qr-codes`, json('customer-token', { label: 'Table 9' }));
    expect(single.status).toBe(403);

    const batch = await fetch(`${baseUrl}/api/admin/batches`, json('customer-token', { name: 'My boxes', quantity: 5 }));
    expect(batch.status).toBe(403);

    const signedOut = await fetch(`${baseUrl}/api/qr-codes`, json(null, { label: 'Table 9' }));
    expect(signedOut.status).toBe(401);

    // The old self-service generator is gone
    for (const path of ['/api/batches/generate', '/api/batches']) {
      const res = await fetch(`${baseUrl}${path}`, json('customer-token', { name: 'x', quantity: 2 }));
      expect(res.status, path).toBe(404);
    }
    expect(created).toEqual({ batches: 0, boxes: 0 });
  });

  it('refuses a shop owner every print and export file, even for their own box', async () => {
    const files = ['export.pdf', 'export-a4.pdf', 'preview.svg', 'qr.png', 'qr.svg'];
    for (const file of files) {
      const res = await fetch(`${baseUrl}/api/qr-codes/1/${file}`, {
        headers: { Authorization: 'Bearer customer-token' },
      });
      expect(res.status, file).toBe(403);
    }
    const template = await fetch(`${baseUrl}/api/qr-codes/1/template`, json('customer-token', { templateId: 1 }, 'PATCH'));
    expect(template.status).toBe(403);

    // The owner can still open their own box to customise it
    const detail = await fetch(`${baseUrl}/api/qr-codes/1`, { headers: { Authorization: 'Bearer customer-token' } });
    expect(detail.status).toBe(200);
  });

  it('lets the admin create boxes and download the QR artwork', async () => {
    const single = await fetch(`${baseUrl}/api/qr-codes`, json('admin-token', { businessId: 10, label: 'Table 9' }));
    expect(single.status).toBe(201);
    expect((await single.json()).qrCode.businessId).toBe(10);

    const batch = await fetch(`${baseUrl}/api/admin/batches`, json('admin-token', { name: 'Main Dining', quantity: 4, businessId: 10 }));
    expect(batch.status).toBe(201);
    const batchBody = await batch.json();
    expect(batchBody.items).toHaveLength(4);
    expect(new Set(batchBody.items.map((i: any) => i.qrCode.publicCode)).size).toBe(4);

    const png = await fetch(`${baseUrl}/api/qr-codes/1/qr.png`, { headers: { Authorization: 'Bearer admin-token' } });
    expect(png.status).toBe(200);
    expect(png.headers.get('content-type')).toContain('image/png');
    const bytes = new Uint8Array(await png.arrayBuffer());
    expect(Array.from(bytes.slice(1, 4))).toEqual([0x50, 0x4e, 0x47]);

    const svg = await fetch(`${baseUrl}/api/qr-codes/1/qr.svg`, { headers: { Authorization: 'Bearer admin-token' } });
    expect(svg.status).toBe(200);
    expect(await svg.text()).toContain('<svg');
  }, 20000);
});
