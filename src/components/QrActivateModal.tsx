import { Loader2, ScanLine, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { apiFetch } from '../lib/api.ts';
import type { QrCodeDto } from '../types/domain.ts';

// Lets the owner finish a not-yet-configured QR from the dashboard: enter the destination URL on the
// web, or scan the printed/!on-screen code with a phone and use the one-time activation code.
export function QrActivateModal(props: {
  qr: QrCodeDto | null;
  onClose: () => void;
  onActivated: () => void;
}) {
  const { qr, onClose, onActivated } = props;
  const [destinationUrl, setDestinationUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!qr) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await apiFetch(`/api/public/qr/${encodeURIComponent(qr.publicCode)}/activate`, {
        method: 'POST',
        body: JSON.stringify({ destinationUrl: destinationUrl.trim() }),
      });
      setDestinationUrl('');
      onActivated();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to activate this QR code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activate-qr-title"
    >
      <div className="bg-[#0D0D10] border border-white/[0.14] rounded-3xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.10]">
          <h2 id="activate-qr-title" className="text-lg font-semibold text-white">
            Set up QR · <span className="font-mono text-[#68EF3F]">{qr.publicCode}</span>
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-white/55 hover:text-white p-1.5 rounded-xl hover:bg-white/[0.08]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-3.5 py-2.5">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="activate-dest-url"
              className="block text-xs font-medium text-white/75 mb-1.5"
            >
              Destination HTTPS URL
            </label>
            <input
              id="activate-dest-url"
              type="url"
              required
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="https://yourdomain.com/menu"
              className="w-full px-3 py-2 text-sm font-mono bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
            />
            <p className="text-xs text-white/50 mt-1.5 leading-relaxed">
              {qr.hubMode
                ? 'This QR opens your Smart Hub — the URL is its primary destination. Manage the hub links under Smart Hub.'
                : 'Scans redirect straight to this URL. Changing it later goes through a destination change request.'}
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || !destinationUrl.trim()}
            className="inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Activate QR Code</span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
          <span className="h-px flex-1 bg-white/[0.10]" />
          <span>or activate on your phone</span>
          <span className="h-px flex-1 bg-white/[0.10]" />
        </div>

        <div className="flex items-center gap-4 rounded-2xl bg-[#141418] border border-white/[0.12] p-4">
          <img
            src={`/api/qr-codes/${qr.id}/qr.png`}
            alt={`QR code ${qr.publicCode}`}
            width={96}
            height={96}
            className="size-24 rounded-xl bg-white p-1.5"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
              <ScanLine className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
              <span>Scan with your camera</span>
            </div>
            <p className="text-xs text-white/55 leading-relaxed">
              Point your phone camera at this code and enter the one-time activation code shown when
              it was created.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
