import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { recordCustomUrlHit, resolveCustomUrl } from '@/server/services/custom-urls.ts';
import { getPublicBusinessHub } from '@/server/services/smart-hub.ts';
import { CustomUrlPage } from './CustomUrlPage.tsx';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const row = await resolveCustomUrl(slug);
  return {
    title: row?.kind === 'page' ? 'Business Page — FolioQR' : 'FolioQR Link',
    robots: { index: false, follow: false },
  };
}

// Public read side of a FolioQR custom URL: redirect kind bounces to the stored external URL,
// page kind renders the owner's Smart Hub. Only the authenticated owner can change either.
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const row = await resolveCustomUrl(slug);
  if (!row) notFound();
  await recordCustomUrlHit(row.id);

  if (row.kind === 'redirect') {
    if (!row.targetUrl) notFound();
    redirect(row.targetUrl);
  }

  const hub = row.businessId != null ? await getPublicBusinessHub(row.businessId) : null;
  if (!hub) notFound();
  return <CustomUrlPage hub={hub} />;
}
