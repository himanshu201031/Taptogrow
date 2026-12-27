'use client';

import { CheckCircle2, Download, FileSpreadsheet, Grid2x2, Loader2, PackagePlus, QrCode, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch, downloadAuthorizedFile } from '../../lib/api.ts';
import type { QrBatchDto, QrCodeDto, QrTemplateDto } from '../../types/domain.ts';
import { Select } from '../../components/Select.tsx';
import { TableSkeleton } from '../../components/Skeleton.tsx';

interface BatchCreateResponse {
  batch: QrBatchDto;
  items: Array<{ qrCode: QrCodeDto }>;
}

export function AdminBatchesPage() {
  const [batches, setBatches] = useState<QrBatchDto[]>([]);
  const [templates, setTemplates] = useState<QrTemplateDto[]>([]);
  const [shops, setShops] = useState<Array<{ id: number; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(10);
  const [orderReference, setOrderReference] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [templateId, setTemplateId] = useState<string>('');
  const [creating, setCreating] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<BatchCreateResponse | null>(null);
  const [previewBatch, setPreviewBatch] = useState<QrBatchDto | null>(null);
  const [previewItems, setPreviewItems] = useState<QrCodeDto[]>([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const loadBatches = useCallback(() => {
    setLoading(true);
    Promise.all([
      apiFetch<{ batches: QrBatchDto[] }>('/api/admin/batches'),
      apiFetch<{ templates: QrTemplateDto[] }>('/api/admin/templates'),
      apiFetch<{ businesses: Array<{ id: number; name: string }> }>('/api/admin/businesses'),
    ])
      .then(([bRes, tRes, sRes]) => {
        setBatches(bRes.batches);
        setTemplates(tRes.templates);
        setShops(sRes.businesses.map((b) => ({ id: b.id, name: b.name })));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load batches.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const handleCreateBatch = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const res = await apiFetch<BatchCreateResponse>('/api/admin/batches', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          quantity: Number(quantity),
          orderReference: orderReference.trim() || null,
          businessId: businessId ? Number(businessId) : null,
          templateId: templateId ? Number(templateId) : null,
        }),
      });
      setCreatedResult(res);
      setName('');
      setOrderReference('');
      loadBatches();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate batch.');
    } finally {
      setCreating(false);
    }
  };

  const openBatchPreview = async (batch: QrBatchDto) => {
    setPreviewBatch(batch);
    setPreviewItems([]);
    setPreviewError(null);
    setPreviewLoading(true);
    try {
      const res = await apiFetch<{ qrCodes: QrCodeDto[] }>(
        `/api/qr-codes?batchId=${batch.id}`
      );
      setPreviewItems(res.qrCodes);
    } catch (err) {
      setPreviewError(err instanceof Error ? err.message : 'Unable to load QR previews.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDownload = async (key: string, url: string, filename: string) => {
    setDownloading(key);
    setError(null);
    try {
      await downloadAuthorizedFile(url, filename);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Batches & Bulk Export">
      <div className="space-y-6">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        {createdResult && (
          <section className="bg-[#0F241B] border border-[#58B58C]/35 rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#58B58C] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Batch {createdResult.batch.batchCode} created ({createdResult.items.length} QR stands)
                  </h2>
                  <p className="text-xs text-white/70 mt-1">
                    {createdResult.items[0]?.qrCode.businessId
                      ? 'These QR stands are live and open the shop page.'
                      : 'These QR stands are unassigned stock. Link them to a shop from Businesses or from each QR stand.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void openBatchPreview(createdResult.batch)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl"
                >
                  <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>QR Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreatedResult(null)}
                  className="px-3 py-1.5 text-xs font-medium text-white bg-white/[0.08] border border-white/[0.14] hover:bg-white/[0.14] rounded-xl"
                >
                  Dismiss
                </button>
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto bg-[#0D0D10] border border-white/[0.12] rounded-2xl divide-y divide-white/[0.08]">
              {createdResult.items.map((item) => (
                <div key={item.qrCode.id} className="px-4 py-2 text-xs font-mono font-semibold text-white">
                  /q/{item.qrCode.publicCode}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Batch Generator Form */}
        <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
          <div className="flex items-center gap-2 pb-4 border-b border-white/[0.10]">
            <PackagePlus className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-white">Create a Batch of QR Stands</h2>
          </div>

          <form onSubmit={handleCreateBatch} className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="batch-name" className="block text-xs font-medium text-white/75 mb-1.5">
                Batch Name
              </label>
              <input
                id="batch-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., November Restaurant Stickers"
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
              />
            </div>

            <div>
              <label htmlFor="batch-qty" className="block text-xs font-medium text-white/75 mb-1.5">
                Quantity (1–100)
              </label>
              <input
                id="batch-qty"
                type="number"
                min={1}
                max={100}
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
              />
            </div>

            <div>
              <label htmlFor="batch-tpl" className="block text-xs font-medium text-white/75 mb-1.5">
                Print Template
              </label>
              <Select
                id="batch-tpl"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
              >
                <option value="">Default Template</option>
                {templates.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="batch-order" className="block text-xs font-medium text-white/75 mb-1.5">
                Order Reference (optional)
              </label>
              <input
                id="batch-order"
                type="text"
                value={orderReference}
                onChange={(e) => setOrderReference(e.target.value)}
                placeholder="e.g., ORD-2026-412"
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
              />
            </div>

            <div>
              <label htmlFor="batch-shop" className="block text-xs font-medium text-white/75 mb-1.5">
                Shop
              </label>
              <Select
                id="batch-shop"
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
              >
                <option value="">Unassigned stock (link later)</option>
                {shops.map((shop) => (
                  <option key={shop.id} value={shop.id}>
                    {shop.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
              >
                {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Create Batch</span>
              </button>
            </div>
          </form>
        </section>

        {/* Batch Inventory Table */}
        <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.10]">
            <h2 className="text-sm font-semibold text-white">Generated Batches</h2>
          </div>

          {loading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : batches.length === 0 ? (
            <div className="p-8 text-center text-xs text-white/55">
              No batches generated yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                    <th className="py-3 px-4">Batch Code</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Order Ref</th>
                    <th className="py-3 px-4 text-right">Count</th>
                    <th className="py-3 px-4 text-right">Exports</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs">
                  {batches.map((b) => (
                    <tr key={b.id} className="hover:bg-white/[0.04]">
                      <td className="py-3 px-4 font-mono font-semibold text-white tabular-nums">
                        {b.batchCode}
                      </td>
                      <td className="py-3 px-4 font-medium text-white">{b.name}</td>
                      <td className="py-3 px-4 font-mono text-white/55">
                        {b.orderReference ?? '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-white">
                        {b.quantityCreated}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void openBatchPreview(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#A9B2FF] bg-[#A9B2FF]/10 border border-[#A9B2FF]/30 hover:bg-[#A9B2FF]/20 rounded-xl"
                          >
                            <QrCode className="w-3 h-3" aria-hidden="true" />
                            <span>QR Preview</span>
                          </button>
                          <button
                            type="button"
                            disabled={downloading !== null}
                            onClick={() =>
                              handleDownload(
                                `zip-${b.id}`,
                                `/api/admin/batches/${b.id}/export.zip`,
                                `batch-${b.batchCode}.zip`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl"
                          >
                            <Download className="w-3 h-3" />
                            <span>ZIP</span>
                          </button>
                          <button
                            type="button"
                            disabled={downloading !== null}
                            onClick={() =>
                              handleDownload(
                                `a4-${b.id}`,
                                `/api/admin/batches/${b.id}/export-a4.pdf`,
                                `batch-${b.batchCode}-a4.pdf`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
                          >
                            <Grid2x2 className="w-3 h-3" />
                            <span>A4 PDF</span>
                          </button>
                          <button
                            type="button"
                            disabled={downloading !== null}
                            onClick={() =>
                              handleDownload(
                                `csv-${b.id}`,
                                `/api/admin/batches/${b.id}/inventory.csv`,
                                `batch-${b.batchCode}-inventory.csv`
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
                          >
                            <FileSpreadsheet className="w-3 h-3" />
                            <span>CSV</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {previewBatch && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`QR preview for batch ${previewBatch.batchCode}`}
          >
            <button
              type="button"
              aria-label="Close QR preview"
              onClick={() => setPreviewBatch(null)}
              className="absolute inset-0 bg-black/75 backdrop-blur-xs"
            />
            <div className="relative z-10 flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/[0.14] bg-[#0D0D10] shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.10] px-5 py-4">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <QrCode className="h-4 w-4 text-[#68EF3F]" aria-hidden="true" />
                    <span>QR Preview · {previewBatch.batchCode}</span>
                  </h2>
                  <p className="mt-1 text-xs text-white/55">
                    {previewBatch.name} · {previewBatch.quantityCreated} QR stands
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewBatch(null)}
                  aria-label="Close QR preview"
                  className="rounded-lg p-1.5 text-white/55 hover:bg-white/[0.08] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="overflow-y-auto p-5">
                {previewLoading ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-white/60">
                    <Loader2 className="h-4 w-4 animate-spin text-[#68EF3F]" />
                    <span>Loading QR codes…</span>
                  </div>
                ) : previewError ? (
                  <div className="rounded-2xl border border-[#FF77B4]/35 bg-[#230E18] px-4 py-3 text-sm text-[#FF77B4]">
                    {previewError}
                  </div>
                ) : previewItems.length === 0 ? (
                  <div className="py-10 text-center text-sm text-white/55">
                    No QR stands found in this batch.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {previewItems.map((qr) => (
                      <div
                        key={qr.id}
                        className="flex flex-col items-center gap-2 rounded-2xl border border-white/[0.10] bg-[#141418] p-3 text-center"
                      >
                        <img
                          src={`/api/qr-codes/${qr.id}/qr.png`}
                          alt={`QR code for ${qr.publicCode}`}
                          width={144}
                          height={144}
                          loading="lazy"
                          className="h-36 w-36 rounded-xl bg-white p-2"
                        />
                        <span className="font-mono text-xs font-semibold text-[#68EF3F]">
                          {qr.publicCode}
                        </span>
                        <span className="text-[11px] text-white/55">
                          {qr.businessName || 'Unassigned stock'}
                        </span>
                        <a
                          href={`/admin/qr-codes/${qr.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center rounded-lg border border-white/[0.14] bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/80 hover:bg-white/[0.12]"
                        >
                          Open QR stand page
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
