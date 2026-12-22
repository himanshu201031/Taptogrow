import { changePasswordSchema } from '@/lib/validation/auth.ts';
import { HttpError } from '@/server/errors.ts';
import { authRoute, parseBody } from '@/server/http.ts';
import { accountChangeRateLimiter } from '@/server/security/rate-limit.ts';
import { changeOwnPassword } from '@/server/services/users.ts';
import { createSession, sessionResponse } from '@/server/session.ts';

// Change the signed-in account's password. Other devices are signed out; this one stays in.
export const POST = authRoute(async ({ request, profile }) => {
  const limit = await accountChangeRateLimiter.consume(profile.uid);
  if (!limit.allowed) {
    throw new HttpError(
      `Too many attempts. Try again in ${limit.retryAfterSeconds}s.`,
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) }
    );
  }
  const data = await parseBody(request, changePasswordSchema, 'Invalid password.');
  await changeOwnPassword(profile, data);
  return sessionResponse({ ...profile, hasPassword: true }, await createSession(profile.uid));
});
