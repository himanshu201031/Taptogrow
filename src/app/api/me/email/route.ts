import { changeEmailSchema } from '@/lib/validation/auth.ts';
import { HttpError } from '@/server/errors.ts';
import { authRoute, json, parseBody } from '@/server/http.ts';
import { accountChangeRateLimiter } from '@/server/security/rate-limit.ts';
import { changeOwnEmail } from '@/server/services/users.ts';

// Change the email a shop owner signs in with (confirmed with the current password)
export const POST = authRoute(async ({ request, profile }) => {
  const limit = await accountChangeRateLimiter.consume(profile.uid);
  if (!limit.allowed) {
    throw new HttpError(`Too many attempts. Try again in ${limit.retryAfterSeconds}s.`, 429);
  }
  const data = await parseBody(request, changeEmailSchema, 'Invalid email.');
  return json({ profile: await changeOwnEmail(profile, data) });
});
