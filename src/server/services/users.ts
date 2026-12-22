import crypto from 'node:crypto';
import { and, desc, eq, ne } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { admins, sessions, users } from '../../db/schema.ts';
import type { LoginIdentifier } from '../../lib/validation/auth.ts';
import type { UserRole } from '../../lib/validation/qr.ts';
import { HttpError } from '../errors.ts';
import { hashPassword, verifyPassword } from '../security/password.ts';
import { recordAuditLog } from './audit.ts';

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: UserRole;
  status: 'active' | 'disabled';
  createdAt: Date;
  updatedAt: Date;
  // Account details for the profile screen
  avatarUrl?: string | null;
  loginKind?: 'email' | 'phone';
  hasPassword?: boolean;
  googleLinked?: boolean;
}

export function toProfile(row: typeof users.$inferSelect): UserProfile {
  return {
    id: row.id,
    uid: row.uid,
    email: row.email ?? row.phone ?? '',
    displayName: row.displayName,
    role: 'customer',
    status: row.status === 'disabled' ? 'disabled' : 'active',
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    avatarUrl: row.avatarUrl,
    loginKind: row.email ? 'email' : 'phone',
    hasPassword: Boolean(row.passwordHash),
    googleLinked: Boolean(row.googleSub),
  };
}

export function toAdminProfile(row: typeof admins.$inferSelect): UserProfile {
  return {
    id: row.id,
    uid: row.uid,
    email: row.email,
    displayName: row.displayName,
    role: 'admin',
    status: 'active',
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    avatarUrl: null,
    loginKind: 'email',
    hasPassword: true,
    googleLinked: false,
  };
}

// Well-formed hash that matches no password, so unknown emails cost the same scrypt work as known ones.
const DUMMY_PASSWORD_HASH = `${'00'.repeat(16)}:${'00'.repeat(64)}`;

async function findAdminByEmail(email: string): Promise<typeof admins.$inferSelect | undefined> {
  const [admin] = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
  return admin;
}

async function findUserByIdentifier(
  identifier: LoginIdentifier,
  client: Pick<typeof db, 'select'> = db
): Promise<typeof users.$inferSelect | undefined> {
  const column = identifier.kind === 'email' ? users.email : users.phone;
  const [user] = await client.select().from(users).where(eq(column, identifier.value)).limit(1);
  return user;
}

export async function createPasswordUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<UserProfile> {
  const passwordHash = await hashPassword(input.password);
  try {
    // Admin addresses are reserved: a customer account must never shadow one.
    const inserted = (await findAdminByEmail(input.email))
      ? []
      : await db
          .insert(users)
          .values({ uid: crypto.randomUUID(), email: input.email, displayName: input.name, passwordHash })
          .onConflictDoNothing({ target: users.email })
          .returning();
    if (!inserted[0]) {
      throw new HttpError('An account with this email already exists. Try signing in instead.', 409);
    }
    return toProfile(inserted[0]);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error('Database query failed in createPasswordUser:', error);
    throw new Error('Failed to create user account.', { cause: error });
  }
}

// Admin credentials come from the `admins` table; everyone else is a customer in `users`.
export async function verifyPasswordLogin(
  identifier: LoginIdentifier,
  password: string
): Promise<UserProfile | null> {
  let admin: typeof admins.$inferSelect | undefined;
  let user: typeof users.$inferSelect | undefined;
  try {
    admin = identifier.kind === 'email' ? await findAdminByEmail(identifier.value) : undefined;
    if (!admin) {
      user = await findUserByIdentifier(identifier);
    }
  } catch (error) {
    console.error('Database query failed in verifyPasswordLogin:', error);
    throw new Error('Failed to verify credentials.', { cause: error });
  }
  const storedHash = admin?.passwordHash ?? user?.passwordHash;
  const matches = await verifyPassword(password, storedHash ?? DUMMY_PASSWORD_HASH);
  if (!storedHash || !matches) return null;
  if (!admin && user?.status === 'disabled') {
    throw new HttpError('This account has been disabled. Please contact Taptogrow for help.', 403);
  }
  return admin ? toAdminProfile(admin) : toProfile(user!);
}

