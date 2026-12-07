import { updateBusinessLinkSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody, requireId } from '@/server/http.ts';
import {
  deleteBusinessLinkAdmin,
  getOwnedBusinessId,
  updateBusinessLinkAdmin,
} from '@/server/services/smart-hub.ts';

// Shop owner: change or remove a link on their own shop page
export const PATCH = authRoute<{ linkId: string }>(async ({ request, params, profile }) => {
  const linkId = requireId(params.linkId, 'Invalid link ID.');
  const data = await parseBody(request, updateBusinessLinkSchema, 'Invalid link update.');
  const businessId = await getOwnedBusinessId(profile.uid);
  return json({ link: await updateBusinessLinkAdmin(profile, businessId, linkId, data) });
});

export const DELETE = authRoute<{ linkId: string }>(async ({ params, profile }) => {
  const linkId = requireId(params.linkId, 'Invalid link ID.');
  const businessId = await getOwnedBusinessId(profile.uid);
  return json(await deleteBusinessLinkAdmin(profile, businessId, linkId));
});
