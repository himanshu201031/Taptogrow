'use client';

import { Check, Eye, EyeOff, Loader2, ShieldCheck, UserPlus } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '../components/auth/AuthLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { PASSWORD_MIN_LENGTH } from '../lib/validation/auth.ts';

function isValidEmailFormat(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function SignUpPage({ nextPath }: { nextPath: string | null }) {
  const { profile, loading, signInWithGoogle, signUpWithEmail } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [signingUp, setSigningUp] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nextQuery = nextPath ? `?next=${encodeURIComponent(nextPath)}` : '';

  useEffect(() => {
    if (!loading && profile) {
      if (nextPath && nextPath.startsWith('/')) {
        router.replace(nextPath);
      } else {
        router.replace(profile.role === 'admin' ? '/admin' : '/dashboard');
      }
    }
  }, [loading, profile, router, nextPath]);

  const trimmedEmail = email.trim();
  const emailValid = trimmedEmail.length > 0 && isValidEmailFormat(trimmedEmail);
  const emailFormatError =
    emailTouched && trimmedEmail.length > 0 && !emailValid
      ? 'Hmm, that email looks incomplete (e.g. name@company.com).'
      : null;

  const passwordStrengthPct = Math.min(100, Math.round((password.length / 9) * 100));
  const passwordStrengthLabel =
    password.length === 0
      ? 'Use 8+ characters'
      : password.length < 4
        ? 'Weak'
        : password.length < 8
          ? 'Getting stronger'
          : 'Strong password';

  const routeAfterAuth = (role: string) => {
    if (nextPath && nextPath.startsWith('/')) {
      router.replace(nextPath);
    } else {
      router.replace(role === 'admin' ? '/admin' : '/dashboard');
    }
  };

  const handleEmailSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    setError(null);

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!emailValid) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(`Please choose a password with at least ${PASSWORD_MIN_LENGTH} characters.`);
      return;
    }

    setSigningUp(true);
    try {
      const synced = await signUpWithEmail(name.trim(), trimmedEmail, password);
      if (synced) {
        setTimeout(() => routeAfterAuth(synced.role), 600);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account right now.');
    } finally {
      setSigningUp(false);
    }
  };

  const handleGoogleSignUp = () => {
    setGoogleLoading(true);
    setError(null);
    signInWithGoogle(nextPath);
  };

  return (
    <AuthLayout mode="signup" nextPath={nextPath}>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1C1C]">
          Create your account
        </h1>
        <p className="text-sm text-[#1C1C1C]/60 mt-2 leading-relaxed">
          Set up your shop page, edit its links and design, and follow every scan of your QR stands.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 text-sm text-[#B0185A] bg-[#FCE6EF] border border-[#B0185A]/35 rounded-xl px-4 py-3"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleEmailSignUp} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="signup-name"
              className="block text-xs font-semibold tracking-wide text-[#1C1C1C]/70 mb-1.5"
            >
              Name
            </label>
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full h-12 px-4 rounded-xl bg-[#EDEFEC] text-sm text-[#1C1C1C] placeholder:text-[#1C1C1C]/35 border border-[#1C1C1C]/[0.14] transition-colors focus:outline-none focus:border-[#005840]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block text-xs font-semibold tracking-wide text-[#1C1C1C]/70 mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                value={email}
                onBlur={() => {
                  if (email.trim()) setEmailTouched(true);
                }}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className={`w-full h-12 pl-4 pr-11 rounded-xl bg-[#EDEFEC] text-sm text-[#1C1C1C] placeholder:text-[#1C1C1C]/35 border transition-colors focus:outline-none ${
                  emailFormatError
                    ? 'border-[#B0185A] focus:border-[#B0185A]'
                    : 'border-[#1C1C1C]/[0.14] focus:border-[#005840]'
                }`}
              />
              {emailValid && (
                <span
                  aria-label="Valid email"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 size-6 rounded-full bg-[#005840] text-[#1C1C1C] grid place-items-center"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                </span>
              )}
            </div>
            {emailFormatError && (
              <p className="mt-1.5 text-xs font-medium text-[#B0185A]">{emailFormatError}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="signup-password"
                className="block text-xs font-semibold tracking-wide text-[#1C1C1C]/70"
              >
                Password
              </label>
              <span
                className={`text-[11px] font-medium ${
                  password.length === 0
                    ? 'text-[#1C1C1C]/45'
                    : password.length < 4
                      ? 'text-[#FFB37A]'
                      : 'text-[#005840]'
                }`}
              >
                {passwordStrengthLabel}
              </span>
            </div>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8+ characters"
                className="w-full h-12 pl-4 pr-11 rounded-xl bg-[#EDEFEC] text-sm text-[#1C1C1C] placeholder:text-[#1C1C1C]/35 border border-[#1C1C1C]/[0.14] transition-colors focus:outline-none focus:border-[#005840]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#1C1C1C]/50 hover:text-[#1C1C1C] transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {/* Password Strength Bar */}
            <div className="mt-2 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className={`h-full origin-left rounded-full transition-transform duration-200 ${
                  password.length < 4 ? 'bg-[#FFB37A]' : 'bg-[#005840]'
                }`}
                style={{ transform: `scaleX(${passwordStrengthPct / 100})` }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={signingUp || googleLoading || loading}
            className="w-full h-12 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-[#1C1C1C] bg-[#E7FF25] hover:bg-[#D6EE1B] disabled:opacity-50 rounded-xl transition-colors"
          >
            {signingUp ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <UserPlus className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{signingUp ? 'Creating account…' : 'Create account'}</span>
          </button>
        </form>

        <div className="relative my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/[0.12]" />
          <span className="text-xs font-medium text-[#1C1C1C]/45">or</span>
          <div className="h-px flex-1 bg-white/[0.12]" />
        </div>

        <button
          type="button"
          disabled={signingUp || googleLoading || loading}
          onClick={handleGoogleSignUp}
          className="w-full h-12 inline-flex items-center justify-center gap-2.5 px-4 text-sm font-semibold text-[#1C1C1C] bg-white/[0.06] hover:bg-white/[0.12] border border-[#1C1C1C]/[0.14] disabled:opacity-50 rounded-xl transition-colors"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#005840]" aria-hidden="true" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-[#005840]" aria-hidden="true" />
          )}
          <span>{googleLoading ? 'Connecting Google…' : 'Continue with Google'}</span>
        </button>

        <p className="mt-5 text-center text-xs leading-5 text-[#1C1C1C]/55">
          By creating an account you agree to our{' '}
          <Link
            href="/terms"
            className="font-medium text-[#005840] underline-offset-2 hover:underline"
          >
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link
            href="/privacy"
            className="font-medium text-[#005840] underline-offset-2 hover:underline"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-6 text-center text-sm text-[#1C1C1C]/60">
          Already a member?{' '}
          <Link
            href={`/login${nextQuery}`}
            className="font-semibold text-[#005840] hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
