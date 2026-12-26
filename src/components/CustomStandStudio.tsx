'use client';

import { Download, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { apiFetch, downloadAuthorizedFile } from '../lib/api.ts';
import { shrinkStandImageFile } from '../lib/pageDesign.ts';
import type { QrCodeDto } from '../types/domain.ts';

type StandDesign = {
  image: string;
  qrX: number;
  qrY: number;
  qrSize: number;
  pageWidthMm: number;
  pageHeightMm: number;
};

const MAX_PAGE_HEIGHT_MM = 4000;
const MIN_PRINT_DPI = 150;
const MIN_QR_SIZE_MM = 20;
const MIN_EDGE_MARGIN_MM = 3;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to load image.'));
    img.src = src;
  });
}

export function CustomStandStudio({ qrCode }: { qrCode: QrCodeDto }) {
  const [image, setImage] = useState<string | null>(null);
  const [qrX, setQrX] = useState(40);
  const [qrY, setQrY] = useState(40);
  const [qrSize, setQrSize] = useState(20);
  const [pageWidthMm, setPageWidthMm] = useState(100);
  const [pageHeightMm, setPageHeightMm] = useState(150);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(null);
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState<'png' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const heightForWidth = useCallback(
    (width: number, size: { w: number; h: number } | null) => {
      if (!size) return pageHeightMm;
      const height = Math.round(width * (size.h / size.w));
      return Math.min(MAX_PAGE_HEIGHT_MM, Math.max(40, height));
    },
    [pageHeightMm]
  );

  useEffect(() => {
    let active = true;
    apiFetch<{ design: StandDesign | null }>(`/api/qr-codes/${qrCode.id}/stand-design`)
      .then((res) => {
        if (!active || !res.design) return;
        setImage(res.design.image);
        setQrX(res.design.qrX);
        setQrY(res.design.qrY);
        setQrSize(res.design.qrSize);
        setPageWidthMm(res.design.pageWidthMm);
        setPageHeightMm(res.design.pageHeightMm);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to load stand design.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [qrCode.id]);

  useEffect(() => {
    if (!image) {
      setNaturalSize(null);
      return;
    }
    const img = new Image();
    img.onload = () => setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = image;
  }, [image]);

  useEffect(() => {
    let url: string | null = null;
    fetch(`/api/qr-codes/${qrCode.id}/qr.png`)
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return;
        url = URL.createObjectURL(blob);
        setQrPreviewUrl(url);
      })
      .catch(() => {});
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [qrCode.id]);

  const handleFile = useCallback(async (file: File) => {
    setError(null);
    setStatus(null);
    try {
      const src = await shrinkStandImageFile(file, 1600, 600000);
      setImage(src);
      const img = new Image();
      img.onload = () => {
        const aspect = img.naturalHeight / img.naturalWidth;
        const height = Math.min(MAX_PAGE_HEIGHT_MM, Math.max(40, Math.round(pageWidthMm * aspect)));
        setPageHeightMm(height);
      };
      img.src = src;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to use that image.');
    }
  }, [pageWidthMm]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setQrX(Math.min(95, Math.max(5, Math.round(x))));
      setQrY(Math.min(95, Math.max(5, Math.round(y))));
    },
    [dragging]
  );

  const handleSave = useCallback(async (): Promise<boolean> => {
    if (!image) return false;
    setSaving(true);
    setError(null);
    setStatus(null);
    try {
      await apiFetch(`/api/qr-codes/${qrCode.id}/stand-design`, {
        method: 'PUT',
        body: JSON.stringify({ image, qrX, qrY, qrSize, pageWidthMm, pageHeightMm }),
      });
      setStatus('Custom stand image saved.');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save the stand design.');
      return false;
    } finally {
      setSaving(false);
    }
  }, [image, qrCode.id, qrX, qrY, qrSize, pageWidthMm, pageHeightMm]);

  const handleRemove = useCallback(async () => {
    setError(null);
    setStatus(null);
    try {
      await apiFetch(`/api/qr-codes/${qrCode.id}/stand-design`, { method: 'DELETE' });
      setImage(null);
      setQrX(40);
      setQrY(40);
      setQrSize(20);
      setPageWidthMm(100);
      setPageHeightMm(150);
      setStatus('Custom stand image removed.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove the stand image.');
    }
  }, [qrCode.id]);

  const handleDownloadPng = useCallback(async () => {
    if (!image || !naturalSize) return;
    setDownloading('png');
    setError(null);
    try {
      const res = await fetch(`/api/qr-codes/${qrCode.id}/qr.png`);
      if (!res.ok) throw new Error('Unable to load the QR image.');
      const qrBlob = await res.blob();
      const qrUrl = URL.createObjectURL(qrBlob);
      const img = await loadImage(image);
      const qrImg = await loadImage(qrUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas is unavailable.');
      ctx.drawImage(img, 0, 0);
      const sizePx = (qrSize / 100) * canvas.width;
      const x = (qrX / 100) * canvas.width - sizePx / 2;
      const y = (qrY / 100) * canvas.height - sizePx / 2;
      const pad = sizePx * 0.12;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x - pad, y - pad, sizePx + 2 * pad, sizePx + 2 * pad);
      ctx.drawImage(qrImg, x, y, sizePx, sizePx);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `stand-${qrCode.publicCode}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(qrUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloading(null);
    }
  }, [image, naturalSize, qrCode.id, qrCode.publicCode, qrSize, qrX, qrY]);

  const handleDownloadPdf = useCallback(async () => {
    if (!image) return;
    setDownloading('pdf');
    setError(null);
    try {
      const saved = await handleSave();
      if (!saved) return;
      await downloadAuthorizedFile(`/api/qr-codes/${qrCode.id}/export-stand.pdf`, `stand-${qrCode.publicCode}.pdf`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloading(null);
    }
  }, [handleSave, image, qrCode.id, qrCode.publicCode]);

  const warnings: string[] = [];
  if (naturalSize && naturalSize.w > 0 && naturalSize.h > 0) {
    const widthMm = Math.max(1, pageWidthMm);
    const heightMm = Math.max(1, (widthMm * naturalSize.h) / naturalSize.w);
    const dpi = (naturalSize.w * 25.4) / widthMm;
    if (dpi < MIN_PRINT_DPI) {
      const dpiLabel = dpi < 1 ? 'under 1 DPI' : `about ${Math.round(dpi)} DPI`;
      warnings.push(
        `This image prints at ${dpiLabel} at this size. Use a larger image or a smaller stand width. It needs at least ${MIN_PRINT_DPI} DPI for a sharp print.`
      );
    }

    const qrSizeMm = (qrSize / 100) * widthMm;
    if (qrSizeMm < MIN_QR_SIZE_MM) {
      warnings.push(
        `The QR code is ${Math.round(qrSizeMm)} mm wide. Make it at least ${MIN_QR_SIZE_MM} mm so phones can scan it.`
      );
    }

    const halfQrWithBorderMm = qrSizeMm * 0.62;
    const edgeGapMm = Math.min(
      (qrX / 100) * widthMm - halfQrWithBorderMm,
      (qrY / 100) * heightMm - halfQrWithBorderMm
    );
    if (edgeGapMm < MIN_EDGE_MARGIN_MM) {
      warnings.push(
        `The QR code is too close to the edge. Leave at least ${MIN_EDGE_MARGIN_MM} mm between the white border and the image edge.`
      );
    }
  }

  if (loading) {
    return (
      <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
        <div className="flex items-center gap-2 text-sm text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
          <span>Loading custom stand…</span>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 space-y-4">
      <div>
        <h2 className="text-base font-semibold text-white">Custom QR Stand Image</h2>
        <p className="text-xs text-white/60 mt-1">
          Upload your own stand image from your computer, place this QR stand's QR code on it, then save and download the print-ready file.
        </p>
      </div>

      {error && (
        <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-2.5">{error}</div>
      )}
      {status && (
        <div className="text-sm text-[#58B58C] bg-[#0F241B] border border-[#58B58C]/35 rounded-2xl px-4 py-2.5">{status}</div>
      )}

      {!image ? (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Upload Image</span>
        </button>
      ) : (
        <div className="space-y-4">
          <div
            ref={containerRef}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragging(false)}
            onPointerLeave={() => setDragging(false)}
            className="relative mx-auto w-full max-w-xl bg-[#141418] border border-white/[0.12] rounded-2xl overflow-hidden select-none"
            style={{ aspectRatio: naturalSize ? `${naturalSize.w}/${naturalSize.h}` : `${pageWidthMm}/${pageHeightMm}` }}
          >
            <img src={image} alt="Custom stand" className="absolute inset-0 w-full h-full object-contain pointer-events-none" draggable={false} />
            <div
              onPointerDown={(e) => {
                setDragging(true);
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              className="absolute cursor-move touch-none"
              style={{
                left: `${qrX}%`,
                top: `${qrY}%`,
                width: `${qrSize}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {qrPreviewUrl ? (
                <img src={qrPreviewUrl} alt="QR" className="w-full h-full" draggable={false} />
              ) : (
                <div className="w-full aspect-square bg-white" />
              )}
            </div>
          </div>

          {warnings.length > 0 && (
            <div role="status" className="text-xs text-[#FFB37A] bg-[#1E140E] border border-[#FFB37A]/35 rounded-2xl px-4 py-3 space-y-1">
              <p className="font-semibold">Check before printing</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">QR left / right</label>
              <input type="range" min={5} max={95} value={qrX} onChange={(e) => setQrX(Number(e.target.value))} className="w-full accent-[#68EF3F]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">QR up / down</label>
              <input type="range" min={5} max={95} value={qrY} onChange={(e) => setQrY(Number(e.target.value))} className="w-full accent-[#68EF3F]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">QR size</label>
              <input type="range" min={8} max={60} value={qrSize} onChange={(e) => setQrSize(Number(e.target.value))} className="w-full accent-[#68EF3F]" />
            </div>
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">Stand width (mm)</label>
              <input
                type="number"
                min={40}
                max={400}
                value={pageWidthMm}
                onChange={(e) => {
                  const w = Number(e.target.value);
                  setPageWidthMm(w);
                  const height = heightForWidth(w, naturalSize);
                  if (naturalSize) setPageHeightMm(height);
                }}
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save Stand Design</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              <span>Change Image</span>
            </button>
            <button
              type="button"
              disabled={downloading !== null}
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] disabled:opacity-50 rounded-xl"
            >
              {downloading === 'png' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </button>
            <button
              type="button"
              disabled={downloading !== null}
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] disabled:opacity-50 rounded-xl"
            >
              {downloading === 'pdf' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={handleRemove}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 hover:bg-[#331323] rounded-xl"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Image</span>
            </button>
          </div>
          <p className="text-[11px] text-white/50">
            Drag the QR on the image, or use the sliders. A white border is added around the QR so phones can read it.
          </p>
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void handleFile(file);
        }}
        className="sr-only"
        aria-label="Upload custom stand image"
      />
    </section>
  );
}
