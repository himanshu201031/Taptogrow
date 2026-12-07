import { authRoute, json, requireId } from '@/server/http.ts';
import { customiseBoxLinks } from '@/server/services/smart-hub.ts';

// Give the box its own links, starting from a copy of the shop's
export const POST = authRoute<{ id: string }>(async ({ params, profile }) => {
  return json(await customiseBoxLinks(profile, requireId(params.id, 'Invalid QR code ID.')));
});