// An admin sets up a business owner's login: creates the account, or, if that email or phone already
// has one, resets its password and signs it out everywhere. This is also the only password recovery path.
export async function provisionCustomerLogin(
  admin: UserProfile,
  input: { identifier: LoginIdentifier; password: string; name: string }
): Promise<{ profile: UserProfile; created: boolean }> {
  const { identifier } = input;
  if (identifier.kind === 'email' && (await findAdminByEmail(identifier.value))) {
    throw new HttpError('That email belongs to an admin account and cannot own a business login.', 409);
  }
  const passwordHash = await hashPassword(input.password);
  let result: { row: typeof users.$inferSelect; created: boolean };
  try {
    result = await db.transaction(async (tx) => {
      const existing = await findUserByIdentifier(identifier, tx);
      if (existing) {
        await tx.delete(sessions).where(eq(sessions.userUid, existing.uid));
        const [row] = await tx
          .update(users)
          .set({ passwordHash, updatedAt: new Date() })
          .where(eq(users.id, existing.id))
          .returning();
        return { row, created: false };
      }
      const [row] = await tx
        .insert(users)
        .values({
          uid: crypto.randomUUID(),
          [identifier.kind]: identifier.value,
          displayName: input.name,
          passwordHash,
        })
        .returning();
      return { row, created: true };
    });
  } catch (error) {
    console.error('Database query failed in provisionCustomerLogin:', error);
    throw new Error('Failed to set up the owner login.', { cause: error });
  }
  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: result.created ? 'admin.owner_login_create' : 'admin.owner_login_password_reset',
    targetType: 'user',
    targetId: result.row.uid,
    metadata: { loginKind: identifier.kind },
  });
  return { profile: toProfile(result.row), created: result.created };
}

export async function upsertAdmin(input: {
  email: string;
  password: string;
  name: string | null;
}): Promise<UserProfile> {
  const passwordHash = await hashPassword(input.password);
  const [admin] = await db
    .insert(admins)
    .values({ uid: crypto.randomUUID(), email: input.email, displayName: input.name, passwordHash })
    .onConflictDoUpdate({
      target: admins.email,
      set: { passwordHash, ...(input.name ? { displayName: input.name } : {}), updatedAt: new Date() },
    })
    .returning();
  return toAdminProfile(admin);
}

export async function upsertGoogleUser(identity: {
  sub: string;
  email: string;
  name: string | null;
}): Promise<UserProfile> {
  const email = identity.email.trim().toLowerCase();
  try {
    // Google has verified this address, so a matching `admins` row signs in as that admin.
    const admin = await findAdminByEmail(email);
    if (admin) return toAdminProfile(admin);

    return await db.transaction(async (tx) => {
      const [linked] = await tx.select().from(users).where(eq(users.googleSub, identity.sub)).limit(1);
      if (linked?.status === 'disabled') {
        throw new HttpError('This account has been disabled. Please contact Taptogrow for help.', 403);
      }
      if (linked) {
        if (linked.displayName || !identity.name) return toProfile(linked);
        const [updated] = await tx
          .update(users)
          .set({ displayName: identity.name, updatedAt: new Date() })
          .where(eq(users.id, linked.id))
          .returning();
        return toProfile(updated);
      }

      const [existing] = await tx.select().from(users).where(eq(users.email, email)).limit(1);
      if (existing?.status === 'disabled') {
        throw new HttpError('This account has been disabled. Please contact Taptogrow for help.', 403);
      }
      if (existing) {
        // The password on this account was set without proof of email ownership, so drop it and
        // any sessions it opened before handing the account to the verified Google identity.
        await tx.delete(sessions).where(eq(sessions.userUid, existing.uid));
        const [updated] = await tx
          .update(users)
          .set({
            googleSub: identity.sub,
            passwordHash: null,
            displayName: existing.displayName ?? identity.name,
            updatedAt: new Date(),
          })
          .where(eq(users.id, existing.id))
          .returning();
        return toProfile(updated);
      }

      const [created] = await tx
        .insert(users)
        .values({ uid: crypto.randomUUID(), email, displayName: identity.name, googleSub: identity.sub })
        .returning();
      return toProfile(created);
    });
  } catch (error) {
    if (error instanceof HttpError) throw error;
    console.error('Database query failed in upsertGoogleUser:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export async function getUserByUid(uid: string): Promise<UserProfile | null> {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ? toProfile(rows[0]) : null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Failed to load user profile.', { cause: error });
  }
}

// An admin turns a customer account off or back on. Disabling signs them out everywhere at once.
export async function setUserStatus(
  admin: UserProfile,
  uid: string,
  status: 'active' | 'disabled'
): Promise<UserProfile> {
  const [row] = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
  if (!row) throw new HttpError('User not found.', 404);
  if (status === 'disabled') {
    await db.delete(sessions).where(eq(sessions.userUid, uid));
  }
  const [updated] = await db
    .update(users)
    .set({ status, updatedAt: new Date() })
    .where(eq(users.uid, uid))
    .returning();
  await recordAuditLog({
    actorUid: admin.uid,
    actorEmail: admin.email,
    action: status === 'disabled' ? 'admin.user_disable' : 'admin.user_enable',
    targetType: 'user',
    targetId: uid,
    metadata: { targetEmail: row.email },
  });
  return toProfile(updated);
}

