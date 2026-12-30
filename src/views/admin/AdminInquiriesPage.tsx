'use client';

import { Inbox } from 'lucide-react';
import { useEffect, useState } from 'react';
import { TableSkeleton } from '../../components/Skeleton.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import type { InquiryDto } from '../../types/domain.ts';

export function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ inquiries: InquiryDto[] }>('/api/admin/inquiries')
      .then((res) => setInquiries(res.inquiries))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load inquiries.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Inquiries">
      <div className="space-y-5">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        <p className="text-xs text-white/50">
          {loading ? 'Loading…' : `${inquiries.length} price request${inquiries.length === 1 ? '' : 's'}`}
        </p>

        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
          {loading ? (
            <TableSkeleton rows={6} columns={4} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                    <th className="py-3 px-4">Received</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Shop</th>
                    <th className="py-3 px-4">Phone</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs">
                  {inquiries.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.04]">
                      <td className="py-3 px-4 font-mono text-white/50 tabular-nums whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 font-medium text-white">{item.name}</td>
                      <td className="py-3 px-4 text-white/75">{item.shop}</td>
                      <td className="py-3 px-4">
                        <a
                          href={`tel:${item.phone.replace(/[^\d+]/g, '')}`}
                          className="font-mono text-[#68EF3F] hover:underline"
                        >
                          {item.phone}
                        </a>
                      </td>
                    </tr>
                  ))}
                  {inquiries.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-sm text-white/45">
                        <Inbox className="mx-auto mb-2 h-5 w-5" aria-hidden="true" />
                        No inquiries yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
