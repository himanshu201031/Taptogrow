import http from 'node:http';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  BUSINESS_CATEGORIES,
  CATEGORY_PROMPT_KEY_MAP,
  getPromptKeyForCategory,
  validateHubLinkUrl,
} from '../src/lib/validation/qr.ts';

const hubTestState = {
  qrs: new Map<
    string,
    {
      id: number;
      publicCode: string;
      category: string;
      platform: string | null;
      ownerUid: string | null;
      status: string;
      destinationUrl: string | null;
      businessName: string | null;
      destinationLabel: string | null;
      hubMode: boolean;
      businessId: number | null;
    }
  >(),
  jobs: new Map<string, any>(),
};

vi.mock('../src/server/auth.ts', async () => {
  const { createTokenAuthMock } = await import('./helpers/auth-mock.ts');
  return createTokenAuthMock(
    {
      'customer-token': { id: 2, uid: 'customer-1', email: 'customer@example.com', displayName: 'Cafe Owner', role: 'customer' },
      'admin-token': { id: 1, uid: 'admin-1', email: 'admin@example.com', displayName: 'Super Admin', role: 'admin' },
    }
  );
});

vi.mock('../src/server/services/qr-codes.ts', async () => {
  const actual = await vi.importActual<typeof import('../src/server/services/qr-codes.ts')>(
    '../src/server/services/qr-codes.ts'
  );
  return {
    ...actual,
    getPublicQrByCode: async (code: string) => {
      const qr = hubTestState.qrs.get(code.toUpperCase());
      if (!qr) return { found: false, publicCode: code.toUpperCase() };
      return {
        found: true,
        publicCode: qr.publicCode,
        status: qr.status as any,
        businessName: qr.businessName,
        businessId: qr.businessId,
      };
    },
    listQrCodes: async () => [],
  };
});

vi.mock('../src/server/services/smart-hub.ts', async () => {
  const { DomainError } = await import('../src/server/services/qr-codes.ts');
  return {
    ensureCatalogSeeded: async () => undefined,
    getCurrentPeriodKey: () => '2026-12',
    listCategoriesWithTags: async () => [
      {
        id: 1,
        slug: 'cafe',
        name: 'Cafe',
        description: 'Coffee shops and bakeries.',
        isActive: true,
        tags: [
          { id: 101, categoryId: 1, tagKey: 'great_coffee', label: 'Great coffee', sentiment: 'positive', isCore: true, isActive: true, version: 1 },
        ],
      },
    ],
    getBusinessForOwner: async (uid: string) => ({
      business: {
        id: 10,
        ownerUid: uid,
        name: 'Roast & Co Cafe',
        categorySlug: 'cafe',
        branchName: 'Downtown',
        description: 'Specialty coffee bar',
        logoUrl: null,
        preferredLanguages: ['en', 'hi', 'hinglish'],
        monthlyAiQuota: 250,
      },
      links: [
        {
          id: 1,
          businessId: 10,
          linkType: 'google_review',
          label: 'Review Us on Google',
          destinationUrl: 'https://g.page/r/roastco/review',
          displayOrder: 0,
          isEnabled: true,
        },
      ],
      usage: { periodKey: '2026-12', used: 4, limit: 250, remaining: 246 },
      qrCodes: [],
    }),
    upsertBusinessForOwner: async (actor: any, input: any) => ({
      id: 10,
      ownerUid: actor.uid,
      ...input,
    }),
    listAllBusinessesAdmin: async () => [
      {
        id: 10,
        ownerUid: 'customer-1',
        name: 'Roast & Co Cafe',
        categorySlug: 'cafe',
        monthlyAiQuota: 250,
        links: [],
        qrCodes: [],
        usage: { periodKey: '2026-12', used: 4, limit: 250, remaining: 246 },
      },
    ],
    adminCreateOrUpdateBusiness: async (admin: any, _id: any, input: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { id: 11, ...input };
    },
    replaceBusinessLinksAdmin: async (admin: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return [];
    },
    linkQrCodesToBusinessAdmin: async (admin: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return [];
    },
    getBusinessAdminDetail: async (admin: any, businessId: number) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { business: { id: businessId }, links: [], qrCodes: [], usage: { periodKey: '2026-12', used: 0, limit: 250, remaining: 250 } };
    },
    getBusinessAdminPreview: async (admin: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { found: true, publicCode: 'PREVIEW01', status: 'active', hubMode: true, isPreview: true, business: null, links: [], googleReviewUrl: null, tags: [] };
    },
    getBusinessHubAnalytics: async () => ({
      days: 14,
      totalVisitsAllTime: 0,
      totalVisitsInWindow: 0,
      totalClicksAllTime: 0,
      totalClicksInWindow: 0,
      clicksByLinkType: [],
      clicksByLink: [],
      visitsByQr: [],
      dailySeries: [],
    }),
    createBusinessLinkAdmin: async (admin: any, businessId: number, input: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { id: 99, businessId, clickCount: 0, ...input };
    },
    updateBusinessLinkAdmin: async (admin: any, businessId: number, linkId: number, input: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { id: linkId, businessId, clickCount: 0, ...input };
    },
    deleteBusinessLinkAdmin: async (admin: any, _businessId: number, linkId: number) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { deleted: true, id: linkId };
    },
    reorderBusinessLinksAdmin: async (admin: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return [];
    },
    recordPublicHubLinkClick: async () => ({ recorded: true }),
    upsertCategoryAdmin: async (admin: any, input: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { id: 1, ...input };
    },
    createCategoryTagAdmin: async (admin: any, input: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { id: 200, ...input, version: 1 };
    },
    updateCategoryTagAdmin: async (admin: any, id: number, input: any) => {
      if (admin.role !== 'admin') throw new DomainError('Forbidden', 403);
      return { id, ...input };
    },
    getPublicSmartHubByCode: async (code: string) => {
      const qr = hubTestState.qrs.get(code.toUpperCase());
      if (!qr) {
        return {
          found: false,
          publicCode: code.toUpperCase(),
          status: 'not_found',
          hubMode: false,
          business: null,
          links: [],
          googleReviewUrl: null,
          tags: [],
        };
      }
      if (qr.status !== 'active') {
        return {
          found: true,
          publicCode: qr.publicCode,
          status: qr.status,
          qrCategory: qr.category,
          hubMode: qr.hubMode,
          business: null,
          links: [],
          googleReviewUrl: null,
          tags: [],
        };
      }
      return {
        found: true,
        publicCode: qr.publicCode,
        status: 'active',
        qrCategory: qr.category,
        hubMode: qr.hubMode,
        business: {
          id: 10,
          name: qr.businessName ?? 'Roast & Co Cafe',
          categorySlug: 'cafe',
          categoryName: 'Cafe',
          branchName: 'Downtown',
          description: 'Specialty coffee',
          logoUrl: null,
          preferredLanguages: ['en', 'hi', 'hinglish'],
        },
        links: [
          {
            id: 1,
            linkType: 'google_review',
            label: 'Leave a Google Review',
            destinationUrl: 'https://g.page/r/roastco/review',
            displayOrder: 0,
          },
          {
            id: 2,
            linkType: 'whatsapp',
            label: 'Chat on WhatsApp',
            destinationUrl: 'https://wa.me/15551234567',
            displayOrder: 1,
          },
        ],
        googleReviewUrl: 'https://g.page/r/roastco/review',
        tags: [
          { id: 101, tagKey: 'great_coffee', label: 'Great coffee', sentiment: 'positive' },
        ],
      };
    },
  };
});