export async function listAllUsers(): Promise<UserProfile[]> {
  try {
    const rows = await db.select().from(users).orderBy(desc(users.createdAt));
    return rows.map((row) => toProfile(row));
  } catch (error) {
    console.error('Database query failed in listAllUsers:', error);
    throw new Error('Failed to list users.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  patch: { displayName?: string; avatarUrl?: string | null }
): Promise<UserProfile | null> {
  try {
    const updated = await db
      .update(users)
      .set({
        ...(patch.displayName !== undefined ? { displayName: patch.displayName } : {}),
        ...(patch.avatarUrl !== undefined ? { avatarUrl: patch.avatarUrl } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.uid, uid))
      .returning();
    return updated[0] ? toProfile(updated[0]) : null;
  } catch (error) {
    console.error('Database query failed in updateUserProfile:', error);
    throw new Error('Failed to update profile.', { cause: error });
  }
}

export async function updateAdminDisplayName(uid: string, displayName: string): Promise<UserProfile | null> {
  try {
    const updated = await db
      .update(admins)
      .set({ displayName, updatedAt: new Date() })
      .where(eq(admins.uid, uid))
      .returning();
    return updated[0] ? toAdminProfile(updated[0]) : null;
  } catch (error) {
    console.error('Database query failed in updateAdminDisplayName:', error);
    throw new Error('Failed to update profile.', { cause: error });
  }
}

// ---- Self-service account changes (profile screen) ----

async function loadAccount(profile: UserProfile) {
  if (profile.role === 'admin') {
    const [admin] = await db.select().from(admins).where(eq(admins.uid, profile.uid)).limit(1);
    return admin ? { kind: 'admin' as const, row: admin, passwordHash: admin.passwordHash as string | null } : null;
  }
  const [user] = await db.select().from(users).where(eq(users.uid, profile.uid)).limit(1);
  return user ? { kind: 'user' as const, row: user, passwordHash: user.passwordHash } : null;
}

// Changes the signed-in account's password. An account that already has one must prove it knows it.
// Every existing session is ended; the caller issues a fresh one for the current browser.
export async function changeOwnPassword(
  profile: UserProfile,
  input: { currentPassword?: string; newPassword: string }
): Promise<void> {
  const account = await loadAccount(profile);
  if (!account) throw new HttpError('Account not found.', 404);

  if (account.passwordHash) {
    const matches = await verifyPassword(input.currentPassword ?? '', account.passwordHash);
    if (!matches) throw new HttpError('Your current password is not correct.', 403);
    if (input.currentPassword === input.newPassword) {
      throw new HttpError('Choose a new password that is different from the current one.', 400);
    }
  }

  const passwordHash = await hashPassword(input.newPassword);
  await db.transaction(async (tx) => {
    if (account.kind === 'admin') {
      await tx.update(admins).set({ passwordHash, updatedAt: new Date() }).where(eq(admins.uid, profile.uid));
    } else {
      await tx.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.uid, profile.uid));
    }
    await tx.delete(sessions).where(eq(sessions.userUid, profile.uid));
  });

  await recordAuditLog({
    actorUid: profile.uid,
    actorEmail: profile.email,
    action: account.passwordHash ? 'account.password_change' : 'account.password_set',
    targetType: 'user',
    targetId: profile.uid,
    metadata: {},
  });
}

// Changes the email a customer signs in with. Needs the current password, and the address
// must not belong to another customer or to an admin.
export async function changeOwnEmail(
  profile: UserProfile,
  input: { email: string; currentPassword: string }
): Promise<UserProfile> {
  if (profile.role === 'admin') {
    throw new HttpError('Admin sign-in emails are managed with the admin:create script.', 403);
  }
  const account = await loadAccount(profile);
  if (!account || account.kind !== 'user') throw new HttpError('Account not found.', 404);
  const user = account.row;

  if (user.googleSub) {
    throw new HttpError('This account signs in with Google, so its email follows your Google account.', 400);
  }
  if (!user.passwordHash || !(await verifyPassword(input.currentPassword, user.passwordHash))) {
    throw new HttpError('Your current password is not correct.', 403);
  }
  if (user.email === input.email) {
    throw new HttpError('That is already your email address.', 400);
  }

  const taken =
    (await findAdminByEmail(input.email)) ||
    (
      await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.email, input.email), ne(users.uid, profile.uid)))
        .limit(1)
    )[0];
  if (taken) {
    throw new HttpError('That email is already used by another account.', 409);
  }

  let updated: typeof users.$inferSelect | undefined;
  try {
    [updated] = await db
      .update(users)
      .set({ email: input.email, updatedAt: new Date() })
      .where(eq(users.uid, profile.uid))
      .returning();
  } catch (error) {
    // Unique index: someone took the address between the check and the update
    console.error('Database query failed in changeOwnEmail:', error);
    throw new HttpError('That email is already used by another account.', 409);
  }
  if (!updated) throw new HttpError('Account not found.', 404);

  await recordAuditLog({
    actorUid: profile.uid,
    actorEmail: input.email,
    action: 'account.email_change',
    targetType: 'user',
    targetId: profile.uid,
    metadata: { previous: user.email ?? user.phone ?? null },
  });
  return toProfile(updated);
}
