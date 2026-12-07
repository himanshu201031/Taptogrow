'use client';

import { ImagePlus, KeyRound, Loader2, Mail, Trash2, UserRound } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { apiFetch } from '../../lib/api.ts';
import { shrinkImageFile } from '../../lib/pageDesign.ts';
import { AVATAR_MAX_CHARS, PASSWORD_MIN_LENGTH } from '../../lib/validation/auth.ts';

const INPUT_CLASS =
  'w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]';
const READONLY_CLASS =
  'w-full px-3 py-2 text-sm bg-white/[0.04] border border-white/[0.10] rounded-xl text-white/60';
const LABEL_CLASS = 'block text-xs font-medium text-white/75 mb-1.5';
const PRIMARY_BUTTON =
  'inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl';

interface Feedback {
  kind: 'ok' | 'error';
  text: string;
}

function FeedbackBanner({ feedback }: { feedback: Feedback | null }) {
  if (!feedback) return null;
  return feedback.kind === 'ok' ? (
    <div role="status" className="text-sm text-[#58B58C] bg-[#0F241B] border border-[#58B58C]/35 rounded-2xl px-3.5 py-2.5">
      {feedback.text}
    </div>
  ) : (
    <div role="alert" className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-3.5 py-2.5">
      {feedback.text}
    </div>
  );
}

function Card(props: { icon: ReactNode; title: string; description: string; children: ReactNode }) {
  return (
    <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
      <div className="flex items-start gap-3 pb-4 border-b border-white/[0.10]">
        <span className="mt-0.5 text-[#68EF3F]">{props.icon}</span>
        <div>
          <h2 className="text-base font-semibold text-white">{props.title}</h2>
          <p className="text-xs text-white/60 mt-1">{props.description}</p>
        </div>
      </div>
      <div className="mt-5">{props.children}</div>
    </section>
  );
}

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

