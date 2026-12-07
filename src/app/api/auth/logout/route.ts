import { NextResponse } from 'next/server';
import { publicRoute } from '@/server/http.ts';
import { assertSameOrigin } from '@/server/origin.ts';
import { ADMIN_RETURN_COOKIE, deleteSession, SESSION_COOKIE } from '@/server/session.ts';

export const POST = publicRoute(async ({ request }) => {
  assertSameOrigin(request);
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    await deleteSession(token);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(SESSION_COOKIE);
  response.cookies.delete(ADMIN_RETURN_COOKIE);
  return response;
});
