'use client';

import { ArrowLeft, Check, Copy, ExternalLink, Loader2, Lock, Pencil, Smartphone } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BoxLinksPanel } from '../../components/BoxLinksPanel.tsx';
import { CollapsibleSection } from '../../components/CollapsibleSection.tsx';
import { QrPrintStudio } from '../../components/QrPrintStudio.tsx';
import { StatusText } from '../../components/StatusText.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import type { QrDetailResponse } from '../../types/domain.ts';

export function CustomerQrDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<QrDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadDetail = useCallback(() => {
    setLoading(true);
    setError(null);
    apiFetch<QrDetailResponse>(`/api/qr-codes/${encodeURIComponent(id)}`)
      .then(setDetail)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load QR details.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleCopyPermanentUrl = async () => {
    if (!detail) return;
    try {
      await navigator.clipboard.writeText(detail.permanentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <WorkspaceShell
      mode="customer"
      breadcrumb={`Dashboard / QR Codes / ${detail?.qrCode.publicCode ?? id}`}
      action={
        <Link
          href="/dashboard/qr-codes"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to List</span>
        </Link>
      }
    >
      {loading ? (
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-12 flex items-center justify-center gap-2 text-sm text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
          <span>Loading QR details…</span>
        </div>
      ) : error || !detail ? (
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-8 text-center">
          <div className="text-sm font-medium text-[#FF77B4]">{error ?? 'QR code not found.'}</div>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/[0.10]">
              <div>
                <div className="text-xs text-white/55">
                  {detail.qrCode.destinationLabel || 'QR box'}
                </div>
                <h1 className="text-xl font-bold text-white mt-1 font-mono tabular-nums">
                  {detail.qrCode.publicCode}
                </h1>
                {detail.qrCode.businessName && (
                  <p className="text-sm text-white/65 mt-1">{detail.qrCode.businessName}</p>
                )}
              </div>

              <div className="flex items-center gap-4">
                <StatusText status={detail.qrCode.status} />
                <div className="text-xs font-mono text-white/65 tabular-nums">
                  {detail.qrCode.scanCount} scans
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <div className="text-xs font-medium text-white/75">Permanent link on this box</div>
                <div className="mt-1.5 flex items-center gap-2 bg-[#141418] border border-white/[0.12] rounded-2xl px-3 py-2.5">
                  <code className="text-xs font-mono text-white truncate flex-1">
                    {detail.permanentUrl}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyPermanentUrl}
                    className="inline-flex items-center gap-1 text-xs font-medium text-white/80 hover:text-white px-2.5 py-1 rounded-lg bg-white/[0.08] border border-white/[0.14] shrink-0"
                  >
                    {copied ? <Check className="w-3 h-3 text-[#58B58C]" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={`/q/${encodeURIComponent(detail.qrCode.publicCode)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-white/55">
                  <Lock className="w-3.5 h-3.5 text-white/45 shrink-0" aria-hidden="true" />
                  <span>Assigned by FolioQR. It never changes, so the printed box stays valid.</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-white/75">What customers see</div>
                <div className="mt-1.5 bg-[#141418] border border-white/[0.12] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-white/70 leading-relaxed">
                    {detail.qrCode.businessId
                      ? 'Scanning this box opens your shop page. Its links can be the shop\'s or its own; set that below.'
                      : 'This box is not linked to a shop yet. Ask the administrator to link it.'}
                  </span>
                  {detail.qrCode.businessId && (
                    <Link
                      href="/dashboard/business"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl whitespace-nowrap shrink-0"
                    >
                      <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit Shop Page</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </section>

          {detail.qrCode.businessId && (
            <CollapsibleSection
              storageKey="box-page"
              title="Page This Box Opens"
              description="Design, links and a live preview of what customers see after scanning"
              icon={<Smartphone className="w-4 h-4" aria-hidden="true" />}
            >
              <BoxLinksPanel
                qrCodeId={detail.qrCode.id}
                publicCode={detail.qrCode.publicCode}
                shopLinksHref="/dashboard/business"
              />
            </CollapsibleSection>
          )}

          <QrPrintStudio
            qrCode={detail.qrCode}
            onTemplateSaved={(updated) =>
              setDetail((prev) => (prev ? { ...prev, qrCode: updated } : prev))
            }
          />
        </div>
      )}
    </WorkspaceShell>
  );
}
