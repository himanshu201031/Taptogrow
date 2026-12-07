import { z } from 'zod';
import { adminRoute, json, parseBody } from '@/server/http.ts';
import { setUserStatus } from '@/server/services/users.ts';

const patchSchema = z.object({
  status: z.enum(['active', 'disabled']),
});

export const PATCH = adminRoute<{ uid: string }>(async ({ request, params, profile }) => {
  const data = await parseBody(request, patchSchema, 'Invalid user status.');
  return json({ user: await setUserStatus(profile, params.uid, data.status) });
});