export function CustomerProfilePage({
  mode = 'customer',
}: {
  mode?: 'customer' | 'admin';
}) {
  const { profile, refreshProfile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const signsInWithPhone = profile?.loginKind === 'phone';
  const hasPassword = profile?.hasPassword !== false;

  // Name and picture
  const [displayName, setDisplayName] = useState(profile?.displayName ?? '');
  const [savingName, setSavingName] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<Feedback | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Email
  const [newEmail, setNewEmail] = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailFeedback, setEmailFeedback] = useState<Feedback | null>(null);

  // Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<Feedback | null>(null);

  useEffect(() => {
    setDisplayName(profile?.displayName ?? '');
  }, [profile?.displayName]);

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    setProfileFeedback(null);
    try {
      await apiFetch('/api/me', { method: 'PATCH', body: JSON.stringify({ displayName: displayName.trim() }) });
      await refreshProfile();
      setProfileFeedback({ kind: 'ok', text: 'Name updated.' });
    } catch (err) {
      setProfileFeedback({ kind: 'error', text: errorText(err, 'Unable to update your name.') });
    } finally {
      setSavingName(false);
    }
  };

  const saveAvatar = async (avatarUrl: string | null, okText: string) => {
    await apiFetch('/api/me', { method: 'PATCH', body: JSON.stringify({ avatarUrl }) });
    await refreshProfile();
    setProfileFeedback({ kind: 'ok', text: okText });
  };

  const handleAvatarFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setAvatarBusy(true);
    setProfileFeedback(null);
    try {
      await saveAvatar(await shrinkImageFile(file, 192, AVATAR_MAX_CHARS), 'Picture updated.');
    } catch (err) {
      setProfileFeedback({ kind: 'error', text: errorText(err, 'Unable to use that picture.') });
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarBusy(true);
    setProfileFeedback(null);
    try {
      await saveAvatar(null, 'Picture removed.');
    } catch (err) {
      setProfileFeedback({ kind: 'error', text: errorText(err, 'Unable to remove the picture.') });
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleChangeEmail = async (e: FormEvent) => {
    e.preventDefault();
    setSavingEmail(true);
    setEmailFeedback(null);
    try {
      await apiFetch('/api/me/email', {
        method: 'POST',
        body: JSON.stringify({ email: newEmail.trim(), currentPassword: emailPassword }),
      });
      await refreshProfile();
      setNewEmail('');
      setEmailPassword('');
      setEmailFeedback({ kind: 'ok', text: 'Email updated. Use the new address next time you sign in.' });
    } catch (err) {
      setEmailFeedback({ kind: 'error', text: errorText(err, 'Unable to change your email.') });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ kind: 'error', text: 'The two new passwords do not match.' });
      return;
    }
    setSavingPassword(true);
    setPasswordFeedback(null);
    try {
      await apiFetch('/api/me/password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword: hasPassword ? currentPassword : undefined, newPassword }),
      });
      await refreshProfile();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        kind: 'ok',
        text: 'Password changed. Other devices have been signed out; you stay signed in here.',
      });
    } catch (err) {
      setPasswordFeedback({ kind: 'error', text: errorText(err, 'Unable to change your password.') });
    } finally {
      setSavingPassword(false);
    }
  };

  const initial = (profile?.displayName || profile?.email || '?').trim().charAt(0).toUpperCase();

  return (
    <WorkspaceShell mode={mode} breadcrumb={`${mode === 'admin' ? 'Admin' : 'Dashboard'} / Profile`}>
      <div className="max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card
          icon={<UserRound className="w-4 h-4" aria-hidden="true" />}
          title="Your Profile"
          description="Your name and picture, shown in the sidebar."
        >
          <div className="space-y-5">
            <FeedbackBanner feedback={profileFeedback} />

            {!isAdmin && (
              <div className="flex flex-wrap items-center gap-4">
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="Your profile picture"
                    className="size-20 rounded-full object-cover border border-white/[0.14]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="grid size-20 place-items-center rounded-full bg-white/[0.08] border border-white/[0.14] text-2xl font-semibold text-white"
                  >
                    {initial}
                  </span>
                )}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={avatarBusy}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] disabled:opacity-50 rounded-xl"
                    >
                      {avatarBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{profile?.avatarUrl ? 'Change Picture' : 'Upload Picture'}</span>
                    </button>
                    {profile?.avatarUrl && (
                      <button
                        type="button"
                        disabled={avatarBusy}
                        onClick={handleRemoveAvatar}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white/70 hover:text-white disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-white/50">PNG, JPEG or WebP. It is resized for you.</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarFile}
                    className="sr-only"
                    aria-label="Upload profile picture"
                  />
                </div>
              </div>
            )}

            <form onSubmit={handleSaveName} className="space-y-4">
              <div>
                <label htmlFor="profile-name" className={LABEL_CLASS}>
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={100}
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your name or business name"
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <span className={LABEL_CLASS}>Account Type</span>
                <div className={READONLY_CLASS}>{isAdmin ? 'Administrator' : 'Shop owner'}</div>
              </div>
              <button type="submit" disabled={savingName} className={PRIMARY_BUTTON}>
                {savingName && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Name</span>
              </button>
            </form>
          </div>
        </Card>

        <Card
          icon={<Mail className="w-4 h-4" aria-hidden="true" />}
          title="Sign-in Email"
          description={
            signsInWithPhone
              ? 'You currently sign in with your phone number. Add an email to sign in with it instead.'
              : 'The email you use to sign in.'
          }
        >
          <div className="space-y-4">
            <FeedbackBanner feedback={emailFeedback} />
            <div>
              <span className={LABEL_CLASS}>{signsInWithPhone ? 'Current sign-in (phone)' : 'Current email'}</span>
              <div className={`${READONLY_CLASS} break-all`}>{profile?.email || '—'}</div>
            </div>

            {isAdmin ? (
              <p className="text-xs text-white/55">
                Administrator emails are managed outside the app, with the admin setup command.
              </p>
            ) : profile?.googleLinked ? (
              <p className="text-xs text-white/55">
                This account signs in with Google, so its email follows your Google account.
              </p>
            ) : !hasPassword ? (
              <p className="text-xs text-white/55">Set a password below first, then you can change your email.</p>
            ) : (
              <form onSubmit={handleChangeEmail} className="space-y-4">
                <div>
                  <label htmlFor="profile-new-email" className={LABEL_CLASS}>
                    New email
                  </label>
                  <input
                    id="profile-new-email"
                    name="new-email"
                    type="email"
                    required
                    autoComplete="off"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="profile-email-password" className={LABEL_CLASS}>
                    Current password, to confirm it is you
                  </label>
                  <input
                    id="profile-email-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={emailPassword}
                    onChange={(e) => setEmailPassword(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <button type="submit" disabled={savingEmail} className={PRIMARY_BUTTON}>
                  {savingEmail && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{signsInWithPhone ? 'Add Email' : 'Change Email'}</span>
                </button>
              </form>
            )}
          </div>
        </Card>

        <Card
          icon={<KeyRound className="w-4 h-4" aria-hidden="true" />}
          title="Password"
          description={
            hasPassword
              ? 'Change the password you sign in with. Other devices are signed out when you do.'
              : 'This account has no password yet. Set one to sign in with your email as well.'
          }
        >
          <form onSubmit={handleChangePassword} className="space-y-4">
            <FeedbackBanner feedback={passwordFeedback} />
            {hasPassword && (
              <div>
                <label htmlFor="profile-current-password" className={LABEL_CLASS}>
                  Current password
                </label>
                <input
                  id="profile-current-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="profile-new-password" className={LABEL_CLASS}>
                  New password
                </label>
                <input
                  id="profile-new-password"
                  type="password"
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="profile-confirm-password" className={LABEL_CLASS}>
                  New password again
                </label>
                <input
                  id="profile-confirm-password"
                  type="password"
                  required
                  minLength={PASSWORD_MIN_LENGTH}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <p className="text-xs text-white/50">At least {PASSWORD_MIN_LENGTH} characters.</p>
            <button type="submit" disabled={savingPassword} className={PRIMARY_BUTTON}>
              {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{hasPassword ? 'Change Password' : 'Set Password'}</span>
            </button>
          </form>
        </Card>
      </div>
    </WorkspaceShell>
  );
}
