import type { Metadata } from 'next';
import { cache } from 'react';
import { privatePageMetadata } from '@/lib/seo.ts';
import { ReviewChoicePage } from '@/views/ReviewChoicePage.tsx';
import { getPublicSmartHubByCode, type PublicSmartHubPayload } from '@/server/services/smart-hub.ts';

const loadHub = cache(async (code: string): Promise<PublicSmartHubPayload | null> => {
  try {
    return await getPublicSmartHubByCode(code);
  } catch {
    return null;
  }
});

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const hub = await loadHub(code);
  return privatePageMetadata({
    title: hub?.business ? `${hub.business.name} · Google Review` : 'Google Review Assistant',
    description: 'Write your Google review directly or get AI drafting assistance.',
    path: `/review/${encodeURIComponent(code)}`,
  });
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const hub = await loadHub(code);
  return <ReviewChoicePage initialHub={hub} />;
}
