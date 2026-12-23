import { updateProfileSchema } from '@/lib/validation/auth.ts';
import { HttpError } from '@/server/errors.ts';
import { authRoute, json, parseBody } from '@/server/http.ts';
import { persistImage } from '@/server/storage.ts';
import { updateAdminDisplayName, updateUserProfile } from '@/server/services/users.ts';
import { ADMIN_RETURN_COOKIE, getSessionProfile } from '@/server/session.ts';

// Current Authenticated Profile
export const GET = authRoute(async ({ request, profile }) => {
  const returnToken = request.cookies.get(ADMIN_RETURN_COOKIE)?.value;
  const returnProfile = returnToken ? await getSessionProfile(returnToken) : null;
  return json({ profile, impersonating: returnProfile?.role === 'admin' });
});

export const PATCH = authRoute(async ({ request, profile }) => {
  const data = await parseBody(request, updateProfileSchema, 'Invalid profile data.');
  if (profile.role === 'admin') {
    if (data.avatarUrl !== undefined || data.displayName === undefined) {
      throw new HttpError('Admin accounts can only change their display name here.', 400);
    }
    return json({ profile: await updateAdminDisplayName(profile.uid, data.displayName) });
  }
  const patch = data.avatarUrl
    ? { ...data, avatarUrl: await persistImage(data.avatarUrl, 'avatars') }
    : data;
  return json({ profile: await updateUserProfile(profile.uid, patch) });
});
