import { z } from 'zod';
import { adminRoute, json, parseBody, requireId, resolvePublicOrigin } from '@/server/http.ts';
import { createSingleQrCode } from '@/server/services/qr-codes.ts';
import { buildPermanentQrUrl } from '@/server/services/qr-render.ts';

const bodySchema = z.object({
  label: z.string().trim().max(120).nullable().optional(),
});

export const POST = adminRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid business ID.');
  const data = await parseBody(request, bodySchema, 'Invalid QR options.');
  const { qrCode } = await createSingleQrCode({ actor: profile, businessId: id, label: data.label });
  return json(
    {
      qrCode,
      permanentUrl: buildPermanentQrUrl(resolvePublicOrigin(request.headers), qrCode.publicCode),
    },
    201
  );
});
