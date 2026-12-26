'use client';

import { ArrowLeft, ExternalLink, Loader2, Lock, Pencil, Smartphone, Store } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { BoxLinksPanel } from '../../components/BoxLinksPanel.tsx';
import { CollapsibleSection } from '../../components/CollapsibleSection.tsx';
import { QrPrintStudio } from '../../components/QrPrintStudio.tsx';
import { Select } from '../../components/Select.tsx';
import { StatusText } from '../../components/StatusText.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import type { QrDetailResponse } from '../../types/domain.ts';

type BoxStatus = 'active' | 'disabled' | 'archived' | 'revoked' | 'expired';

const STATUS_ACTIONS: Array<{ status: BoxStatus; label: string; className: string }> = [
  {
    status: 'disabled',
    label: 'Disable Stand',
    className: 'text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 hover:bg-[#331323]',
  },
  {
    status: 'revoked',
    label: 'Revoke',
    className: 'text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 hover:bg-[#331323]',
  },
  {
    status: 'expired',
    label: 'Mark Expired',
    className: 'text-[#FFB37A] bg-[#1E140E] border border-[#FFB37A]/35 hover:bg-[#2b1d14]',
  },
  {
    status: 'archived',
    label: 'Archive',
    className: 'text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12]',
  },
];

export function AdminQrDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const [detail, setDetail] = useState<QrDetailResponse | null>(null);
  const [shops, setShops] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [businessId, setBusinessId] = useState('');
  const [savingShop, setSavingShop] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadDetail = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      apiFetch<QrDetailResponse>(`/api/qr-codes/${encodeURIComponent(id)}`),
      apiFetch<{ businesses: Array<{ id: number; name: string }> }>('/api/admin/businesses'),
    ])
      .then(([res, bizRes]) => {
        setDetail(res);
        setShops(bizRes.businesses.map((b) => ({ id: b.id, name: b.name })));
        setBusinessId(res.qrCode.businessId ? String(res.qrCode.businessId) : '');
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load QR details.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleStatusChange = async (status: BoxStatus) => {
    if (!detail) return;
    setSavingStatus(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/qr-codes/${detail.qrCode.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reason: `Admin set status to ${status}` }),
      });
      setNotice(`QR stand status updated to ${status}.`);
      loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleAssignShop = async (e: FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    setSavingShop(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/qr-codes/${detail.qrCode.id}/business`, {
        method: 'PATCH',
        body: JSON.stringify({ businessId: businessId ? Number(businessId) : null }),
      });
      setNotice(businessId ? 'QR stand linked to the shop.' : 'QR stand moved back to unassigned stock.');
      loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign the shop.');
    } finally {
      setSavingShop(false);
    }
  };

  const qr = detail?.qrCode;

  return (
    <WorkspaceShell
      mode="admin"
      breadcrumb={`Admin / QR Stands / ${qr?.publicCode ?? id}`}
      action={
        <Link
          href="/admin/qr-codes"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to QR Stands</span>
        </Link>
      }
    >
      {loading ? (
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-12 flex items-center justify-center gap-2 text-sm text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
          <span>Loading QR stand…</span>
        </div>
      ) : !detail || !qr ? (
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-8 text-center text-sm text-[#FF77B4]">
          {error ?? 'QR code not found.'}
        </div>
      ) : (
        <div className="space-y-6">
          {error && (
            <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-2.5">
              {error}
            </div>
          )}
          {notice && (
            <div className="text-sm text-[#58B58C] bg-[#0F241B] border border-[#58B58C]/35 rounded-2xl px-4 py-2.5">
              {notice}
            </div>
          )}

          <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs text-white/55">{qr.destinationLabel || 'QR stand'}</div>
                <div className="flex items-center gap-3 mt-1">
                  <h1 className="text-xl font-bold font-mono text-white tabular-nums">
                    {qr.publicCode}
                  </h1>
                  <StatusText status={qr.status} />
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs font-mono text-white/65">
                  <Lock className="w-3 h-3 text-white/45" aria-hidden="true" />
                  <span>{detail.permanentUrl}</span>
                  <a
                    href={`/q/${encodeURIComponent(qr.publicCode)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#68EF3F] hover:underline"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="mt-1.5 text-xs text-white/50">
                  The link is permanent. {qr.scanCount} scans so far.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {qr.status !== 'active' && qr.businessId && (
                  <button
                    type="button"
                    disabled={savingStatus}
                    onClick={() => handleStatusChange('active')}
                    className="px-3.5 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl whitespace-nowrap"
                  >
                    Reactivate
                  </button>
                )}
                {STATUS_ACTIONS.filter((a) => a.status !== qr.status).map((action) => (
                  <button
                    key={action.status}
                    type="button"
                    disabled={savingStatus}
                    onClick={() => handleStatusChange(action.status)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-xl whitespace-nowrap ${action.className}`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
            <div className="flex items-center gap-2 pb-4 border-b border-white/[0.10]">
              <Store className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Shop</h2>
            </div>
            <p className="text-xs text-white/60 mt-3 leading-relaxed">
              Scanning this QR stand opens the page of the shop it is linked to. The shop owner edits that page. Moving a QR stand to another shop keeps the same printed link.
            </p>
            <form onSubmit={handleAssignShop} className="mt-4 flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[220px]">
                <label htmlFor="box-shop" className="block text-xs font-medium text-white/75 mb-1.5">
                  Linked shop
                </label>
                <Select
                  id="box-shop"
                  value={businessId}
                  onChange={(e) => setBusinessId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                >
                  <option value="">Unassigned stock</option>
                  {shops.map((shop) => (
                    <option key={shop.id} value={shop.id}>
                      {shop.name}
                    </option>
                  ))}
                </Select>
              </div>
              <button
                type="submit"
                disabled={savingShop || businessId === (qr.businessId ? String(qr.businessId) : '')}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
              >
                {savingShop && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save Shop</span>
              </button>
              {qr.businessId && (
                <Link
                  href={`/admin/businesses/${qr.businessId}/links`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit Shop Page Links</span>
                </Link>
              )}
            </form>
          </section>

          {qr.businessId && (
            <CollapsibleSection
              storageKey="box-page"
              title="Page This QR Stand Opens"
              description="Design, links and a live preview of what customers see after scanning"
              icon={<Smartphone className="w-4 h-4" aria-hidden="true" />}
            >
              <BoxLinksPanel
                key={qr.businessId}
                qrCodeId={qr.id}
                publicCode={qr.publicCode}
                shopLinksHref={`/admin/businesses/${qr.businessId}/links`}
              />
            </CollapsibleSection>
          )}

          <QrPrintStudio
            qrCode={qr}
            onTemplateSaved={(updated) =>
              setDetail((prev) => (prev ? { ...prev, qrCode: updated } : prev))
            }
          />
        </div>
      )}
    </WorkspaceShell>
  );
}
