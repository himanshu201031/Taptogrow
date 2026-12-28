import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { SmartHubView } from '@/components/shop/SmartHubView.tsx';
import { privatePageMetadata } from '@/lib/seo.ts';
import { getPublicSmartHubByCode, type PublicSmartHubPayload } from '@/server/services/smart-hub.ts';

const loadHub = cache(async (code: string): Promise<PublicSmartHubPayload> => {
  try {
    return await getPublicSmartHubByCode(code);
  } catch {
    return {
      found: false,
      publicCode: code.trim().toUpperCase(),
      status: 'not_found',
      business: null,
      links: [],
      googleReviewUrl: null,
      tags: [],
    };
  }
});

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const hub = await loadHub(code);
  return privatePageMetadata({
    title: hub.business ? `${hub.business.name} · Smart Hub` : 'Business Smart Hub',
    description:
      hub.business?.description ||
      'Verified dynamic QR business smart hub and link directory.',
    path: `/q/${encodeURIComponent(code)}`,
  });
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const hub = await loadHub(code);
  if (hub.targetUrl) {
    redirect(hub.targetUrl);
  }
  return <SmartHubView hub={hub} />;
}
