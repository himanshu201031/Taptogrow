'use client';

import {
  ArrowDown,
  ArrowUp,
  Building2,
  ExternalLink,
  Link2,
  Loader2,
  Plus,
  QrCode,
  Save,
  Trash2,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Checkbox } from '../../components/Checkbox.tsx';
import { useConfirm } from '../../components/ConfirmDialog.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import { parseLoginIdentifier, PASSWORD_MIN_LENGTH } from '../../lib/validation/auth.ts';
import {
  BUSINESS_CATEGORIES,
  BUSINESS_CATEGORY_OPTION_LABELS,
  HUB_LINK_LABELS,
  HUB_LINK_TYPES,
  REVIEW_LANGUAGES,
  REVIEW_LANGUAGE_LABELS,
  categoryDisplayName,
  type BusinessCategorySlug,
  type HubLinkType,
  type ReviewLanguage,
} from '../../lib/validation/qr.ts';
import type {
  BusinessDto,
  BusinessLinkDto,
  BusinessUsageDto,
  QrCodeDto,
  UserProfileDto,
} from '../../types/domain.ts';
import { Select } from '../../components/Select.tsx';

interface AdminBusinessItem extends BusinessDto {
  links: BusinessLinkDto[];
  qrCodes: Array<{ id: number; businessId: number | null; publicCode: string; status: string }>;
  usage: BusinessUsageDto;
}

interface EditableLink {
  linkType: HubLinkType;
  label: string;
  destinationUrl: string;
  isEnabled: boolean;
}

interface SaveBusinessResponse {
  business: BusinessDto;
  ownerLogin: { login: string; created: boolean } | null;
}

