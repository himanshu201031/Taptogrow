import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createBatchSchema,
  updateBatchTemplateSchema,
} from '../src/lib/validation/qr.ts';

const generatorState = {
  batches: new Map<
    number,
    {
      id: number;
      batchCode: string;
      name: string;
      category: string;
      orderReference: string | null;
      quantityRequested: number;
      quantityCreated: number;
      createdByUid: string;
      createdAt: Date;
    }
  >(),
  itemsByBatch: new Map<number, any[]>(),
  nextBatchId: 1,
  nextQrId: 1,
};

vi.mock('../src/server/auth.ts', async () => {
  const { createTokenAuthMock } = await import('./helpers/auth-mock.ts');
  return createTokenAuthMock(
    {
      'customer-1-token': { id: 2, uid: 'customer-1', email: 'customer1@example.com', displayName: 'Customer One', role: 'customer' },
      'customer-2-token': { id: 3, uid: 'customer-2', email: 'customer2@example.com', displayName: 'Customer Two', role: 'customer' },
    }
  );
});

vi.mock('../src/server/services/templates.ts', async () => {
  const actual = await vi.importActual<typeof import('../src/server/services/templates.ts')>(
    '../src/server/services/templates.ts'
  );
  const sampleTemplate = {
    id: 1,
    slug: 'google-review-table-tent',
    name: 'Google Review Table Tent',
    description: 'Counter tent card',
    compatibleCategories: ['google_review', 'custom_url'],
    widthMm: 90,
    heightMm: 120,
    qrXMm: 20,
    qrYMm: 34,
    qrSizeMm: 50,
    titleText: 'Review Us on Google',
    subtitleText: 'Scan to share feedback',
    ctaText: 'Scan with camera',
    themeConfig: {
      backgroundHex: '#FFFFFF',
      accentHex: '#1D4ED8',
      textHex: '#0F172A',
      mutedTextHex: '#475569',
      borderHex: '#CBD5E1',
      layoutVariant: 'tent' as const,
    },
    version: 1,
    isPublished: true,
    hasBleedMarks: true,
    createdByUid: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  return {
    ...actual,
    getTemplateById: async (id: number) => (id === 1 ? sampleTemplate : null),
    getDefaultTemplateForCategory: async () => sampleTemplate,
    listTemplates: async () => [sampleTemplate],
  };
});

vi.mock('../src/server/services/qr-codes.ts', async () => {
  const actual = await vi.importActual<typeof import('../src/server/services/qr-codes.ts')>(
    '../src/server/services/qr-codes.ts'
  );
  return {
    ...actual,
    listBatchesForUser: async (requester: any) => {
      return Array.from(generatorState.batches.values()).filter(
        (b) => requester.role === 'admin' || b.createdByUid === requester.uid
      );
    },
    createQrBatch: async (params: any) => {
      const batchId = generatorState.nextBatchId++;
      const batch = {
        id: batchId,
        batchCode: `BAT-TEST-${batchId}`,
        name: params.name,
        category: 'custom_url',
        orderReference: null,
        quantityRequested: params.quantity,
        quantityCreated: params.quantity,
        createdByUid: params.actor.uid,
        createdAt: new Date(),
      };
      generatorState.batches.set(batchId, batch);

      // Boxes always belong to the caller's own shop and are live straight away
      const rows = [];
      for (let i = 0; i < params.quantity; i++) {
        const qrId = generatorState.nextQrId++;
        rows.push({
          id: qrId,
          publicCode: `GEN${String(qrId).padStart(5, '0')}`,
          category: 'custom_url',
          platform: null,
          ownerUid: params.actor.uid,
          businessId: 10,
          createdByUid: params.actor.uid,
          batchId,
          templateId: params.templateId ?? 1,
          status: 'active',
          destinationUrl: null,
          destinationLabel: null,
          businessName: 'Harbor Bistro',
          configuredByUid: params.actor.uid,
          configuredAt: new Date(),
          scanCount: 0,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }
      generatorState.itemsByBatch.set(batchId, rows);
      return { batch, items: rows.map((qrCode) => ({ qrCode })) };
    },
    getBatchDetailForUser: async (batchId: number, requester: any) => {
      const batch = generatorState.batches.get(batchId);
      if (!batch) throw new actual.DomainError('Batch not found.', 404);
      if (requester.role !== 'admin' && batch.createdByUid !== requester.uid) {
        throw new actual.DomainError('You do not have permission to access this batch.', 403);
      }
      return {
        batch,
        items: generatorState.itemsByBatch.get(batchId) ?? [],
      };
    },
    updateBatchTemplateForUser: async (params: any) => {
      const batch = generatorState.batches.get(params.batchId);
      if (!batch) throw new actual.DomainError('Batch not found.', 404);
      if (params.requester.role !== 'admin' && batch.createdByUid !== params.requester.uid) {
        throw new actual.DomainError('You do not have permission to access this batch.', 403);
      }
      const items = generatorState.itemsByBatch.get(params.batchId) ?? [];
      for (const item of items) {
        item.templateId = params.templateId;
      }
      return {
        batch,
        template: { id: params.templateId, name: 'Google Review Table Tent' },
        updatedCount: items.length,
      };
    },
  };
});

import { startAppServer } from './helpers/app-server.ts';

describe('Dynamic QR Code Generator batch workflow & combined print exports', () => {
  let server: http.Server;
  let baseUrl: string;

  beforeAll(async () => {
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    server.closeAllConnections?.();
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  beforeEach(() => {
    generatorState.batches.clear();
    generatorState.itemsByBatch.clear();
    generatorState.nextBatchId = 1;
    generatorState.nextQrId = 1;
  });

  it('validates quantity bounds (1-100) and template placement schemas', () => {
    expect(
      createBatchSchema.safeParse({ name: 'Patio Tables', quantity: 12, templateId: 1 }).success
    ).toBe(true);
    expect(createBatchSchema.safeParse({ name: 'Zero Batch', quantity: 0 }).success).toBe(false);
    expect(createBatchSchema.safeParse({ name: 'Oversized Batch', quantity: 101 }).success).toBe(false);

    // A destination URL is not part of a box: unknown keys are dropped, not stored
    const parsed = createBatchSchema.parse({
      name: 'Patio Tables',
      quantity: 2,
      destinationUrl: 'https://elsewhere.example',
    });
    expect(parsed).not.toHaveProperty('destinationUrl');

    expect(updateBatchTemplateSchema.safeParse({ templateId: 1 }).success).toBe(true);
  });

  it('generates N unique QR codes, enforces batch ownership, places into print template, and exports combined A4 PDF + ZIP + CSV', async () => {
    const unauth = await fetch(`${baseUrl}/api/batches/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test', quantity: 4 }),
    });
    expect(unauth.status).toBe(401);

    // Customer 1 generates 4 unique dynamic QR codes
    const genRes = await fetch(`${baseUrl}/api/batches/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer customer-1-token',
      },
      body: JSON.stringify({
        name: 'Main Dining Tents',
        quantity: 4,
        templateId: 1,
      }),
    });
    expect(genRes.status).toBe(201);
    const genData = await genRes.json();
    expect(genData.batch.quantityCreated).toBe(4);
    expect(genData.items).toHaveLength(4);
    const uniqueCodes = new Set(genData.items.map((i: any) => i.qrCode.publicCode));
    expect(uniqueCodes.size).toBe(4);
    expect(genData.items.every((i: any) => i.qrCode.status === 'active' && i.qrCode.businessId === 10)).toBe(true);
    expect(genData.items[0]).not.toHaveProperty('oneTimeActivationSecret');

    const batchId = genData.batch.id;

    // Customer 2 cannot inspect, update template, or export Customer 1's batch
    const crossDetail = await fetch(`${baseUrl}/api/batches/${batchId}`, {
      headers: { Authorization: 'Bearer customer-2-token' },
    });
    expect(crossDetail.status).toBe(403);

    const crossExport = await fetch(`${baseUrl}/api/batches/${batchId}/export-a4.pdf`, {
      headers: { Authorization: 'Bearer customer-2-token' },
    });
    expect(crossExport.status).toBe(403);

    // Customer 1 updates template placement for all generated codes
    const tplUpdate = await fetch(`${baseUrl}/api/batches/${batchId}/template`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer customer-1-token',
      },
      body: JSON.stringify({ templateId: 1 }),
    });
    expect(tplUpdate.status).toBe(200);
    const tplBody = await tplUpdate.json();
    expect(tplBody.updatedCount).toBe(4);

    // Export combined A4 PDF
    const a4Res = await fetch(`${baseUrl}/api/batches/${batchId}/export-a4.pdf?templateId=1`, {
      headers: { Authorization: 'Bearer customer-1-token' },
    });
    expect(a4Res.status).toBe(200);
    expect(a4Res.headers.get('content-type')).toContain('application/pdf');
    const a4Bytes = new Uint8Array(await a4Res.arrayBuffer());
    expect(Buffer.from(a4Bytes.slice(0, 5)).toString('ascii')).toBe('%PDF-');

    // Export combined print package ZIP
    const zipRes = await fetch(`${baseUrl}/api/batches/${batchId}/export.zip?templateId=1`, {
      headers: { Authorization: 'Bearer customer-1-token' },
    });
    expect(zipRes.status).toBe(200);
    expect(zipRes.headers.get('content-type')).toContain('application/zip');
    const zipBytes = new Uint8Array(await zipRes.arrayBuffer());
    expect(Buffer.from(zipBytes.slice(0, 2)).toString('ascii')).toBe('PK');

    // Export inventory CSV
    const csvRes = await fetch(`${baseUrl}/api/batches/${batchId}/inventory.csv`, {
      headers: { Authorization: 'Bearer customer-1-token' },
    });
    expect(csvRes.status).toBe(200);
    const csvText = await csvRes.text();
    expect(csvText).toContain('GEN00001');
  }, 20000);
});
