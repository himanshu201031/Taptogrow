import { ArrowDown, ArrowUp, Link2, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { apiFetch } from '../../lib/api.ts';
import { HubLinkTypeIcon, LINK_TILE_BG } from './hubLinkVisuals.tsx';
import {
  HUB_LINK_LABELS,
  HUB_LINK_TYPES,
  validateHubLinkUrl,
  type HubLinkType,
} from '../../lib/validation/qr.ts';
import type { BusinessLinkDto } from '../../types/domain.ts';
import { useConfirm } from '../ConfirmDialog.tsx';
import { Select } from '../Select.tsx';

const URL_PLACEHOLDERS: Partial<Record<HubLinkType, string>> = {
  whatsapp: '919876543210 or https://wa.me/919876543210',
  google_review: 'https://g.page/r/your-business/review',
  maps: 'https://maps.app.goo.gl/...',
  booking: 'https://... or tel:+919876543210',
};

const INPUT_CLASS =
  'w-full px-3 py-2 text-xs bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]';

// Editor for a list of page buttons: the shop's links (default), or one box's own links
// when `basePath` points at that box.
export function ShopLinksEditor(props: {
  links: BusinessLinkDto[];
  disabled?: boolean;
  basePath?: string;
  title?: string;
  hint?: string;
  onChanged: () => void;
}) {
  const {
    links,
    disabled = false,
    basePath = '/api/business/links',
    title = 'Links on Your Shop Page',
    hint = 'Customers see these buttons after scanning your QR stands, unless a QR stand has its own links. Changes go live straight away.',
    onChanged,
  } = props;
  const confirm = useConfirm();
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [linkType, setLinkType] = useState<HubLinkType>('google_review');
  const [label, setLabel] = useState('');
  const [destinationUrl, setDestinationUrl] = useState('');
  const [busyId, setBusyId] = useState<number | 'form' | 'order' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openForm = (link?: BusinessLinkDto) => {
    setError(null);
    if (link) {
      setEditingId(link.id);
      setLinkType(link.linkType);
      setLabel(link.label);
      setDestinationUrl(link.destinationUrl);
    } else {
      setEditingId('new');
      setLinkType('google_review');
      setLabel(HUB_LINK_LABELS.google_review);
      setDestinationUrl('');
    }
  };

  const run = async (key: number | 'form' | 'order', action: () => Promise<unknown>) => {
    setBusyId(key);
    setError(null);
    try {
      await action();
      onChanged();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save the link.');
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const check = validateHubLinkUrl(linkType, destinationUrl);
    if (!check.valid) {
      setError(check.error ?? 'Enter a valid link.');
      return;
    }
    const body = JSON.stringify({
      linkType,
      label: label.trim() || HUB_LINK_LABELS[linkType],
      destinationUrl: destinationUrl.trim(),
    });
    const saved = await run('form', () =>
      editingId === 'new'
        ? apiFetch(basePath, { method: 'POST', body })
        : apiFetch(`${basePath}/${editingId}`, { method: 'PATCH', body })
    );
    if (saved) setEditingId(null);
  };

  const handleToggle = (link: BusinessLinkDto) =>
    run(link.id, () =>
      apiFetch(`${basePath}/${link.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isEnabled: !link.isEnabled }),
      })
    );

  const handleDelete = async (link: BusinessLinkDto) => {
    const ok = await confirm({
      title: `Remove "${link.label}"?`,
      message: 'Customers will no longer see this button.',
      confirmLabel: 'Remove',
      cancelLabel: 'Keep it',
      tone: 'danger',
    });
    if (!ok) return;
    void run(link.id, () => apiFetch(`${basePath}/${link.id}`, { method: 'DELETE' }));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const ids = links.map((l) => l.id);
    const target = index + direction;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    void run('order', () =>
      apiFetch(`${basePath}/reorder`, {
        method: 'PUT',
        body: JSON.stringify({ linkIds: ids }),
      })
    );
  };

  return (
    <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.10]">
        <div className="flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#A9B2FF]" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-white">{title}</h2>
        </div>
        {editingId === null && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => openForm()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Link</span>
          </button>
        )}
      </div>

      <p className="text-xs text-white/55 mt-3 leading-relaxed">
        {disabled
          ? 'Save your shop profile first, then add the links customers should see.'
          : hint}
      </p>

      {error && (
        <div className="mt-3 text-xs text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-3.5 py-2.5">
          {error}
        </div>
      )}

      {editingId !== null && (
        <form
          onSubmit={handleSubmit}
          className="mt-3 p-3.5 rounded-2xl bg-[#101014] border border-[#68EF3F]/35 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold text-white">
              <span
                className="grid size-8 shrink-0 place-items-center rounded-[10px] text-white shadow-sm [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-white"
                style={{ background: LINK_TILE_BG[linkType] }}
              >
                <HubLinkTypeIcon linkType={linkType} />
              </span>
              <span>{editingId === 'new' ? 'New link' : 'Edit link'}</span>
            </span>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              aria-label="Cancel"
              className="text-white/50 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="shop-link-type" className="block text-[11px] font-medium text-white/70 mb-1">
                Type
              </label>
              <Select
                id="shop-link-type"
                value={linkType}
                onChange={(e) => {
                  const next = e.target.value as HubLinkType;
                  if (!label.trim() || label === HUB_LINK_LABELS[linkType]) {
                    setLabel(HUB_LINK_LABELS[next]);
                  }
                  setLinkType(next);
                }}
                className={INPUT_CLASS}
              >
                {HUB_LINK_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {HUB_LINK_LABELS[t]}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label htmlFor="shop-link-label" className="block text-[11px] font-medium text-white/70 mb-1">
                Button text
              </label>
              <input
                id="shop-link-label"
                type="text"
                required
                maxLength={60}
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className={INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label htmlFor="shop-link-url" className="block text-[11px] font-medium text-white/70 mb-1">
              {linkType === 'whatsapp' ? 'WhatsApp number or link' : 'Link'}
            </label>
            <input
              id="shop-link-url"
              type="text"
              required
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder={URL_PLACEHOLDERS[linkType] ?? 'https://...'}
              className={`${INPUT_CLASS} font-mono`}
            />
          </div>
          <button
            type="submit"
            disabled={busyId === 'form'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
          >
            {busyId === 'form' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{editingId === 'new' ? 'Add to Shop Page' : 'Save Link'}</span>
          </button>
        </form>
      )}

      {links.length > 0 && (
        <div className="mt-3 space-y-2">
          {links.map((link, index) => (
            <div
              key={link.id}
              className="p-3 rounded-2xl bg-[#141418] border border-white/[0.10] flex items-center gap-3"
            >
              <div className="flex flex-col gap-0.5 shrink-0">
                <button
                  type="button"
                  disabled={index === 0 || busyId !== null}
                  onClick={() => handleMove(index, -1)}
                  aria-label={`Move ${link.label} up`}
                  className="text-white/45 hover:text-white disabled:opacity-25"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={index === links.length - 1 || busyId !== null}
                  onClick={() => handleMove(index, 1)}
                  aria-label={`Move ${link.label} down`}
                  className="text-white/45 hover:text-white disabled:opacity-25"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <span
                className="grid size-8 shrink-0 place-items-center rounded-[10px] text-white shadow-sm [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-white"
                style={{ background: LINK_TILE_BG[link.linkType] }}
                aria-hidden="true"
              >
                <HubLinkTypeIcon linkType={link.linkType} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold text-white truncate">
                  {link.label}{' '}
                  <span className="text-[11px] font-normal text-white/50">
                    ({HUB_LINK_LABELS[link.linkType]})
                  </span>
                </div>
                <div className="text-[11px] font-mono text-white/55 truncate mt-0.5">
                  {link.destinationUrl}
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => handleToggle(link)}
                  aria-pressed={link.isEnabled}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md disabled:opacity-50 ${
                    link.isEnabled ? 'bg-[#0F241B] text-[#58B58C]' : 'bg-white/[0.08] text-white/50'
                  }`}
                >
                  {busyId === link.id ? '…' : link.isEnabled ? 'Shown' : 'Hidden'}
                </button>
                <button
                  type="button"
                  onClick={() => openForm(link)}
                  aria-label={`Edit ${link.label}`}
                  className="text-white/50 hover:text-white"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={busyId !== null}
                  onClick={() => handleDelete(link)}
                  aria-label={`Remove ${link.label}`}
                  className="text-white/50 hover:text-[#FF77B4] disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
