import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;

const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email('Please enter a valid email address.'));

const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`)
  .max(200);

export const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(100),
  email: emailSchema,
  password: passwordSchema,
});

export type LoginIdentifier = { kind: 'email' | 'phone'; value: string };

// Accounts sign in with an email address or a phone number. Phone numbers are reduced to bare digits
// (no spaces, leading zero or +91) so the same number matches however it is typed.
export function parseLoginIdentifier(raw: string): LoginIdentifier | null {
  const trimmed = raw.trim();
  if (trimmed.includes('@')) {
    const email = emailSchema.safeParse(trimmed);
    return email.success ? { kind: 'email', value: email.data } : null;
  }
  if (/[^0-9+() .-]/.test(trimmed)) return null;
  let digits = trimmed.replace(/[^0-9]/g, '').replace(/^0+/, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  return digits.length >= 10 && digits.length <= 15 ? { kind: 'phone', value: digits } : null;
}

const identifierSchema = z
  .string()
  .max(254)
  .transform((raw, ctx) => {
    const identifier = parseLoginIdentifier(raw);
    if (!identifier) {
      ctx.addIssue({ code: 'custom', message: 'Enter a valid email address or phone number.' });
      return z.NEVER;
    }
    return identifier;
  });

export const loginSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, 'Please enter your password.').max(200),
});

// A small profile picture uploaded from the browser (shrunk there first). Raster only.
export const AVATAR_MAX_CHARS = 60_000;
export const profileAvatarSchema = z
  .string()
  .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, 'Only PNG, JPEG or WebP pictures are allowed.')
  .max(AVATAR_MAX_CHARS, 'That picture is too large. Try a smaller one.');

export const updateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1, 'Please enter your name.').max(100).optional(),
    avatarUrl: profileAvatarSchema.nullable().optional(),
  })
  .refine((data) => data.displayName !== undefined || data.avatarUrl !== undefined, 'Nothing to update.');

export const changePasswordSchema = z.object({
  currentPassword: z.string().max(200).optional(),
  newPassword: passwordSchema,
});

export const changeEmailSchema = z.object({
  email: emailSchema,
  currentPassword: z.string().min(1, 'Enter your current password to confirm.').max(200),
});

// Login an admin sets up for a business owner: where they sign in from, and a starting password.
export const ownerLoginSchema = z.object({
  identifier: identifierSchema,
  password: passwordSchema,
});

export const AUTH_REDIRECT_ERRORS: Record<string, string> = {
  google_unavailable: 'Google sign-in is not configured yet. Use your email and password instead.',
  google_cancelled: 'Google sign-in was cancelled.',
  google_unverified: 'Your Google account email is not verified.',
  google_failed: 'Google sign-in failed. Please try again.',
};

// Only same-site paths are allowed as post-login destinations ("//host" and "/\host" leave the site).
export function safeNextPath(raw: string | null | undefined): string | null {
  if (!raw || raw[0] !== '/' || raw[1] === '/' || raw[1] === '\\') return null;
  return raw;
}

// The admin console has no self-service registration, so sign-up is hidden on the way to it.
export function isAdminPath(path: string | null | undefined): boolean {
  return path === '/admin' || Boolean(path?.startsWith('/admin/'));
}
