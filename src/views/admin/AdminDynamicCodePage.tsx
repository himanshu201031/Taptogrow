'use client';

import { Check, Copy, Download, ExternalLink, FileImage, Link2, Loader2, Pencil, X } from 'lucide-react';
import { useCallback, useEffect, useState, type ClipboardEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { TableSkeleton } from '../../components/Skeleton.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch, downloadAuthorizedFile } from '../../lib/api.ts';
import type { QrCodeDto } from '../../types/domain.ts';

const isHttpUrl = (value: string) => /^https?:\/\/\S+$/i.test(value.trim());

// Paste any URL to automatically generate a dynamic QR code. The printed /q/<code>
// link never changes; the admin can edit the target URL at any time.
export function AdminDynamicCodePage() {
  const [items, setItems] = useState<QrCodeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [targetUrl, setTargetUrl] = useState('');
  const [label, setLabel] = useState('');
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<QrCodeDto | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editUrl, setEditUrl] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadItems = useCallback(() => {
    setLoading(true);
    apiFetch<{ dynamicCodes: QrCodeDto[] }>('/api/admin/dynamic-codes')
      .then((res) => setItems(res.dynamicCodes))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dynamic codes.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const createCode = async (rawUrl: string, rawLabel: string) => {
    if (creating) return;
    setCreating(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ qrCode: QrCodeDto }>('/api/admin/dynamic-codes', {
        method: 'POST',
        body: JSON.stringify({
          targetUrl: rawUrl.trim(),
          label: rawLabel.trim() || null,
        }),
      });
      setCreated(res.qrCode);
      setNotice(`Dynamic QR code created for ${res.qrCode.targetUrl}.`);
      setTargetUrl('');
      setLabel('');
      loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate dynamic QR code.');
    } finally {
      setCreating(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await createCode(targetUrl, label);
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').trim();
    if (!isHttpUrl(pasted)) return;
    e.preventDefault();
    setTargetUrl(pasted);
    void createCode(pasted, label);
  };

  const startEdit = (qr: QrCodeDto) => {
    setEditingId(qr.id);
    setEditUrl(qr.targetUrl ?? '');
    setError(null);
    setNotice(null);
  };

  const saveEdit = async (qr: QrCodeDto) => {
    setSavingEdit(true);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ qrCode: QrCodeDto }>(`/api/admin/dynamic-codes/${qr.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ targetUrl: editUrl.trim() }),
      });
      setItems((prev) => prev.map((item) => (item.id === qr.id ? res.qrCode : item)));
      setEditingId(null);
      setNotice(`Target URL updated for ${qr.publicCode}. The printed link is unchanged.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update target URL.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDownload = async (key: string, url: string, filename: string) => {
    setDownloading(key);
    setError(null);
    try {
      await downloadAuthorizedFile(url, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloading(null);
    }
  };

  const copyLink = async (code: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/q/${encodeURIComponent(code)}`);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode((cur) => (cur === code ? null : cur)), 1500);
    } catch {
      // Clipboard may be unavailable; the link is visible in the table.
    }
  };

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Link to dynamic code">
      <div className="space-y-6">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}
        {notice && (
          <div className="text-sm text-[#58B58C] bg-[#0F241B] border border-[#58B58C]/35 rounded-2xl px-4 py-3">
            {notice}
          </div>
        )}

        <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
          <div className="flex items-center gap-2 pb-4 border-b border-white/[0.10]">
            <Link2 className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
            <h1 className="text-base font-semibold text-white">Link to dynamic code</h1>
          </div>
          <p className="text-xs text-white/60 mt-3 leading-relaxed">
            Paste any URL to generate a dynamic QR code. The printed <span className="font-mono">/q/&lt;code&gt;</span>{' '}
            link stays the same forever. Change the target URL later without reprinting the QR code.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="dynamic-url" className="block text-xs font-medium text-white/75 mb-1.5">
                Target URL
              </label>
              <input
                id="dynamic-url"
                type="url"
                inputMode="url"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                onPaste={handlePaste}
                placeholder="Paste any https:// link — the QR code is generated automatically"
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
              />
            </div>
            <div>
              <label htmlFor="dynamic-label" className="block text-xs font-medium text-white/75 mb-1.5">
                Label (optional)
              </label>
              <input
                id="dynamic-label"
                type="text"
                maxLength={120}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g., Diwali offer menu"
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
              />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={creating || !targetUrl.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
              >
                {creating ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Generate Dynamic QR Code</span>
              </button>
            </div>
          </form>

          {created && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#58B58C]/35 bg-[#0F241B] px-4 py-3">
              <div className="text-xs text-white/80">
                <div className="font-semibold text-white">
                  /q/{created.publicCode}
                </div>
                <div className="mt-0.5 break-all text-white/65">{created.targetUrl}</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`/q/${encodeURIComponent(created.publicCode)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/[0.08] border border-white/[0.14] hover:bg-white/[0.14] rounded-xl"
                >
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Test link</span>
                </a>
                <button
                  type="button"
                  onClick={() => setCreated(null)}
                  className="px-3 py-1.5 text-xs font-medium text-white/70 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.10]">
            <h2 className="text-sm font-semibold text-white">Dynamic QR Codes</h2>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : items.length === 0 ? (
            <div className="p-10 text-center">
              <Link2 className="w-8 h-8 text-white/35 mx-auto" aria-hidden="true" />
              <div className="text-sm font-medium text-white mt-3">No dynamic QR codes yet</div>
              <p className="text-xs text-white/55 mt-1">Paste a URL above to generate your first one.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                    <th className="py-3 px-4">Permanent Link</th>
                    <th className="py-3 px-4">Label</th>
                    <th className="py-3 px-4">Target URL</th>
                    <th className="py-3 px-4 text-right">Scans</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs">
                  {items.map((qr) => (
                    <tr key={qr.id} className="hover:bg-white/[0.04] align-top">
                      <td className="py-3 px-4 font-mono font-semibold text-[#68EF3F] tabular-nums whitespace-nowrap">
                        /q/{qr.publicCode}
                      </td>
                      <td className="py-3 px-4 text-white/75 max-w-[180px] truncate">
                        {qr.destinationLabel || '—'}
                      </td>
                      <td className="py-3 px-4 max-w-[340px]">
                        {editingId === qr.id ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="url"
                              value={editUrl}
                              onChange={(e) => setEditUrl(e.target.value)}
                              aria-label={`New target URL for ${qr.publicCode}`}
                              className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                            />
                            <button
                              type="button"
                              disabled={savingEdit || !editUrl.trim()}
                              onClick={() => void saveEdit(qr)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                            >
                              {savingEdit ? (
                                <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                              ) : (
                                <Check className="w-3 h-3" aria-hidden="true" />
                              )}
                              <span>Save</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label="Cancel edit"
                              className="p-1.5 text-white/55 hover:text-white rounded-lg hover:bg-white/[0.08]"
                            >
                              <X className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        ) : (
                          <a
                            href={qr.targetUrl ?? '#'}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate text-white/70 hover:text-[#68EF3F] hover:underline"
                          >
                            {qr.targetUrl}
                          </a>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-white/80 tabular-nums">
                        {qr.scanCount}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void copyLink(qr.publicCode)}
                            title="Copy link"
                            aria-label={`Copy link for ${qr.publicCode}`}
                            className="p-1.5 text-white/55 hover:text-white rounded-lg hover:bg-white/[0.08]"
                          >
                            {copiedCode === qr.publicCode ? (
                              <Check className="w-3.5 h-3.5 text-[#68EF3F]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => startEdit(qr)}
                            title="Edit target URL"
                            aria-label={`Edit target URL for ${qr.publicCode}`}
                            className="p-1.5 text-white/55 hover:text-white rounded-lg hover:bg-white/[0.08]"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={downloading !== null}
                            onClick={() =>
                              void handleDownload(
                                `png-${qr.id}`,
                                `/api/qr-codes/${qr.id}/qr.png`,
                                `qr-${qr.publicCode}.png`
                              )
                            }
                            title="Download PNG"
                            aria-label={`Download PNG for ${qr.publicCode}`}
                            className="p-1.5 text-white/55 hover:text-white rounded-lg hover:bg-white/[0.08] disabled:opacity-50"
                          >
                            {downloading === `png-${qr.id}` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <FileImage className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={downloading !== null}
                            onClick={() =>
                              void handleDownload(
                                `svg-${qr.id}`,
                                `/api/qr-codes/${qr.id}/qr.svg`,
                                `qr-${qr.publicCode}.svg`
                              )
                            }
                            title="Download SVG"
                            aria-label={`Download SVG for ${qr.publicCode}`}
                            className="p-1.5 text-white/55 hover:text-white rounded-lg hover:bg-white/[0.08] disabled:opacity-50"
                          >
                            {downloading === `svg-${qr.id}` ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <Link
                            href={`/admin/qr-codes/${qr.id}`}
                            className="ml-1 text-xs font-medium text-[#68EF3F] hover:underline"
                          >
                            Manage
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
