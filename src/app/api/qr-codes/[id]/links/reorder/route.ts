import { reorderBusinessLinksSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody, requireId } from '@/server/http.ts';
import { reorderBoxLinks } from '@/server/services/smart-hub.ts';

export const PUT = authRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const data = await parseBody(request, reorderBusinessLinksSchema, 'Invalid reorder payload.');
  return json({ links: await reorderBoxLinks(profile, id, data.linkIds) });
});
