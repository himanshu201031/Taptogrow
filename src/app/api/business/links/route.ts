import { createBusinessLinkSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody } from '@/server/http.ts';
import { createBusinessLinkAdmin, getOwnedBusinessId } from '@/server/services/smart-hub.ts';

// Shop owner: add a link to their own shop page
export const POST = authRoute(async ({ request, profile }) => {
  const data = await parseBody(request, createBusinessLinkSchema, 'Invalid link input.');
  const businessId = await getOwnedBusinessId(profile.uid);
  return json({ link: await createBusinessLinkAdmin(profile, businessId, data) }, 201);
});
