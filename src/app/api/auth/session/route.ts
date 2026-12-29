import { NextResponse } from 'next/server';
import { publicRoute } from '@/server/http.ts';
import { ADMIN_RETURN_COOKIE, getSessionProfile, SESSION_COOKIE } from '@/server/session.ts';

// Tells the browser who is signed in. Guests get a normal 200 reply, so the home page
// can check once for an existing session without a 401 in the browser console.
export const GET = publicRoute(async ({ request }) => {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const profile = token ? await getSessionProfile(token) : null;
  const returnToken = profile ? request.cookies.get(ADMIN_RETURN_COOKIE)?.value : undefined;
  const returnProfile = returnToken ? await getSessionProfile(returnToken) : null;
  return NextResponse.json(
    { profile, impersonating: returnProfile?.role === 'admin' },
    { headers: { 'Cache-Control': 'no-store' } }
  );
});
