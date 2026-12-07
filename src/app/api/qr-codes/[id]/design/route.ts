import { pageDesignSchema, type PageDesign } from '@/lib/pageDesign.ts';
import { authRoute, json, parseBody, requireId } from '@/server/http.ts';
import { getBoxDesign, saveBoxDesign } from '@/server/services/smart-hub.ts';

// The look of one QR box's scan page (fonts, colours, cover image, stickers, placed images and text)
export const GET = authRoute<{ id: string }>(async ({ params, profile }) => {
  return json({ design: await getBoxDesign(profile, requireId(params.id, 'Invalid QR code ID.')) });
});

export const PUT = authRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const data = await parseBody(request, pageDesignSchema, 'Invalid page design.');
  return json({ design: await saveBoxDesign(profile, id, data as PageDesign) });
});

// Back to the shop theme
export const DELETE = authRoute<{ id: string }>(async ({ params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  return json({ design: await saveBoxDesign(profile, id, null) });
});
