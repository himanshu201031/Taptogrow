import { HttpError } from '@/server/errors.ts';
import { adminRoute, fileResponse, requireId, resolvePublicOrigin } from '@/server/http.ts';
import { getStandDesign } from '@/server/services/stand-designs.ts';
import { getQrByIdForUser } from '@/server/services/qr-codes.ts';
import { generateCustomStandPdf } from '@/server/services/stand-export.ts';

export const GET = adminRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const detail = await getQrByIdForUser(id, profile);
  const design = await getStandDesign(profile, id);
  if (!design) throw new HttpError('Save a custom stand image first.', 400);
  const pdfBytes = await generateCustomStandPdf({
    origin: resolvePublicOrigin(request.headers),
    qr: detail.qrCode,
    design,
  });
  return fileResponse(pdfBytes, 'application/pdf', {
    filename: `stand-${detail.qrCode.publicCode}.pdf`,
  });
});