import type { Metadata } from 'next';
import { privatePageMetadata } from '@/lib/seo.ts';
import { PublicResolverPage } from '@/views/PublicResolverPage.tsx';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return privatePageMetadata({
    title: 'Activate QR Code',
    description: 'Activate your printed FolioQR card and bind its live HTTPS destination.',
    path: `/activate/${encodeURIComponent(code)}`,
  });
}

export default function Page() {
  return <PublicResolverPage />;
}
