import { reorderBusinessLinksSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody } from '@/server/http.ts';
import { getOwnedBusinessId, reorderBusinessLinksAdmin } from '@/server/services/smart-hub.ts';

// Shop owner: set the order of the links on their own shop page
export const PUT = authRoute(async ({ request, profile }) => {
  const data = await parseBody(request, reorderBusinessLinksSchema, 'Invalid reorder payload.');
  const businessId = await getOwnedBusinessId(profile.uid);
  return json({ links: await reorderBusinessLinksAdmin(profile, businessId, data.linkIds) });
});
