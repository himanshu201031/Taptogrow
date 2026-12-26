'use client';

import { ExternalLink, Loader2, Pencil, QrCode, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { QrStatusFilterBar, type QrStatusCounts } from '../../components/QrStatusFilterBar.tsx';
import { QrStylePreview } from '../../components/QrStylePreview.tsx';
import { QrStatusIndicator } from '../../components/QrStatusIndicator.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import type { QrStatusFilter } from '../../lib/validation/qr.ts';
import type { QrCodeDto } from '../../types/domain.ts';

export function CustomerQrListPage() {
  const [items, setItems] = useState<QrCodeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<QrStatusFilter>('all');
  const [search, setSearch] = useState('');
  const [previewQr, setPreviewQr] = useState<{ publicCode: string; label: string | null } | null>(
    null
  );
  const closePreview = useCallback(() => setPreviewQr(null), []);
  const loadList = useCallback(() => {
    setLoading(true);
    setError(null);
    const qs = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';

    apiFetch<{ qrCodes: QrCodeDto[] }>(`/api/qr-codes${qs}`)
      .then((res) => setItems(res.qrCodes))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load QR codes.'))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  const statusCounts = useMemo<QrStatusCounts>(() => {
    let active = 0;
    let inactive = 0;
    let archived = 0;
    for (const qr of items) {
      if (qr.status === 'active') active += 1;
      else if (qr.status === 'archived') archived += 1;
      else inactive += 1;
    }
    return {
      all: items.length,
      active,
      inactive,
      archived,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (statusFilter === 'all') return items;
    if (statusFilter === 'active') return items.filter((qr) => qr.status === 'active');
    if (statusFilter === 'archived') return items.filter((qr) => qr.status === 'archived');
    return items.filter((qr) => qr.status === 'unconfigured' || qr.status === 'disabled');
  }, [items, statusFilter]);

  const hasActiveFilters = statusFilter !== 'all' || search.trim().length > 0;

  return (
    <WorkspaceShell
      mode="customer"
      breadcrumb="Dashboard / My QR Codes"
    >
      <div className="space-y-5">
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-white/65 leading-relaxed">
            These are the QR stands set up for your shop. Click Edit on a stand to open the Shop Page
            editor and change your shop details and links. New QR stands and printing are handled by
            Taptogrow; contact us if you need more.
          </p>
          <Link
            href="/dashboard/business"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl whitespace-nowrap"
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Edit Shop Page</span>
          </Link>
        </div>

        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <QrStatusFilterBar
            value={statusFilter}
            onChange={setStatusFilter}
            counts={loading ? undefined : statusCounts}
          />
          <div className="flex items-center gap-4">
            <div className="text-xs text-white/55 tabular-nums">
              Showing <span className="font-semibold text-white">{filteredItems.length}</span> of{' '}
              <span className="font-semibold text-white">{items.length}</span> QR stands
            </div>
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search code or label…"
                aria-label="Search QR stands"
                className="pl-8 pr-3 py-1.5 text-xs bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
          {loading ? (
            <div className="p-10 flex items-center justify-center text-sm text-white/60 gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
              <span>Loading QR stands…</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-10 text-center">
              <QrCode className="w-8 h-8 text-white/35 mx-auto" aria-hidden="true" />
              <div className="text-sm font-medium text-white mt-3">
                {hasActiveFilters ? 'No matching QR stands' : 'No QR stands yet'}
              </div>
              <p className="text-xs text-white/55 mt-1">
                {hasActiveFilters
                  ? 'No QR stands match the selected status or search.'
                  : 'QR stands appear here once Taptogrow has set them up for your shop.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSearch('');
                  }}
                  className="mt-4 inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                    <th className="py-3 px-4">QR Stand</th>
                    <th className="py-3 px-4">Permanent Link</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Scans</th>
                    <th className="py-3 px-4 text-right">Created</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-sm">
                  {filteredItems.map((qr) => (
                    <tr key={qr.id} className="hover:bg-white/[0.04] transition-colors">
                      <td className="py-3 px-4 max-w-xs">
                        <div className="text-xs font-medium text-white truncate">
                          {qr.destinationLabel || 'Unlabelled stand'}
                        </div>
                        <div className="text-xs text-white/50 truncate">
                          {qr.businessName || 'Not linked to a shop'}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#68EF3F] tabular-nums whitespace-nowrap">
                        /q/{qr.publicCode}
                      </td>
                      <td className="py-3 px-4">
                        <QrStatusIndicator status={qr.status} />
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-white/80 tabular-nums">
                        {qr.scanCount}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs text-white/50 tabular-nums whitespace-nowrap">
                        {new Date(qr.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewQr({
                                publicCode: qr.publicCode,
                                label: qr.destinationLabel ?? null,
                              })
                            }
                            className="text-xs font-medium text-[#68EF3F] hover:underline"
                          >
                            QR Preview
                          </button>
                          <Link
                            href="/dashboard/business"
                            className="text-xs font-medium text-[#68EF3F] hover:underline"
                          >
                            Edit
                          </Link>
                          <a
                            href={`/q/${encodeURIComponent(qr.publicCode)}`}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open /q/${qr.publicCode}`}
                            className="text-white/45 hover:text-white"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {previewQr && (
        <QrStylePreview
          publicCode={previewQr.publicCode}
          label={previewQr.label}
          onClose={closePreview}
        />
      )}
    </WorkspaceShell>
  );
}
