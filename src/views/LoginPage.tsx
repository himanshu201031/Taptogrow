'use client';

import { Eye, EyeOff, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthLayout } from '../components/auth/AuthLayout.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { isAdminPath, parseLoginIdentifier } from '../lib/validation/auth.ts';

export function LoginPage({ nextPath, initialError }: { nextPath: string | null; initialError: string | null }) {
  const { profile, loading, signInWithGoogle, signInWithEmail } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailTouched, setEmailTouched] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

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
  const emailValid = parseLoginIdentifier(trimmedEmail) !== null;
  const emailFormatError =
    emailTouched && trimmedEmail.length > 0 && !emailValid
      ? 'Enter a valid email address or phone number.'
      : null;

  const routeAfterAuth = (role: string) => {
    if (nextPath && nextPath.startsWith('/')) {
      router.replace(nextPath);
    } else {
      router.replace(role === 'admin' ? '/admin' : '/dashboard');
    }
  };

  const handleEmailSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setEmailTouched(true);
    setError(null);

    if (!emailValid) {
      setError('Please enter a valid email address or phone number before signing in.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSigningIn(true);
    try {
      const synced = await signInWithEmail(trimmedEmail, password);
      if (synced) {
        routeAfterAuth(synced.role);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleGoogleSignIn = () => {
    setGoogleLoading(true);
    setError(null);
    signInWithGoogle(nextPath);
  };

  return (
    <AuthLayout mode="signin" nextPath={nextPath}>
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1C1C]">
          Welcome back
        </h1>
        <p className="text-sm text-[#1C1C1C]/60 mt-2 leading-relaxed">
          Sign in to edit your shop page, its links, and the design of each QR stand.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 text-sm text-[#B0185A] bg-[#FCE6EF] border border-[#B0185A]/35 rounded-xl px-4 py-3"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleEmailSignIn} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="signin-email"
              className="block text-xs font-semibold tracking-wide text-[#1C1C1C]/70 mb-1.5"
            >
              Email or phone
            </label>
            <input
              id="signin-email"
              type="text"
              inputMode="email"
              autoComplete="username"
              value={email}
              onBlur={() => {
                if (email.trim()) setEmailTouched(true);
              }}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com or 98765 43210"
              className={`w-full h-12 px-4 rounded-xl bg-[#EDEFEC] text-sm text-[#1C1C1C] placeholder:text-[#1C1C1C]/35 border transition-colors focus:outline-none ${
                emailFormatError
                  ? 'border-[#B0185A] focus:border-[#B0185A]'
                  : 'border-[#1C1C1C]/[0.14] focus:border-[#005840]'
              }`}
            />
            {emailFormatError && (
              <p className="mt-1.5 text-xs font-medium text-[#B0185A]">{emailFormatError}</p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="signin-password"
                className="block text-xs font-semibold tracking-wide text-[#1C1C1C]/70"
              >
                Password
              </label>
            </div>
            <div className="relative">
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          </div>

          <button
            type="submit"
            disabled={signingIn || googleLoading || loading}
            className="w-full h-12 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold text-[#1C1C1C] bg-[#E7FF25] hover:bg-[#D6EE1B] disabled:opacity-50 rounded-xl transition-colors"
          >
            {signingIn ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <Mail className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{signingIn ? 'Signing in…' : 'Sign in'}</span>
          </button>
        </form>

        <div className="relative my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/[0.12]" />
          <span className="text-xs font-medium text-[#1C1C1C]/45">or</span>
          <div className="h-px flex-1 bg-white/[0.12]" />
        </div>

        <button
          type="button"
          disabled={signingIn || googleLoading || loading}
          onClick={handleGoogleSignIn}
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
          By signing in you agree to our{' '}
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

        {!isAdminPath(nextPath) && (
          <p className="mt-6 text-center text-sm text-[#1C1C1C]/60">
            New to Taptogrow?{' '}
            <Link
              href={`/signup${nextQuery}`}
              className="font-semibold text-[#005840] hover:underline"
            >
              Create an account
            </Link>
          </p>
        )}
      </div>
    </AuthLayout>
  );
}
