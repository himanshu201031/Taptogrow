import { Check, Copy, ExternalLink, Link2, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { apiFetch } from '../lib/api.ts';
import type { CustomUrlDto } from '../server/services/custom-urls.ts';
import { Select } from './Select.tsx';

// Owners manage their FolioQR-hosted URLs here: /u/<slug> redirects or hosted Smart Hub pages.
// Anyone can read these URLs; only the signed-in owner can write them.
export function CustomUrlsPanel() {
  const [items, setItems] = useState<CustomUrlDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [slug, setSlug] = useState('');
  const [kind, setKind] = useState<'redirect' | 'page'>('redirect');
  const [targetUrl, setTargetUrl] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    apiFetch<{ customUrls: CustomUrlDto[] }>('/api/custom-urls')
      .then((res) => setItems(res.customUrls))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load custom URLs.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setSlug('');
    setKind('redirect');
    setTargetUrl('');
    setEditingId(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = {
        slug: slug.trim().toLowerCase(),
        kind,
        targetUrl: kind === 'redirect' ? targetUrl.trim() : undefined,
      };
      if (editingId !== null) {
        await apiFetch(`/api/custom-urls/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        setNotice('Custom URL updated.');
      } else {
        await apiFetch('/api/custom-urls', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setNotice('Custom URL created. Set it as a QR destination whenever you like.');
      }
      resetForm();
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save the custom URL.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: CustomUrlDto) => {
    setEditingId(item.id);
    setSlug(item.slug);
    setKind(item.kind);
    setTargetUrl(item.targetUrl ?? '');
    setNotice(null);
    setError(null);
  };

  const handleDelete = async (item: CustomUrlDto) => {
    if (!window.confirm(`Delete ${item.path}? QR codes pointing at it will stop working.`)) return;
    setDeletingId(item.id);
    setError(null);
    try {
      await apiFetch(`/api/custom-urls/${item.id}`, { method: 'DELETE' });
      if (editingId === item.id) resetForm();
      setNotice('Custom URL deleted.');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete the custom URL.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopy = async (item: CustomUrlDto) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${item.path}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((id) => (id === item.id ? null : id)), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
          {error}
        </div>
      )}
      {notice && (
        <div className="text-sm text-[#8FE8A8] bg-[#0F241B] border border-[#58B58C]/35 rounded-2xl px-4 py-3">
          {notice}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-5 space-y-3"
      >
        <div className="text-sm font-semibold text-white">
          {editingId !== null ? 'Edit custom URL' : 'New custom URL'}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="cu-slug" className="block text-xs font-medium text-white/75 mb-1.5">
              Slug
            </label>
            <div className="flex items-center rounded-xl bg-[#141418] border border-white/[0.16] focus-within:ring-2 focus-within:ring-[#68EF3F] focus-within:border-[#68EF3F] overflow-hidden">
              <span className="pl-3 pr-1 text-sm font-mono text-white/45">/u/</span>
              <input
                id="cu-slug"
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                placeholder="my-cafe-menu"
                className="w-full px-2 py-2 text-sm font-mono bg-transparent text-white placeholder:text-white/35 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="cu-kind" className="block text-xs font-medium text-white/75 mb-1.5">
              Behaviour
            </label>
            <Select
              id="cu-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value as 'redirect' | 'page')}
              className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
            >
              <option value="redirect">Redirect to an external URL</option>
              <option value="page">Host my Smart Hub page</option>
            </Select>
          </div>
        </div>

        {kind === 'redirect' && (
          <div>
            <label htmlFor="cu-target" className="block text-xs font-medium text-white/75 mb-1.5">
              Destination HTTPS URL
            </label>
            <input
              id="cu-target"
              type="url"
              required
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="https://yourdomain.com/menu"
              className="w-full px-3 py-2 text-sm font-mono bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F] focus:border-[#68EF3F]"
            />
          </div>
        )}

        <p className="text-xs text-white/50 leading-relaxed">
          {kind === 'redirect'
            ? 'Anyone who opens the custom URL is redirected to this destination — and you can change it anytime.'
            : 'Anyone who opens the custom URL sees your Smart Hub page (the one you edit under Smart Hub).'}
        </p>

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={saving || !slug.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{editingId !== null ? 'Save Changes' : 'Create Custom URL'}</span>
          </button>
          {editingId !== null && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>
      </form>

      <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center text-sm text-white/60 gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
            <span>Loading custom URLs…</span>
          </div>
        ) : items.length === 0 ? (
          <div className="p-10 text-center">
            <Link2 className="w-8 h-8 text-white/35 mx-auto" aria-hidden="true" />
            <div className="text-sm font-medium text-white mt-3">No custom URLs yet</div>
            <p className="text-xs text-white/55 mt-1">
              Create one above — it is a FolioQR URL anyone can read but only you can change.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                  <th className="py-3 px-4">Custom URL</th>
                  <th className="py-3 px-4">Behaviour</th>
                  <th className="py-3 px-4">Points At</th>
                  <th className="py-3 px-4 text-right">Visits</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-sm">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.04] transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[#68EF3F]">
                          {item.path}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(item)}
                          aria-label={`Copy ${item.path}`}
                          className="text-white/45 hover:text-white"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3.5 h-3.5 text-[#68EF3F]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <a
                          href={item.path}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${item.path}`}
                          className="text-white/45 hover:text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-white/75 whitespace-nowrap">
                      {item.kind === 'redirect' ? 'Redirect' : 'Hosted page'}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate">
                      <div className="text-xs font-mono text-white/60 truncate">
                        {item.kind === 'redirect'
                          ? (item.targetUrl ?? '—')
                          : `${item.businessName ?? 'Smart Hub'} page`}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs text-white/80 tabular-nums">
                      {item.hitCount}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="text-xs font-medium text-[#68EF3F] hover:underline inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                          aria-label={`Delete ${item.path}`}
                          className="text-white/45 hover:text-[#FF77B4] disabled:opacity-50"
                        >
                          {deletingId === item.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                        </button>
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
  );
}
