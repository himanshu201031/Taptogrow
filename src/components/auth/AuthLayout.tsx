import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { isAdminPath } from '../../lib/validation/auth';

interface AuthLayoutProps {
  mode: 'signin' | 'signup';
  nextPath: string | null;
  children: ReactNode;
}

export function AuthLayout({ mode, nextPath, children }: AuthLayoutProps) {
  const nextQuery = nextPath ? `?next=${encodeURIComponent(nextPath)}` : '';
  const allowSignup = !isAdminPath(nextPath);

  return (
    <div className="min-h-screen bg-[#F9F9F9] text-[#1C1C1C] flex flex-col">
      {/* Top Bar */}
      <header data-enter className="border-b border-[#1C1C1C]/[0.12] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#1C1C1C] font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <img
              src="/logo-mark.png"
              alt=""
              width={28}
              height={28}
              className="size-8 rounded-xl border border-[#1C1C1C]/10 bg-white object-contain p-1.5"
            />
            <span>Taptogrow</span>
          </Link>

          {/* Segmented Mode Switch */}
          {allowSignup && (
            <nav
              aria-label="Authentication mode"
              className="hidden sm:flex items-center gap-1 p-1 bg-[#EDEFEC] border border-[#1C1C1C]/[0.12] rounded-xl"
            >
              <Link
                href={`/login${nextQuery}`}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'signin'
                    ? 'bg-[#E7FF25] text-[#1C1C1C]'
                    : 'text-[#1C1C1C]/65 hover:text-[#1C1C1C]'
                }`}
              >
                Sign In
              </Link>
              <Link
                href={`/signup${nextQuery}`}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-[#E7FF25] text-[#1C1C1C]'
                    : 'text-[#1C1C1C]/65 hover:text-[#1C1C1C]'
                }`}
              >
                Sign Up
              </Link>
            </nav>
          )}

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1C1C1C]/65 hover:text-[#005840] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      {/* Centered auth card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 lg:py-12">
        <div className="w-full max-w-md">
          <section data-enter className="bg-white border border-[#1C1C1C]/[0.12] rounded-3xl p-5 sm:p-8">
            <div>
              {/* Mobile Segmented Switch */}
              {allowSignup && (
                <div className="sm:hidden flex items-center gap-1 p-1 bg-[#EDEFEC] border border-[#1C1C1C]/[0.12] rounded-xl mb-6">
                  <Link
                    href={`/login${nextQuery}`}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'signin'
                        ? 'bg-[#E7FF25] text-[#1C1C1C]'
                        : 'text-[#1C1C1C]/65 hover:text-[#1C1C1C]'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href={`/signup${nextQuery}`}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'signup'
                        ? 'bg-[#E7FF25] text-[#1C1C1C]'
                        : 'text-[#1C1C1C]/65 hover:text-[#1C1C1C]'
                    }`}
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {children}
            </div>

            <div className="mt-8 pt-5 border-t border-[#1C1C1C]/[0.1] flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C1C1C]/45">
              <span>Isolated customer workspaces</span>
              <span aria-hidden="true">·</span>
              <span>Live page editing</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
