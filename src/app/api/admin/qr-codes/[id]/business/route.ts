import { adminAssignQrSchema } from '@/lib/validation/qr.ts';
import { adminRoute, json, parseBody, requireId } from '@/server/http.ts';
import { adminAssignBusiness } from '@/server/services/qr-codes.ts';

export const PATCH = adminRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const data = await parseBody(request, adminAssignQrSchema, 'Invalid shop input.');
  return json({ qrCode: await adminAssignBusiness({ id, admin: profile, businessId: data.businessId }) });
});
