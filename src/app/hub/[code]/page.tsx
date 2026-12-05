import type { Metadata } from 'next';
import { privatePageMetadata } from '@/lib/seo.ts';
import { SmartHubPage } from '@/views/SmartHubPage.tsx';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return privatePageMetadata({
    title: 'Business Smart Hub',
    description: 'Verified dynamic QR business smart hub and link directory.',
    path: `/hub/${encodeURIComponent(code)}`,
  });
}

export default function Page() {
  return <SmartHubPage />;
}
