import { createDynamicCodeSchema } from '@/lib/validation/qr.ts';
import { HttpError } from '@/server/errors.ts';
import { adminRoute, json, parseBody } from '@/server/http.ts';
import { qrCreationRateLimiter } from '@/server/security/rate-limit.ts';
import { createDynamicCode, listDynamicCodesForAdmin } from '@/server/services/qr-codes.ts';

// Dynamic codes: a permanent /q/<code> link that redirects to an editable target URL.
export const GET = adminRoute(async () =>
  json({ dynamicCodes: await listDynamicCodesForAdmin() })
);

export const POST = adminRoute(async ({ request, profile }) => {
  const limit = await qrCreationRateLimiter.consume(profile.uid);
  if (!limit.allowed) {
    throw new HttpError(`QR creation rate limit reached. Retry in ${limit.retryAfterSeconds}s.`, 429);
  }
  const data = await parseBody(request, createDynamicCodeSchema, 'Invalid dynamic code request.');
  const created = await createDynamicCode({ actor: profile, ...data });
  return json(created, 201);
});
