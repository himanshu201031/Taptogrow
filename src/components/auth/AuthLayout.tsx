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
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-white/[0.12] bg-[#070709]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white font-display text-lg font-bold tracking-tight whitespace-nowrap shrink-0"
          >
            <svg
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="size-6 text-[#68EF3F]"
            >
              <rect
                x="2"
                y="2"
                width="9.5"
                height="9.5"
                rx="2"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <rect x="5.2" y="5.2" width="3.1" height="3.1" rx="0.6" fill="currentColor" />
              <rect
                x="16.5"
                y="2"
                width="9.5"
                height="9.5"
                rx="2"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <rect x="19.7" y="5.2" width="3.1" height="3.1" rx="0.6" fill="currentColor" />
              <rect
                x="2"
                y="16.5"
                width="9.5"
                height="9.5"
                rx="2"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <rect x="5.2" y="19.7" width="3.1" height="3.1" rx="0.6" fill="currentColor" />
              <path
                d="M16.5 16.5h4.5v4.5h-4.5zM22.5 16.5H26v3.5h-3.5zM16.5 22.5H20V26h-3.5zM22 22h4v4h-4z"
                fill="currentColor"
              />
            </svg>
            <span>FolioQR</span>
          </Link>

          {/* Segmented Mode Switch */}
          {allowSignup && (
            <nav
              aria-label="Authentication mode"
              className="hidden sm:flex items-center gap-1 p-1 bg-[#141418] border border-white/[0.12] rounded-xl"
            >
              <Link
                href={`/login${nextQuery}`}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'signin'
                    ? 'bg-[#68EF3F] text-[#0B0B0C]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Sign In
              </Link>
              <Link
                href={`/signup${nextQuery}`}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  mode === 'signup'
                    ? 'bg-[#68EF3F] text-[#0B0B0C]'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Sign Up
              </Link>
            </nav>
          )}

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-[#68EF3F] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      {/* Centered auth card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8 lg:py-12">
        <div className="w-full max-w-md">
          <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-5 sm:p-8">
            <div>
              {/* Mobile Segmented Switch */}
              {allowSignup && (
                <div className="sm:hidden flex items-center gap-1 p-1 bg-[#141418] border border-white/[0.12] rounded-xl mb-6">
                  <Link
                    href={`/login${nextQuery}`}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'signin'
                        ? 'bg-[#68EF3F] text-[#0B0B0C]'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href={`/signup${nextQuery}`}
                    className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-colors ${
                      mode === 'signup'
                        ? 'bg-[#68EF3F] text-[#0B0B0C]'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    Sign Up
                  </Link>
                </div>
              )}

              {children}
            </div>

            <div className="mt-8 pt-5 border-t border-white/[0.1] flex flex-wrap items-center justify-between gap-2 text-xs text-white/45">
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
