'use client';

import { SmartHubView } from '@/components/SmartHubView.tsx';
import type { PublicSmartHubDto } from '@/types/domain.ts';

export function CustomUrlPage({ hub }: { hub: PublicSmartHubDto }) {
  return <SmartHubView hub={hub} />;
}
