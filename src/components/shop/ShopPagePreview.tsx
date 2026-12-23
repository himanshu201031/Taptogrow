'use client';

import { ExternalLink, Smartphone } from 'lucide-react';
import type { PublicSmartHubDto } from '../../types/domain.ts';
import { SmartHubView } from './SmartHubView.tsx';

export function ShopPagePreview({
  hub,
  liveHref,
  isPublished,
}: {
  hub: PublicSmartHubDto;
  liveHref?: string;
  isPublished: boolean;
}) {
  return (
    <aside className="space-y-3 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Smartphone className="h-4 w-4 text-[#68EF3F]" aria-hidden="true" />
          <span>What customers see</span>
        </div>
        {liveHref && (
          <a
            href={liveHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline"
          >
            <span>Open live page</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
      <SmartHubView hub={hub} embeddedPreview showPreviewBanner={false} />
      <p className="px-1 text-xs leading-relaxed text-white/50">
        {isPublished
          ? 'The preview follows what you type. Details go live when you save; links go live straight away.'
          : 'Your page is hidden right now. Turn on Smart Hub Visibility and save to show it to customers.'}
      </p>
    </aside>
  );
}
