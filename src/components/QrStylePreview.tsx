'use client';

import { Download, ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import QRCode from 'qrcode';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { shrinkImageFile } from '../lib/pageDesign.ts';

// Three looks of the same dynamic QR: classic squares, dots and a custom style with a logo.
// Every style encodes the stand's permanent link (/q/<publicCode>), so a scan always opens
// the shop page as it is now and scans stay counted.

const QUIET_ZONE_MODULES = 4;
const LOGO_BOX_FRACTION = 0.2;

type QrStyle = 'normal' | 'dotted' | 'custom';

interface QrModules {
  size: number;
  get(row: number, col: number): number;
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildQrSvg(modules: QrModules, style: QrStyle, logo: string | null): string {
  const size = modules.size;
  const margin = QUIET_ZONE_MODULES;
  const total = size + margin * 2;
  const dark = style === 'custom' ? '#0F5132' : '#0F172A';
  const cornerRadius = style === 'normal' ? 0 : 1.8;
  const parts: string[] = [`<rect width="${total}" height="${total}" fill="#FFFFFF" />`];

  const addFinder = (x: number, y: number) => {
    const innerRadius = style === 'normal' ? 0 : 1.2;
    const coreRadius = style === 'normal' ? 0 : 0.9;
    parts.push(`<rect x="${x}" y="${y}" width="7" height="7" rx="${cornerRadius}" fill="${dark}" />`);
    parts.push(`<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="${innerRadius}" fill="#FFFFFF" />`);
    parts.push(`<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="${coreRadius}" fill="${dark}" />`);
  };
  addFinder(margin, margin);
  addFinder(margin + size - 7, margin);
  addFinder(margin, margin + size - 7);

  const inFinder = (row: number, col: number) =>
    (row < 7 && col < 7) || (row < 7 && col >= size - 7) || (row >= size - 7 && col < 7);

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!modules.get(row, col) || inFinder(row, col)) continue;
      const x = col + margin;
      const y = row + margin;
      if (style === 'normal') {
        parts.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${dark}" />`);
      } else if (style === 'dotted') {
        parts.push(`<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.42" fill="${dark}" />`);
      } else {
        parts.push(`<rect x="${x + 0.08}" y="${y + 0.08}" width="0.84" height="0.84" rx="0.3" fill="${dark}" />`);
      }
    }
  }

  if (style === 'custom' && logo) {
    const box = total * LOGO_BOX_FRACTION;
    const start = (total - box) / 2;
    const pad = box * 0.08;
    parts.push(`<rect x="${start}" y="${start}" width="${box}" height="${box}" rx="${box * 0.18}" fill="#FFFFFF" />`);
    parts.push(
      `<image href="${escapeXml(logo)}" x="${start + pad}" y="${start + pad}" width="${box - pad * 2}" height="${box - pad * 2}" preserveAspectRatio="xMidYMid meet" />`
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="100%" height="100%" style="display:block">${parts.join('')}</svg>`;
}

const STYLES: Array<{ key: QrStyle; title: string; detail: string }> = [
  { key: 'normal', title: 'Classic', detail: 'Square blocks. The standard QR look.' },
  { key: 'dotted', title: 'Dotted', detail: 'Round dots with soft corners.' },
  { key: 'custom', title: 'Custom', detail: 'Rounded style with your own image in the middle.' },
];

export function QrStylePreview(props: { publicCode: string; label?: string | null; onClose: () => void }) {
  const { publicCode, label, onClose } = props;
  const [logo, setLogo] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [processingLogo, setProcessingLogo] = useState(false);
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const permanentUrl = useMemo(
    () =>
      typeof window === 'undefined'
        ? `/q/${encodeURIComponent(publicCode)}`
        : `${window.location.origin}/q/${encodeURIComponent(publicCode)}`,
    [publicCode]
  );

  const matrix = useMemo(
    () => QRCode.create(permanentUrl, { errorCorrectionLevel: 'H' }).modules,
    [permanentUrl]
  );

  const svgs = useMemo(
    () => ({
      normal: buildQrSvg(matrix, 'normal', null),
      dotted: buildQrSvg(matrix, 'dotted', null),
      custom: buildQrSvg(matrix, 'custom', logo),
    }),
    [matrix, logo]
  );

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const handleLogoFile = useCallback(async (file: File) => {
    setLogoError(null);
    setProcessingLogo(true);
    try {
      setLogo(await shrinkImageFile(file, 360, 140_000));
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Unable to use that image.');
    } finally {
      setProcessingLogo(false);
    }
  }, []);

  const handleDownload = useCallback(
    (style: QrStyle) => {
      const blob = new Blob([svgs[style]], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `qr-${publicCode}-${style}.svg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    [publicCode, svgs]
  );

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (!panelRef.current?.contains(event.target as Node)) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#0D0D10] border border-white/[0.14] shadow-2xl p-5 sm:p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-base font-semibold text-white">
              QR Code Preview
            </h2>
            <p className="mt-1 text-xs text-white/60">
              {label ? `${label} · ` : ''}QR stand {publicCode} · opens /q/{publicCode}
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close QR preview"
            className="grid size-8 shrink-0 place-items-center rounded-full bg-white/[0.07] border border-white/[0.14] text-white/75 hover:bg-white/[0.12] hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-white/60">
          All three styles use the same dynamic link. Change your shop details or links at any
          time. The QR code stays the same and always opens your latest shop page.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STYLES.map((style) => (
            <section
              key={style.key}
              className="flex flex-col rounded-2xl bg-[#141418] border border-white/[0.12] p-4"
            >
              <div className="mx-auto w-full max-w-[200px] aspect-square rounded-xl bg-white p-3 overflow-hidden">
                <div
                  className="h-full w-full"
                  role="img"
                  aria-label={`${style.title} QR code for /q/${publicCode}`}
                  dangerouslySetInnerHTML={{ __html: svgs[style.key] }}
                />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-white">{style.title}</h3>
              <p className="mt-0.5 text-xs text-white/55 leading-relaxed">{style.detail}</p>

              {style.key === 'custom' && (
                <div className="mt-3 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl cursor-pointer">
                      {processingLogo ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{logo ? 'Change image' : 'Upload image'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        disabled={processingLogo}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = '';
                          if (file) void handleLogoFile(file);
                        }}
                      />
                    </label>
                    {logo && (
                      <button
                        type="button"
                        onClick={() => setLogo(null)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 hover:bg-[#331323] rounded-xl"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                  {logoError && <p className="text-xs text-[#FF77B4]">{logoError}</p>}
                  {!logo && !logoError && (
                    <p className="text-[11px] text-white/45">
                      Add a logo or photo. It sits in the middle and scans still work.
                    </p>
                  )}
                </div>
              )}

              <div className="mt-auto pt-3">
                <button
                  type="button"
                  onClick={() => handleDownload(style.key)}
                  aria-label={`Download ${style.title} QR code as SVG`}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download SVG</span>
                </button>
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
