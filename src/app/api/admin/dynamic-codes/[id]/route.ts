import { updateDynamicCodeTargetSchema } from '@/lib/validation/qr.ts';
import { adminRoute, json, parseBody, requireId } from '@/server/http.ts';
import { updateDynamicCodeTarget } from '@/server/services/qr-codes.ts';

export const PATCH = adminRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid dynamic code ID.');
  const data = await parseBody(request, updateDynamicCodeTargetSchema, 'Invalid dynamic code update.');
  const qrCode = await updateDynamicCodeTarget({ actor: profile, id, targetUrl: data.targetUrl });
  return json({ qrCode });
});
