import { createBusinessLinkSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody, requireId } from '@/server/http.ts';
import { createBoxLink, getBoxLinks, resetBoxLinks } from '@/server/services/smart-hub.ts';

// Links of one QR box. A box shows the shop's links until it has links of its own.
export const GET = authRoute<{ id: string }>(async ({ params, profile }) => {
  return json(await getBoxLinks(profile, requireId(params.id, 'Invalid QR code ID.')));
});

export const POST = authRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const data = await parseBody(request, createBusinessLinkSchema, 'Invalid link input.');
  return json({ link: await createBoxLink(profile, id, data) }, 201);
});

// Back to the shop's links
export const DELETE = authRoute<{ id: string }>(async ({ params, profile }) => {
  return json(await resetBoxLinks(profile, requireId(params.id, 'Invalid QR code ID.')));
});
