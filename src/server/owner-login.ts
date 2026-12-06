import type { z } from 'zod';
import type { ownerLoginSchema } from '../lib/validation/auth.ts';
import { provisionCustomerLogin, type UserProfile } from './services/users.ts';

type OwnerLoginInput = z.output<typeof ownerLoginSchema> | undefined;

// Sets up the owner's login when the admin supplied one, and returns the business fields with that
// account as owner plus a summary for the admin console.
export async function applyOwnerLogin<T extends { name?: string; ownerUid?: string }>(
  admin: UserProfile,
  data: T & { ownerLogin?: OwnerLoginInput },
  fallbackName: string
) {
  const { ownerLogin, ...business } = data;
  if (!ownerLogin) return { business, ownerLogin: null };
  const owner = await provisionCustomerLogin(admin, { ...ownerLogin, name: data.name ?? fallbackName });
  return {
    business: { ...business, ownerUid: owner.profile.uid },
    ownerLogin: { login: owner.profile.email, created: owner.created },
  };
}
