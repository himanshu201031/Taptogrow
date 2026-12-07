import { json, publicRoute } from '@/server/http.ts';
import { getPublicQrByCode } from '@/server/services/qr-codes.ts';

// Public QR box lookup (status only; the shop page itself comes from /api/public/business/:code)
export const GET = publicRoute<{ code: string }>(async ({ params }) => {
  const resolution = await getPublicQrByCode(params.code);
  if (!resolution.found) {
    return json({ found: false, publicCode: resolution.publicCode }, 404);
  }
  return json(
    {
      found: true,
      publicCode: resolution.publicCode,
      status: resolution.status,
      businessName: resolution.businessName,
      linkedToShop: resolution.businessId != null,
    },
    200,
    { 'Cache-Control': 'no-store' }
  );
});
