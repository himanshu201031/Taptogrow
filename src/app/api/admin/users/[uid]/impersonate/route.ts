import { NextResponse } from 'next/server';
import { HttpError } from '@/server/errors.ts';
import { adminRoute } from '@/server/http.ts';
import { assertTrustedOrigin } from '@/server/origin.ts';
import { recordAuditLog } from '@/server/services/audit.ts';
import { getUserByUid } from '@/server/services/users.ts';
import {
  ADMIN_RETURN_COOKIE,
  cookieBaseOptions,
  createSession,
  SESSION_COOKIE,
  setSessionCookie,
} from '@/server/session.ts';

// Lets an admin view the dashboard exactly as a customer sees it.
// The admin's own session token is kept in a separate httpOnly cookie so
// /api/admin/impersonation/stop can restore it later.
export const POST = adminRoute<{ uid: string }>(async ({ request, params, profile }) => {
  assertTrustedOrigin(request);
  const target = await getUserByUid(params.uid);
  if (!target) throw new HttpError('User not found.', 404);
  if (target.status === 'disabled') throw new HttpError('That account is disabled.', 409);

  const adminToken = request.cookies.get(SESSION_COOKIE)?.value;
  if (!adminToken) throw new HttpError('Missing admin session.', 401);

  const token = await createSession(target.uid);
  await recordAuditLog({
    actorUid: profile.uid,
    actorEmail: profile.email,
    action: 'admin.impersonate.start',
    targetType: 'user',
    targetId: target.uid,
    metadata: { targetEmail: target.email },
  });

  const response = NextResponse.json({ profile: target });
  response.cookies.set(ADMIN_RETURN_COOKIE, adminToken, {
    ...cookieBaseOptions,
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return setSessionCookie(response, token);
});
