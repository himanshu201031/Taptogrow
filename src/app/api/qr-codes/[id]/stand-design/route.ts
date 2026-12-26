import { z } from 'zod';
import { isStoredImageRef } from '@/lib/media.ts';
import { adminRoute, json, parseBody, requireId } from '@/server/http.ts';
import { deleteStandDesign, getStandDesign, saveStandDesign } from '@/server/services/stand-designs.ts';

// Printed stand artwork is PNG or JPEG only, so the PDF export can embed it.
// Saved designs point at a stored /media/stand-designs/... image.
const DATA_IMAGE_RE = /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/;
const standImageSchema = z.string().superRefine((value, ctx) => {
  if (isStoredImageRef(value) && value.startsWith('/media/stand-designs/') && /\.(png|jpg)$/.test(value)) {
    return;
  }
  if (!DATA_IMAGE_RE.test(value)) {
    ctx.addIssue({ code: 'custom', message: 'Only PNG or JPEG images are allowed for a printed stand.' });
    return;
  }
  if (value.length > 700000) {
    ctx.addIssue({ code: 'custom', message: 'That image is too large. Try a smaller one.' });
  }
});

const percent = (min: number, max: number) =>
  z.number().min(min).max(max).transform((value) => Math.round(value));

const standDesignSchema = z.object({
  image: standImageSchema,
  qrX: percent(0, 100),
  qrY: percent(0, 100),
  qrSize: percent(5, 80),
  pageWidthMm: percent(40, 400),
  pageHeightMm: percent(40, 4000),
});

export const GET = adminRoute<{ id: string }>(async ({ params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  return json({ design: await getStandDesign(profile, id) });
});

export const PUT = adminRoute<{ id: string }>(async ({ request, params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  const data = await parseBody(request, standDesignSchema, 'Invalid stand design.');
  return json({ design: await saveStandDesign(profile, id, data) });
});

export const DELETE = adminRoute<{ id: string }>(async ({ params, profile }) => {
  const id = requireId(params.id, 'Invalid QR code ID.');
  await deleteStandDesign(profile, id);
  return json({ design: null });
});
