import { inquirySchema } from '@/lib/validation/qr.ts';
import { HttpError } from '@/server/errors.ts';
import { clientIp, json, parseBody, publicRoute } from '@/server/http.ts';
import { assertSameOrigin } from '@/server/origin.ts';
import { inquiryRateLimiter } from '@/server/security/rate-limit.ts';
import { createInquiry } from '@/server/services/inquiries.ts';

export const POST = publicRoute(async ({ request }) => {
  assertSameOrigin(request);
  const data = await parseBody(request, inquirySchema, 'Please check the form and try again.');
  const limit = await inquiryRateLimiter.consume(clientIp(request));
  if (!limit.allowed) {
    throw new HttpError('Too many requests. Please wait a moment and try again.', 429, {
      'Retry-After': String(limit.retryAfterSeconds),
    });
  }
  await createInquiry(data);
  return json({ ok: true }, 201);
});
