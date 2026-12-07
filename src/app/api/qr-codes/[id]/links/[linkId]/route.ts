import { updateBusinessLinkSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody, requireId } from '@/server/http.ts';
import { deleteBoxLink, updateBoxLink } from '@/server/services/smart-hub.ts';

type Params = { id: string; linkId: string };

export const PATCH = authRoute<Params>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const linkId = requireId(params.linkId, 'Invalid link ID.');
  const data = await parseBody(request, updateBusinessLinkSchema, 'Invalid link update.');
  return json({ link: await updateBoxLink(profile, id, linkId, data) });
});

export const DELETE = authRoute<Params>(async ({ params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const linkId = requireId(params.linkId, 'Invalid link ID.');
  return json(await deleteBoxLink(profile, id, linkId));
});
