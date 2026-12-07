import { updateProfileSchema } from '@/lib/validation/auth.ts';
import { HttpError } from '@/server/errors.ts';
import { authRoute, json, parseBody } from '@/server/http.ts';
import { updateAdminDisplayName, updateUserProfile } from '@/server/services/users.ts';

// Current Authenticated Profile
export const GET = authRoute(({ profile }) => json({ profile }));

export const PATCH = authRoute(async ({ request, profile }) => {
  const data = await parseBody(request, updateProfileSchema, 'Invalid profile data.');
  if (profile.role === 'admin') {
    if (data.avatarUrl !== undefined || data.displayName === undefined) {
      throw new HttpError('Admin accounts can only change their display name here.', 400);
    }
    return json({ profile: await updateAdminDisplayName(profile.uid, data.displayName) });
  }
  return json({ profile: await updateUserProfile(profile.uid, data) });
});
