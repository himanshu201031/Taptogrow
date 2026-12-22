import { NextResponse } from 'next/server';
import { publicRoute } from '@/server/http.ts';
import { assertTrustedOrigin } from '@/server/origin.ts';
import { recordAuditLog } from '@/server/services/audit.ts';
import {
  ADMIN_RETURN_COOKIE,
  deleteSession,
  getSessionProfile,
  SESSION_COOKIE,
  setSessionCookie,
} from '@/server/session.ts';

// Ends an impersonated session and puts the admin's original session back.
export const POST = publicRoute(async ({ request }) => {
  assertTrustedOrigin(request);
  const returnToken = request.cookies.get(ADMIN_RETURN_COOKIE)?.value;
  const impersonatedToken = request.cookies.get(SESSION_COOKIE)?.value;

  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_RETURN_COOKIE);
  if (!returnToken) return response;

  if (impersonatedToken) {
    await deleteSession(impersonatedToken);
  }

  const adminProfile = await getSessionProfile(returnToken);
  if (adminProfile?.role === 'admin') {
    setSessionCookie(response, returnToken);
    await recordAuditLog({
      actorUid: adminProfile.uid,
      actorEmail: adminProfile.email,
      action: 'admin.impersonate.stop',
      targetType: 'user',
      targetId: adminProfile.uid,
    });
  } else {
    // The stored admin session expired while impersonating: sign out fully.
    response.cookies.delete(SESSION_COOKIE);
  }
  return response;
});
