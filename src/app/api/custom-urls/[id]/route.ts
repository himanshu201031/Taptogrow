import { patchCustomUrlSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody, requireId } from '@/server/http.ts';
import { deleteCustomUrl, updateCustomUrl } from '@/server/services/custom-urls.ts';

export const PATCH = authRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid custom URL ID.');
  const data = await parseBody(request, patchCustomUrlSchema, 'Invalid custom URL update.');
  return json({ customUrl: await updateCustomUrl(profile, id, data) });
});

export const DELETE = authRoute<{ id: string }>(async ({ params, profile }) => {
  await deleteCustomUrl(profile, requireId(params.id, 'Invalid custom URL ID.'));
  return json({ ok: true });
});
