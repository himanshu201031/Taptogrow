import { publicPageMetadata } from '@/lib/seo.ts';
import { AUTH_REDIRECT_ERRORS, safeNextPath } from '@/lib/validation/auth.ts';
import { LoginPage } from '@/views/LoginPage.tsx';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const single = (value: string | string[] | undefined) => (typeof value === 'string' ? value : null);

export const metadata = publicPageMetadata({
  title: 'Sign In',
  description:
    'Sign in to Taptogrow to edit your shop page, its links and each box page design, and track scans for every QR and NFC box.',
  path: '/login',
});

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { next, error } = await searchParams;
  return (
    <LoginPage
      nextPath={safeNextPath(single(next))}
      initialError={AUTH_REDIRECT_ERRORS[single(error) ?? ''] ?? null}
    />
  );
}
