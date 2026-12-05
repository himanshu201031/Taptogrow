import type { Metadata } from 'next';
import { privatePageMetadata } from '@/lib/seo.ts';
import { ReviewChoicePage } from '@/views/ReviewChoicePage.tsx';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return privatePageMetadata({
    title: 'Google Review Assistant',
    description: 'Write your Google review directly or get AI drafting assistance.',
    path: `/review/${encodeURIComponent(code)}`,
  });
}

export default function Page() {
  return <ReviewChoicePage />;
}