import { startAppServer } from './helpers/app-server.ts';

describe('Smart Hub', () => {
  let server: http.Server;
  let baseUrl: string;
  const originalN8nSecret = process.env.N8N_REVIEW_WEBHOOK_SECRET;

  beforeAll(async () => {
    process.env.N8N_REVIEW_WEBHOOK_SECRET = 'test-n8n-secret';
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    process.env.N8N_REVIEW_WEBHOOK_SECRET = originalN8nSecret;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  beforeEach(() => {
    hubTestState.qrs.clear();
    hubTestState.jobs.clear();

    hubTestState.qrs.set('HUB00001', {
      id: 1,
      publicCode: 'HUB00001',
      category: 'google_review',
      platform: null,
      ownerUid: 'customer-1',
      status: 'active',
      destinationUrl: 'https://g.page/r/roastco/review',
      businessName: 'Roast & Co Cafe',
      destinationLabel: 'Smart Hub',
      hubMode: true,
      businessId: 10,
    });
    hubTestState.qrs.set('DIR00001', {
      id: 2,
      publicCode: 'DIR00001',
      category: 'custom_url',
      platform: null,
      ownerUid: 'customer-1',
      status: 'active',
      destinationUrl: 'https://roastco.example/menu',
      businessName: 'Roast & Co Cafe',
      destinationLabel: 'Menu',
      hubMode: false,
      businessId: null,
    });
    hubTestState.qrs.set('REVOKED1', {
      id: 3,
      publicCode: 'REVOKED1',
      category: 'google_review',
      platform: null,
      ownerUid: 'customer-1',
      status: 'revoked',
      destinationUrl: 'https://g.page/r/roastco/review',
      businessName: 'Revoked Cafe',
      destinationLabel: null,
      hubMode: true,
      businessId: 10,
    });
    hubTestState.qrs.set('EXPIRED1', {
      id: 4,
      publicCode: 'EXPIRED1',
      category: 'google_review',
      platform: null,
      ownerUid: 'customer-1',
      status: 'expired',
      destinationUrl: 'https://g.page/r/roastco/review',
      businessName: 'Expired Cafe',
      destinationLabel: null,
      hubMode: true,
      businessId: 10,
    });
    hubTestState.qrs.set('UNCLAIM1', {
      id: 5,
      publicCode: 'UNCLAIM1',
      category: 'google_review',
      platform: null,
      ownerUid: null,
      status: 'unclaimed',
      destinationUrl: null,
      businessName: null,
      destinationLabel: null,
      hubMode: false,
      businessId: null,
    });
  });

  it('validates Smart Hub links (WhatsApp normalization, Google Review domain check, HTTPS & SSRF blocking)', () => {
    const waPhone = validateHubLinkUrl('whatsapp', '+1 555-234-5678');
    expect(waPhone.valid).toBe(true);
    expect(waPhone.normalizedUrl).toBe('https://wa.me/15552345678');

    expect(validateHubLinkUrl('whatsapp', '123').valid).toBe(false);
    expect(validateHubLinkUrl('google_review', 'https://g.page/r/abc123/review').valid).toBe(true);
    expect(validateHubLinkUrl('google_review', 'https://not-google.example/review').valid).toBe(false);
    expect(validateHubLinkUrl('website', 'http://insecure.example').valid).toBe(false);
    expect(validateHubLinkUrl('website', 'https://127.0.0.1/secret').valid).toBe(false);
    expect(validateHubLinkUrl('instagram', 'https://instagram.com/roastco').valid).toBe(true);
    expect(validateHubLinkUrl('instagram', 'https://facebook.com/roastco').valid).toBe(false);
  });

  it('enforces exact category-to-prompt-key mapping without silent cafe fallback', () => {
    for (const slug of BUSINESS_CATEGORIES) {
      expect(getPromptKeyForCategory(slug)).toBe(CATEGORY_PROMPT_KEY_MAP[slug]);
    }
    expect(getPromptKeyForCategory('unknown_vertical')).toBeNull();
    expect(getPromptKeyForCategory('restaurant')).toBe('restaurant_review_v1');
    expect(getPromptKeyForCategory('hotel')).toBe('hotel_review_v1');
    expect(getPromptKeyForCategory('salon')).toBe('salon_review_v1');
    expect(getPromptKeyForCategory('retail')).toBe('retail_review_v1');
    expect(getPromptKeyForCategory('other')).toBe('general_business_review_v1');
  });



  it('serves the shop page with 200 on /q/:code for every live box, never a redirect, and 410 for revoked/expired boxes', async () => {
    const hubRes = await fetch(`${baseUrl}/q/HUB00001`, { redirect: 'manual' });
    expect(hubRes.status).toBe(200);
    expect(hubRes.headers.get('location')).toBeNull();

    const dirRes = await fetch(`${baseUrl}/q/DIR00001`, { redirect: 'manual' });
    expect(dirRes.status).toBe(200);
    expect(dirRes.headers.get('location')).toBeNull();

    const revokedRes = await fetch(`${baseUrl}/q/REVOKED1`, { redirect: 'manual' });
    expect(revokedRes.status).toBe(410);

    const expiredRes = await fetch(`${baseUrl}/q/EXPIRED1`, { redirect: 'manual' });
    expect(expiredRes.status).toBe(410);
  });

  it('serves /api/public/business/:code cleanly with active, unclaimed, and revoked/expired states', async () => {
    const okRes = await fetch(`${baseUrl}/api/public/business/HUB00001`);
    expect(okRes.status).toBe(200);
    const okData = await okRes.json();
    expect(okData.business.name).toBe('Roast & Co Cafe');
    expect(okData.links).toHaveLength(2);
    expect(okData.tags).toHaveLength(1);

    const unclaimedRes = await fetch(`${baseUrl}/api/public/business/UNCLAIM1`);
    expect(unclaimedRes.status).toBe(409);

    const revokedRes = await fetch(`${baseUrl}/api/public/business/REVOKED1`);
    expect(revokedRes.status).toBe(410);

    const missingRes = await fetch(`${baseUrl}/api/public/business/MISSING9`);
    expect(missingRes.status).toBe(404);
  });


  it('enforces Business Owner vs. Super Admin RBAC boundaries', async () => {
    const ownerProfile = await fetch(`${baseUrl}/api/business/profile`, {
      headers: { Authorization: 'Bearer customer-token' },
    });
    expect(ownerProfile.status).toBe(200);
    const profileBody = await ownerProfile.json();
    expect(profileBody.business.name).toBe('Roast & Co Cafe');

    for (const adminPath of [
      '/api/admin/businesses',
    ]) {
      const custRes = await fetch(`${baseUrl}${adminPath}`, {
        headers: { Authorization: 'Bearer customer-token' },
      });
      expect(custRes.status).toBe(403);

      const adminRes = await fetch(`${baseUrl}${adminPath}`, {
        headers: { Authorization: 'Bearer admin-token' },
      });
      expect(adminRes.status).toBe(200);
    }
  });

});
