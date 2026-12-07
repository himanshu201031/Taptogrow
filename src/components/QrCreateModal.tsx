import { Loader2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { apiFetch } from '../lib/api.ts';
import type { QrCodeDto } from '../types/domain.ts';
import { Select } from './Select.tsx';

export interface QrShopOption {
  id: number;
  name: string;
}

// Creates one QR box. The permanent URL is assigned by the system; the only choices are
// which shop it belongs to (admins) and an optional label to tell boxes apart.
export function QrCreateModal(props: {
  open: boolean;
  isAdmin: boolean;
  shops?: QrShopOption[];
  onClose: () => void;
  onCreated: (result: { qrCode: QrCodeDto }) => void;
}) {
  const { open, isAdmin, shops = [], onClose, onCreated } = props;
  const [label, setLabel] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await apiFetch<{ qrCode: QrCodeDto }>('/api/qr-codes', {
        method: 'POST',
        body: JSON.stringify({
          label: label.trim() || null,
          businessId: isAdmin && businessId ? Number(businessId) : null,
        }),
      });
      setLabel('');
      setBusinessId('');
      onCreated(res);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create QR code.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-qr-title"
    >
      <div className="bg-[#0D0D10] border border-white/[0.14] rounded-3xl w-full max-w-lg p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.10]">
          <h2 id="create-qr-title" className="text-lg font-semibold text-white">
            New QR Box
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

          <p className="text-xs text-white/60 leading-relaxed">
            The box gets its own permanent link, assigned automatically. It cannot be changed
            later, so it is safe to print. Scanning it opens{' '}
            {isAdmin ? "the shop's page" : 'your shop page'}.
          </p>

          {isAdmin && (
            <div>
              <label htmlFor="qr-shop" className="block text-xs font-medium text-white/75 mb-1.5">
                Shop
              </label>
              <Select
                id="qr-shop"
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
              >
                <option value="">Unassigned stock (link to a shop later)</option>
                {shops.map((shop) => (
                  <option key={shop.id} value={shop.id}>
                    {shop.name}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div>
            <label htmlFor="qr-box-label" className="block text-xs font-medium text-white/75 mb-1.5">
              Box label (optional)
            </label>
            <input
              id="qr-box-label"
              type="text"
              maxLength={120}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g., Table 4, Front counter"
              className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
            />
            <p className="text-xs text-white/50 mt-1.5">
              Only you see this. It helps tell your boxes apart in the list and in analytics.
            </p>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-white/[0.10]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Create QR Box</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