export function AdminBusinessesPage() {
  const [businesses, setBusinesses] = useState<AdminBusinessItem[]>([]);
  const [users, setUsers] = useState<UserProfileDto[]>([]);
  const [allQrs, setAllQrs] = useState<QrCodeDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<number | 'new'>('new');
  const [name, setName] = useState('');
  const [categorySlug, setCategorySlug] = useState<BusinessCategorySlug>('cafe');
  const [categoryCustomName, setCategoryCustomName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [ownerUid, setOwnerUid] = useState('');
  const [ownerLoginId, setOwnerLoginId] = useState('');
  const [ownerLoginPassword, setOwnerLoginPassword] = useState('');
  const [monthlyAiQuota, setMonthlyAiQuota] = useState(250);
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState(true);
  const [preferredLanguages, setPreferredLanguages] = useState<ReviewLanguage[]>(['en', 'hi', 'hinglish']);
  const [savingBiz, setSavingBiz] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const confirm = useConfirm();

  const [links, setLinks] = useState<EditableLink[]>([]);
  const [savingLinks, setSavingLinks] = useState(false);

  const [qrToLinkId, setQrToLinkId] = useState<number | ''>('');
  const [linkingQr, setLinkingQr] = useState(false);

  const populateForm = useCallback((biz: AdminBusinessItem | null) => {
    if (!biz) {
      setSelectedId('new');
      setName('');
      setCategorySlug('cafe');
      setCategoryCustomName('');
      setBranchName('');
      setDescription('');
      setOwnerUid('');
      setMonthlyAiQuota(250);
      setAiAssistantEnabled(true);
      setPreferredLanguages(['en', 'hi', 'hinglish']);
      setLinks([
        {
          linkType: 'google_review',
          label: 'Leave a Google Review',
          destinationUrl: '',
          isEnabled: true,
        },
      ]);
      return;
    }
    setSelectedId(biz.id);
    setName(biz.name);
    setCategorySlug(biz.categorySlug);
    setCategoryCustomName(biz.categoryCustomName ?? '');
    setBranchName(biz.branchName ?? '');
    setDescription(biz.description ?? '');
    setOwnerUid(biz.ownerUid);
    setMonthlyAiQuota(biz.monthlyAiQuota);
    setAiAssistantEnabled(biz.aiAssistantEnabled);
    setPreferredLanguages(
      biz.preferredLanguages?.length ? biz.preferredLanguages : ['en', 'hi', 'hinglish']
    );
    setLinks(
      biz.links.map((l) => ({
        linkType: l.linkType,
        label: l.label,
        destinationUrl: l.destinationUrl,
        isEnabled: l.isEnabled,
      }))
    );
  }, []);

  const loadAll = useCallback(
    (keepId?: number) => {
      setLoading(true);
      setError(null);
      Promise.all([
        apiFetch<{ businesses: AdminBusinessItem[] }>('/api/admin/businesses'),
        apiFetch<{ users: UserProfileDto[] }>('/api/admin/users'),
        apiFetch<{ qrCodes: QrCodeDto[] }>('/api/qr-codes'),
      ])
        .then(([bizRes, usersRes, qrRes]) => {
          setBusinesses(bizRes.businesses);
          setUsers(usersRes.users);
          setAllQrs(qrRes.qrCodes);
          const target =
            keepId !== undefined
              ? bizRes.businesses.find((b) => b.id === keepId)
              : bizRes.businesses[0];
          if (target) populateForm(target);
        })
        .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load businesses.'))
        .finally(() => setLoading(false));
    },
    [populateForm]
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveBusiness = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const loginId = ownerLoginId.trim();
    if (loginId && !parseLoginIdentifier(loginId)) {
      setError('Owner login must be a valid email address or phone number.');
      return;
    }
    if (loginId && ownerLoginPassword.length < PASSWORD_MIN_LENGTH) {
      setError(`The owner's starting password needs at least ${PASSWORD_MIN_LENGTH} characters.`);
      return;
    }
    setSavingBiz(true);
    try {
      const payload = {
        name: name.trim(),
        categorySlug,
        categoryCustomName: categoryCustomName.trim() || null,
        branchName: branchName.trim() || null,
        description: description.trim() || null,
        ownerUid: ownerUid || undefined,
        ownerLogin: loginId ? { identifier: loginId, password: ownerLoginPassword } : undefined,
        monthlyAiQuota: Number(monthlyAiQuota) || 250,
        aiAssistantEnabled,
        preferredLanguages,
      };
      const res =
        selectedId === 'new'
          ? await apiFetch<SaveBusinessResponse>('/api/admin/businesses', {
              method: 'POST',
              body: JSON.stringify(payload),
            })
          : await apiFetch<SaveBusinessResponse>(`/api/admin/businesses/${selectedId}`, {
              method: 'PATCH',
              body: JSON.stringify(payload),
            });
      setNotice(
        !res.ownerLogin
          ? 'Business tenant saved.'
          : res.ownerLogin.created
            ? `Business tenant saved. Login created for ${res.ownerLogin.login}. Share the password with the owner.`
            : `Business tenant saved. Password reset for the existing account ${res.ownerLogin.login}.`
      );
      setOwnerLoginId('');
      setOwnerLoginPassword('');
      loadAll(res.business.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save business.');
    } finally {
      setSavingBiz(false);
    }
  };

  const handleDeleteBusiness = async (biz: AdminBusinessItem) => {
    const boxes = biz.qrCodes.length;
    const boxNote =
      boxes > 0
        ? ` Its ${boxes} QR box${boxes === 1 ? '' : 'es'} will stop showing this shop and go back to unassigned stock.`
        : '';
    const ok = await confirm({
      title: `Delete "${biz.name}"?`,
      message: `The shop page and its links will be removed.${boxNote} This cannot be undone.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Keep it',
      tone: 'danger',
    });
    if (!ok) return;
    setDeletingId(biz.id);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/businesses/${biz.id}`, { method: 'DELETE' });
      setNotice(`"${biz.name}" was deleted.`);
      if (selectedId === biz.id) {
        populateForm(null);
        loadAll();
      } else {
        loadAll(selectedId === 'new' ? undefined : selectedId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete the business.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSaveLinks = async () => {
    if (selectedId === 'new') return;
    setSavingLinks(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/businesses/${selectedId}/links`, {
        method: 'PUT',
        body: JSON.stringify({
          links: links.map((l, idx) => ({
            linkType: l.linkType,
            label: l.label.trim() || HUB_LINK_LABELS[l.linkType],
            destinationUrl: l.destinationUrl.trim(),
            displayOrder: idx,
            isEnabled: l.isEnabled,
          })),
        }),
      });
      setNotice('Smart Hub link stack updated.');
      loadAll(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save Smart Hub links.');
    } finally {
      setSavingLinks(false);
    }
  };

  const handleAttachQr = async () => {
    if (selectedId === 'new' || !qrToLinkId) return;
    setLinkingQr(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch(`/api/admin/businesses/${selectedId}/link-qrs`, {
        method: 'POST',
        body: JSON.stringify({ qrCodeIds: [Number(qrToLinkId)] }),
      });
      setQrToLinkId('');
      setNotice('QR code attached to business in Smart Hub mode.');
      loadAll(selectedId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to attach QR code.');
    } finally {
      setLinkingQr(false);
    }
  };

  const moveLink = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= links.length) return;
    const copy = [...links];
    const [removed] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, removed);
    setLinks(copy);
  };

  const selectedBiz =
    selectedId !== 'new' ? businesses.find((b) => b.id === selectedId) ?? null : null;

  return (
    <WorkspaceShell
      mode="admin"
      breadcrumb="Admin / Businesses & Smart Hub"
      action={
        <button
          type="button"
          onClick={() => populateForm(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Business</span>
        </button>
      }
    >
      {loading ? (
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-12 flex items-center justify-center gap-2 text-sm text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
          <span>Loading business tenants…</span>
        </div>
      ) : (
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Business Selector List */}
            <aside className="lg:col-span-4 lg:self-start lg:sticky lg:top-24 bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
              <div className="px-5 py-4 border-b border-white/[0.10] flex items-center justify-between">
                <span className="text-sm font-semibold text-white">Tenant Businesses</span>
                <span className="text-xs font-mono text-white/50">{businesses.length}</span>
              </div>
              <div className="divide-y divide-white/[0.08] max-h-[540px] lg:max-h-[calc(100vh-13rem)] overflow-y-auto">
                {businesses.length === 0 ? (
                  <div className="p-6 text-xs text-white/50">No businesses created yet.</div>
                ) : (
                  businesses.map((biz) => {
                    const active = biz.id === selectedId;
                    return (
                      <div
                        key={biz.id}
                        className={`group flex items-stretch transition-colors ${
                          active ? 'bg-[#0B1A09]' : 'hover:bg-white/[0.04]'
                        }`}
                      >
                      <button
                        type="button"
                        onClick={() => populateForm(biz)}
                        className="flex-1 min-w-0 text-left pl-5 pr-2 py-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-sm font-semibold truncate ${active ? 'text-[#68EF3F]' : 'text-white'}`}>
                            {biz.name}
                          </span>
                          <span className="text-[11px] font-mono text-white/55 shrink-0">
                            {categoryDisplayName(biz.categorySlug, biz.categoryCustomName)}
                          </span>
                        </div>
                        <div className="text-xs text-white/50 mt-1 flex items-center justify-between">
                          <span>{biz.links.length} links · {biz.qrCodes.length} QRs</span>
                          <span className="font-mono">
                            {biz.usage.used}/{biz.usage.limit} AI
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteBusiness(biz)}
                        disabled={deletingId === biz.id}
                        aria-label={`Delete ${biz.name}`}
                        title="Delete business"
                        className="shrink-0 px-3.5 text-white/35 hover:text-[#FF77B4] focus-visible:text-[#FF77B4] disabled:opacity-50 transition-colors"
                      >
                        {deletingId === biz.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Column: Business Form + Smart Hub Links + Assigned QRs */}
            <div className="lg:col-span-8 space-y-6">
              <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.10]">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
                    <h1 className="text-base font-semibold text-white">
                      {selectedId === 'new' ? 'Create Business Tenant' : `Manage: ${name}`}
                    </h1>
                    {selectedBiz && (
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded ${
                          selectedBiz.isPublished
                            ? 'bg-[#0F241B] text-[#58B58C]'
                            : 'bg-[#230E18] text-[#FF77B4]'
                        }`}
                      >
                        {selectedBiz.isPublished ? 'Published' : 'Draft'}
                      </span>
                    )}
                  </div>
                  {selectedBiz && (
                    <Link
                      href={`/admin/businesses/${selectedBiz.id}/links`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl"
                    >
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open Link Manager &amp; Preview</span>
                    </Link>
                  )}
                </div>

                <form onSubmit={handleSaveBusiness} className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-white/75 mb-1">Business Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/75 mb-1">Category</label>
                      <Select
                        value={categorySlug}
                        onChange={(e) => setCategorySlug(e.target.value as BusinessCategorySlug)}
                        className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      >
                        {BUSINESS_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {BUSINESS_CATEGORY_OPTION_LABELS[c]}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  {categorySlug === 'other' && (
                    <div>
                      <label className="block text-xs font-medium text-white/75 mb-1">
                        Custom Business Category
                      </label>
                      <input
                        type="text"
                        maxLength={60}
                        value={categoryCustomName}
                        onChange={(e) => setCategoryCustomName(e.target.value)}
                        placeholder="e.g., Photography Studio, Yoga Studio, Event Planner"
                        className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      />
                      <p className="mt-1.5 text-[11px] text-white/45">
                        Shown on the page instead of “General Business”. Leave blank to keep the default.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-white/75 mb-1">Branch</label>
                      <input
                        type="text"
                        value={branchName}
                        onChange={(e) => setBranchName(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/75 mb-1">Owner Account</label>
                      <Select
                        value={ownerUid}
                        onChange={(e) => setOwnerUid(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      >
                        <option value="">Default Admin</option>
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName ? `${u.displayName} (${u.email})` : u.email}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-white/75 mb-1">Monthly AI Quota</label>
                      <input
                        type="number"
                        min={0}
                        max={50000}
                        value={monthlyAiQuota}
                        onChange={(e) => setMonthlyAiQuota(Number(e.target.value))}
                        className="w-full px-3 py-2 text-sm font-mono bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      />
                    </div>
                  </div>

                  <fieldset className="rounded-2xl border border-white/[0.12] p-3">
                    <legend className="px-1 text-xs font-medium text-white/75">Owner login</legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="owner-login-id" className="block text-xs font-medium text-white/75 mb-1">
                          Email or phone
                        </label>
                        <input
                          id="owner-login-id"
                          type="text"
                          autoComplete="off"
                          value={ownerLoginId}
                          onChange={(e) => setOwnerLoginId(e.target.value)}
                          placeholder="owner@shop.com or 98765 43210"
                          className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35"
                        />
                      </div>
                      <div>
                        <label htmlFor="owner-login-password" className="block text-xs font-medium text-white/75 mb-1">
                          Starting password
                        </label>
                        <input
                          id="owner-login-password"
                          type="text"
                          autoComplete="off"
                          value={ownerLoginPassword}
                          onChange={(e) => setOwnerLoginPassword(e.target.value)}
                          placeholder={`At least ${PASSWORD_MIN_LENGTH} characters`}
                          className="w-full px-3 py-2 text-sm font-mono bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 placeholder:font-sans"
                        />
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-white/50 leading-relaxed">
                      Fill these in to create the owner&apos;s account and make it the owner of this business. They sign in
                      at /login with this email or phone and password. If the account already exists, its password is
                      reset to this one. Leave blank to keep the owner selected above.
                    </p>
                  </fieldset>

                  <div>
                    <label className="block text-xs font-medium text-white/75 mb-1">Description</label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {REVIEW_LANGUAGES.map((lang) => {
                        const checked = preferredLanguages.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() =>
                              setPreferredLanguages((prev) =>
                                prev.includes(lang)
                                  ? prev.length > 1
                                    ? prev.filter((l) => l !== lang)
                                    : prev
                                  : [...prev, lang]
                              )
                            }
                            className={`px-3 py-1.5 text-xs rounded-xl border ${
                              checked
                                ? 'bg-[#68EF3F] border-[#68EF3F] text-[#0B0B0C] font-semibold'
                                : 'bg-[#141418] border-white/[0.14] text-white/75'
                            }`}
                          >
                            {REVIEW_LANGUAGE_LABELS[lang]}
                          </button>
                        );
                      })}
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs text-white/80 cursor-pointer">
                      <Checkbox
                        checked={aiAssistantEnabled}
                        onChange={(e) => setAiAssistantEnabled(e.target.checked)}
                      />
                      <span>AI Assistant Enabled</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={savingBiz}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                  >
                    {savingBiz ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{selectedId === 'new' ? 'Create Business' : 'Update Business'}</span>
                  </button>
                </form>
              </section>

              {selectedBiz && (
                <>
                  {/* Multi-Link Smart Hub Manager */}
                  <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-white/[0.10]">
                      <div className="flex items-center gap-2">
                        <Link2 className="w-4 h-4 text-[#68EF3F]" />
                        <h2 className="text-sm font-semibold text-white">Smart Hub Action Links</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLinks((prev) => [
                            ...prev,
                            {
                              linkType: 'whatsapp',
                              label: 'WhatsApp Us',
                              destinationUrl: '',
                              isEnabled: true,
                            },
                          ])
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#68EF3F] bg-white/[0.06] border border-white/[0.12] rounded-xl"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Link</span>
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {links.map((link, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-2xl bg-[#141418] border border-white/[0.12] space-y-2"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <Select
                              value={link.linkType}
                              onChange={(e) => {
                                const t = e.target.value as HubLinkType;
                                setLinks((prev) =>
                                  prev.map((row, i) =>
                                    i === idx ? { ...row, linkType: t, label: HUB_LINK_LABELS[t] } : row
                                  )
                                );
                              }}
                              className="px-2.5 py-1.5 text-xs bg-[#0D0D10] border border-white/[0.14] rounded-xl text-white"
                            >
                              {HUB_LINK_TYPES.map((t) => (
                                <option key={t} value={t}>
                                  {HUB_LINK_LABELS[t]}
                                </option>
                              ))}
                            </Select>

                            <input
                              type="text"
                              value={link.label}
                              onChange={(e) =>
                                setLinks((prev) =>
                                  prev.map((row, i) => (i === idx ? { ...row, label: e.target.value } : row))
                                )
                              }
                              placeholder="Button label"
                              className="flex-1 min-w-[140px] px-2.5 py-1.5 text-xs bg-[#0D0D10] border border-white/[0.14] rounded-xl text-white"
                            />

                            <label className="inline-flex items-center gap-1.5 text-xs text-white/75 cursor-pointer">
                              <Checkbox
                                checked={link.isEnabled}
                                onChange={(e) =>
                                  setLinks((prev) =>
                                    prev.map((row, i) =>
                                      i === idx ? { ...row, isEnabled: e.target.checked } : row
                                    )
                                  )
                                }
                              />
                              <span>Enabled</span>
                            </label>

                            <button
                              type="button"
                              onClick={() => moveLink(idx, -1)}
                              aria-label="Move up"
                              className="p-1.5 text-white/55 hover:text-white"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveLink(idx, 1)}
                              aria-label="Move down"
                              className="p-1.5 text-white/55 hover:text-white"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setLinks((prev) => prev.filter((_, i) => i !== idx))}
                              aria-label="Delete link"
                              className="p-1.5 text-white/55 hover:text-[#FF77B4]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <input
                            type="text"
                            value={link.destinationUrl}
                            onChange={(e) =>
                              setLinks((prev) =>
                                prev.map((row, i) =>
                                  i === idx ? { ...row, destinationUrl: e.target.value } : row
                                )
                              )
                            }
                            placeholder={
                              link.linkType === 'whatsapp'
                                ? 'WhatsApp digits (e.g. 919876543210) or https://wa.me/...'
                                : 'https://...'
                            }
                            className="w-full px-3 py-1.5 text-xs font-mono bg-[#0D0D10] border border-white/[0.14] rounded-xl text-white"
                          />
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={savingLinks}
                      onClick={handleSaveLinks}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                    >
                      {savingLinks && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>Save Smart Hub Links</span>
                    </button>
                  </section>

                  {/* QR Code Binding */}
                  <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-white/[0.10]">
                      <QrCode className="w-4 h-4 text-[#A9B2FF]" />
                      <h2 className="text-sm font-semibold text-white">Linked Smart Hub QR Codes</h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Select
                        value={qrToLinkId}
                        onChange={(e) => setQrToLinkId(Number(e.target.value) || '')}
                        className="flex-1 min-w-[220px] px-3 py-2 text-xs bg-[#141418] border border-white/[0.16] rounded-xl text-white"
                      >
                        <option value="">Select an unassigned QR code to bind…</option>
                        {allQrs.filter((q) => q.businessId === null).map((q) => (
                          <option key={q.id} value={q.id}>
                            {q.publicCode} ({q.status})
                          </option>
                        ))}
                      </Select>
                      <button
                        type="button"
                        disabled={!qrToLinkId || linkingQr}
                        onClick={handleAttachQr}
                        className="px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                      >
                        {linkingQr ? 'Linking…' : 'Attach & Enable Smart Hub'}
                      </button>
                    </div>

                    {selectedBiz.qrCodes.length > 0 && (
                      <div className="divide-y divide-white/[0.08] border border-white/[0.10] rounded-2xl bg-[#141418]">
                        {selectedBiz.qrCodes.map((q) => (
                          <div key={q.id} className="px-4 py-2.5 flex items-center justify-between text-xs">
                            <span className="font-mono font-semibold text-white">{q.publicCode}</span>
                            <div className="flex items-center gap-3">
                              <Link
                                href={`/hub/${encodeURIComponent(q.publicCode)}`}
                                target="_blank"
                                className="text-[#68EF3F] hover:underline inline-flex items-center gap-1"
                              >
                                <span>Preview Hub</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                              <Link
                                href={`/review/${encodeURIComponent(q.publicCode)}`}
                                target="_blank"
                                className="text-[#A9B2FF] hover:underline"
                              >
                                Review Flow
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
