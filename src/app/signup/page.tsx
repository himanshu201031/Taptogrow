import { redirect } from 'next/navigation';
import { publicPageMetadata } from '@/lib/seo.ts';
import { isAdminPath, safeNextPath } from '@/lib/validation/auth.ts';
import { SignUpPage } from '@/views/SignUpPage.tsx';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const single = (value: string | string[] | undefined) => (typeof value === 'string' ? value : null);

export const metadata = publicPageMetadata({
  title: 'Create Account',
  description:
    'Create a Taptogrow account to set up your shop page, edit its links and design, and track every scan from one dashboard.',
  path: '/signup',
});

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const nextPath = safeNextPath(single((await searchParams).next));
  // The admin console has no self-service registration.
  if (isAdminPath(nextPath)) {
    redirect(`/login?next=${encodeURIComponent(nextPath!)}`);
  }
  return <SignUpPage nextPath={nextPath} />;
}
