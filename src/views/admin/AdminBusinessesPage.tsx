'use client';

import {
  Building2,
  Download,
  ExternalLink,
  Loader2,
  Plus,
  Power,
  PowerOff,
  QrCode,
  Save,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Checkbox } from '../../components/Checkbox.tsx';
import { useConfirm } from '../../components/ConfirmDialog.tsx';
import { BusinessLogoUploader } from '../../components/shop/BusinessLogoUploader.tsx';
import { ThemePresetPicker } from '../../components/shop/ThemePresetPicker.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch, downloadAuthorizedFile } from '../../lib/api.ts';
import { parseLoginIdentifier, PASSWORD_MIN_LENGTH } from '../../lib/validation/auth.ts';
import {
  BUSINESS_CATEGORIES,
  BUSINESS_CATEGORY_OPTION_LABELS,
  REVIEW_LANGUAGES,
  REVIEW_LANGUAGE_LABELS,
  categoryDisplayName,
  validateBusinessBannerInput,
  type BusinessCategorySlug,
  type ReviewLanguage,
  type SmartHubThemePreset,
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

interface SaveBusinessResponse {
  business: BusinessDto;
  ownerLogin: { login: string; created: boolean } | null;
}

export function AdminBusinessesPage() {
  const [businesses, setBusinesses] = useState<AdminBusinessItem[]>([]);
  const [users, setUsers] = useState<UserProfileDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [categorySlug, setCategorySlug] = useState<BusinessCategorySlug>('cafe');
  const [categoryCustomName, setCategoryCustomName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [description, setDescription] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [themePreset, setThemePreset] = useState<SmartHubThemePreset>('black');
  const [isPublished, setIsPublished] = useState(true);
  const [createNewBox, setCreateNewBox] = useState(true);
  const [firstStandLabel, setFirstStandLabel] = useState('');
  const [createdQr, setCreatedQr] = useState<{ id: number; publicCode: string; permanentUrl: string } | null>(null);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [ownerUid, setOwnerUid] = useState('');
  const [ownerLoginId, setOwnerLoginId] = useState('');
  const [ownerLoginPassword, setOwnerLoginPassword] = useState('');
  const [preferredLanguages, setPreferredLanguages] = useState<ReviewLanguage[]>(['en', 'hi', 'hinglish']);
  const [savingBiz, setSavingBiz] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const confirm = useConfirm();
  const router = useRouter();

  const resetForm = useCallback(() => {
    setName('');
    setCategorySlug('cafe');
    setCategoryCustomName('');
    setBranchName('');
    setDescription('');
    setBannerUrl('');
    setThemePreset('black');
    setIsPublished(true);
    setCreateNewBox(true);
    setFirstStandLabel('');
    setCreatedQr(null);
    setOwnerUid('');
    setPreferredLanguages(['en', 'hi', 'hinglish']);
  }, []);

  const loadAll = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      apiFetch<{ businesses: AdminBusinessItem[] }>('/api/admin/businesses'),
      apiFetch<{ users: UserProfileDto[] }>('/api/admin/users'),
    ])
      .then(([bizRes, usersRes]) => {
        setBusinesses(bizRes.businesses);
        setUsers(usersRes.users);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load businesses.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    resetForm();
    loadAll();
  }, [loadAll, resetForm]);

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
    const bannerCheck = validateBusinessBannerInput(bannerUrl);
    if (!bannerCheck.valid) {
      setError(bannerCheck.error ?? 'Invalid banner.');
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
        bannerUrl: bannerCheck.normalizedUrl,
        themePreset,
        isPublished,
        ownerUid: ownerUid || undefined,
        ownerLogin: loginId ? { identifier: loginId, password: ownerLoginPassword } : undefined,
        preferredLanguages,
      };
      const res = await apiFetch<SaveBusinessResponse>('/api/admin/businesses', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      let noticeText = !res.ownerLogin
        ? 'Business tenant saved.'
        : res.ownerLogin.created
          ? `Business tenant saved. Login created for ${res.ownerLogin.login}. Share the password with the owner.`
          : `Business tenant saved. Password reset for the existing account ${res.ownerLogin.login}.`;

      let createdBox: { id: number; publicCode: string; permanentUrl: string } | null = null;
      if (createNewBox) {
        try {
          const qrRes = await apiFetch<{ qrCode: QrCodeDto; permanentUrl: string }>(
            `/api/admin/businesses/${res.business.id}/generate-qr`,
            {
              method: 'POST',
              body: JSON.stringify({
                label: firstStandLabel.trim() || `${name.trim()} Main Stand`,
              }),
            }
          );
          createdBox = {
            id: qrRes.qrCode.id,
            publicCode: qrRes.qrCode.publicCode,
            permanentUrl: qrRes.permanentUrl,
          };
          noticeText += ` New dynamic QR stand ${createdBox.publicCode} created and linked to this shop.`;
        } catch (qrErr) {
          noticeText += ` The shop was saved, but the new QR stand failed: ${
            qrErr instanceof Error ? qrErr.message : 'unknown error'
          }. Create one from QR Stands.`;
        }
      }

      resetForm();
      setCreatedQr(createdBox);
      setNotice(noticeText);
      setOwnerLoginId('');
      setOwnerLoginPassword('');
      setFirstStandLabel('');
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save business.');
    } finally {
      setSavingBiz(false);
    }
  };

  const handleDownloadPrintPdf = async () => {
    if (!createdQr) return;
    setDownloadingPdf(true);
    setError(null);
    try {
      await downloadAuthorizedFile(
        `/api/qr-codes/${createdQr.id}/export.pdf`,
        `taptogrow-${createdQr.publicCode}.pdf`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to download the print file.');
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleToggleBusiness = async (biz: AdminBusinessItem) => {
    const currentlyActive = biz.isActive !== false;
    const disable = currentlyActive;
    const ok = await confirm({
      title: disable ? `Disable "${biz.name}"?` : `Enable "${biz.name}"?`,
      message: disable
        ? 'Customers will not see this shop page or its QR stands until you enable it again. The shop data and links are kept.'
        : 'Customers can open this shop page again when it is published.',
      confirmLabel: disable ? 'Disable' : 'Enable',
      cancelLabel: 'Keep it',
      tone: disable ? 'danger' : 'default',
    });
    if (!ok) return;
    setTogglingId(biz.id);
    setError(null);
    setNotice(null);
    try {
      const res = await apiFetch<{ business: BusinessDto }>(`/api/admin/businesses/${biz.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !currentlyActive }),
      });
      setBusinesses((prev) =>
        prev.map((item) => (item.id === biz.id ? { ...item, ...res.business } : item))
      );
      setNotice(`"${biz.name}" was ${currentlyActive ? 'disabled' : 'enabled'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update the business.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <WorkspaceShell
      mode="admin"
      breadcrumb="Admin / Businesses & Smart Hub"
      action={
        <button
          type="button"
          onClick={() => resetForm()}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Shop + Stand</span>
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
          {createdQr && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#68EF3F]/35 bg-[#0B1712] px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-white">
                <QrCode className="h-4 w-4 text-[#68EF3F]" aria-hidden="true" />
                <span>
                  New dynamic QR stand:{' '}
                  <span className="font-mono font-semibold text-[#68EF3F]">{createdQr.publicCode}</span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  disabled={downloadingPdf}
                  onClick={() => void handleDownloadPrintPdf()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#68EF3F] px-3 py-1.5 font-semibold text-[#0B0B0C] hover:bg-[#56DC2E] disabled:opacity-50"
                >
                  {downloadingPdf ? (
                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>Download Print PDF</span>
                </button>
                <a
                  href={`/q/${encodeURIComponent(createdQr.publicCode)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.14] bg-white/[0.06] px-3 py-1.5 font-medium text-white/80 hover:bg-white/[0.10]"
                >
                  <span>Open Smart Hub</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <Link
                  href={`/admin/qr-codes/${createdQr.id}`}
                  className="rounded-lg border border-white/[0.14] bg-white/[0.06] px-3 py-1.5 font-medium text-white/80 hover:bg-white/[0.10]"
                >
                  Open QR Stand Page
                </Link>
              </div>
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
                    const enabled = biz.isActive !== false;
                    return (
                      <div
                        key={biz.id}
                        className="group flex items-stretch transition-colors hover:bg-white/[0.04]"
                      >
                        <button
                          type="button"
                          onClick={() => router.push(`/admin/businesses/${biz.id}/links`)}
                          className="flex-1 min-w-0 text-left pl-5 pr-2 py-3.5"
                          title="Open Smart Hub page editor"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold truncate text-white">
                              {biz.name}
                            </span>
                            <span className="text-[11px] font-mono text-white/55 shrink-0">
                              {categoryDisplayName(biz.categorySlug, biz.categoryCustomName)}
                            </span>
                          </div>
                          <div className="text-xs text-white/50 mt-1 flex items-center justify-between gap-2">
                            <span>{biz.links.length} links · {biz.qrCodes.length} QRs</span>
                            <span
                              className={
                                !enabled
                                  ? 'text-[#FF77B4]'
                                  : biz.isPublished
                                    ? 'text-[#58B58C]'
                                    : 'text-[#FFB37A]'
                              }
                            >
                              {!enabled ? 'Disabled' : biz.isPublished ? 'Published' : 'Draft'}
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleBusiness(biz)}
                          disabled={togglingId === biz.id}
                          aria-label={`${enabled ? 'Disable' : 'Enable'} ${biz.name}`}
                          title={enabled ? 'Disable business' : 'Enable business'}
                          className={`flex shrink-0 flex-col items-center justify-center gap-1 px-3 text-[10px] font-semibold transition-colors disabled:opacity-50 ${
                            enabled
                              ? 'text-white/40 hover:text-[#FF77B4] focus-visible:text-[#FF77B4]'
                              : 'text-[#FF77B4] hover:text-[#68EF3F] focus-visible:text-[#68EF3F]'
                          }`}
                        >
                          {togglingId === biz.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : enabled ? (
                            <PowerOff className="w-3.5 h-3.5" />
                          ) : (
                            <Power className="w-3.5 h-3.5" />
                          )}
                          <span>{enabled ? 'Disable' : 'Enable'}</span>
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
                    <h1 className="text-base font-semibold text-white">New Shop + First Stand</h1>
                  </div>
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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

                  <BusinessLogoUploader
                    value={bannerUrl}
                    onChange={setBannerUrl}
                    label="Business Banner (optional)"
                    kind="banner"
                    hint="Shown across the top of the Smart Hub page."
                  />

                  <div>
                    <span className="block text-xs font-medium text-white/75 mb-2">Page Theme</span>
                    <ThemePresetPicker value={themePreset} onChange={setThemePreset} />
                  </div>

                  <label className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.12] bg-[#141418] p-3 cursor-pointer">
                    <span className="text-xs">
                      <span className="block font-semibold text-white">Published</span>
                      <span className="text-white/55">Customers see this page after scanning your QR stands.</span>
                    </span>
                    <Checkbox checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />
                  </label>

                  <label className="flex items-start justify-between gap-3 rounded-2xl border border-[#68EF3F]/30 bg-[#0B1712] p-3 cursor-pointer">
                        <span className="text-xs">
                          <span className="block font-semibold text-white">
                            Create a new dynamic QR stand now
                          </span>
                          <span className="text-white/55">
                            Makes one dynamic QR stand linked to this shop, ready to print. Its link never changes.
                          </span>
                        </span>
                        <Checkbox
                          checked={createNewBox}
                          onChange={(e) => setCreateNewBox(e.target.checked)}
                        />
                      </label>
                      {createNewBox && (
                        <div>
                          <label htmlFor="first-stand-label" className="block text-xs font-medium text-white/75 mb-1">
                            First stand label (optional)
                          </label>
                          <input
                            id="first-stand-label"
                            type="text"
                            maxLength={120}
                            value={firstStandLabel}
                            onChange={(e) => setFirstStandLabel(e.target.value)}
                            placeholder={`${name.trim() || 'Shop name'} Main Stand`}
                            className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35"
                          />
                          <p className="mt-1.5 text-[11px] text-white/45">
                            Only admins see this. It helps tell stands apart in lists and analytics.
                          </p>
                        </div>
                      )}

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
                  </div>

                  <button
                    type="submit"
                    disabled={savingBiz}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                  >
                    {savingBiz ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>{createNewBox ? 'Create Shop + First Stand' : 'Create Shop'}</span>
                  </button>
                </form>
              </section>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
