import { adminCreateBusinessSchema } from '@/lib/validation/qr.ts';
import { adminRoute, json, parseBody } from '@/server/http.ts';
import { applyOwnerLogin } from '@/server/owner-login.ts';
import { adminCreateOrUpdateBusiness, listAllBusinessesAdmin } from '@/server/services/smart-hub.ts';

// ==================== SUPER ADMIN SMART HUB, CATEGORIES & AI OPS ====================
export const GET = adminRoute(async () => json({ businesses: await listAllBusinessesAdmin() }));

export const POST = adminRoute(async ({ request, profile }) => {
  const data = await parseBody(request, adminCreateBusinessSchema, 'Invalid business input.');
  const { business, ownerLogin } = await applyOwnerLogin(profile, data, data.name);
  return json({ business: await adminCreateOrUpdateBusiness(profile, null, business), ownerLogin }, 201);
});
