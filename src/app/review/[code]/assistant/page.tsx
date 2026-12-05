import type { Metadata } from 'next';
import { privatePageMetadata } from '@/lib/seo.ts';
import { ReviewAssistantPage } from '@/views/ReviewAssistantPage.tsx';

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return privatePageMetadata({
    title: 'Google Review Assistant',
    description: 'Write your Google review directly or get AI drafting assistance.',
    path: `/review/${encodeURIComponent(code)}/assistant`,
  });
}

export default function Page() {
  return <ReviewAssistantPage />;
}
