'use client';

import {
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Loader2,
  MousePointerClick,
  QrCode,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { QrStylePreview } from '../../components/QrStylePreview.tsx';
import { StatusText } from '../../components/StatusText.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { ShopLinksEditor } from '../../components/shop/ShopLinksEditor.tsx';
import {
  ShopPageDetailsForm,
  type ShopPageFormValues,
} from '../../components/shop/ShopPageDetailsForm.tsx';
import { ShopPagePreview } from '../../components/shop/ShopPagePreview.tsx';
import { apiFetch } from '../../lib/api.ts';
import {
  categoryDisplayName,
  validateBusinessBannerInput,
  validateBusinessLogoInput,
} from '../../lib/validation/qr.ts';
import type {
  BusinessDto,
  BusinessHubAnalyticsDto,
  BusinessLinkDto,
  CategoryCatalogDto,
  PublicSmartHubDto,
  QrCodeDto,
} from '../../types/domain.ts';

interface BusinessProfileResponse {
  business: BusinessDto | null;
  links: BusinessLinkDto[];
  qrCodes: QrCodeDto[];
  categories: CategoryCatalogDto[];
}

const EMPTY_FORM: ShopPageFormValues = {
  name: '',
  categorySlug: 'cafe',
  categoryCustomName: '',
  branchName: '',
  publicAddress: '',
  openingHours: '',
  contactPhone: '',
  description: '',
  logoUrl: '',
  bannerUrl: '',
  themePreset: 'black',
  isPublished: true,
  preferredLanguages: ['en', 'hi', 'hinglish'],
};

export function CustomerBusinessPage() {
  const [data, setData] = useState<BusinessProfileResponse | null>(null);
  const [hubAnalytics, setHubAnalytics] = useState<BusinessHubAnalyticsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState<ShopPageFormValues>(EMPTY_FORM);
  const [copied, setCopied] = useState(false);
  const [previewQr, setPreviewQr] = useState<{ publicCode: string; label: string | null } | null>(
    null
  );
  const closePreview = useCallback(() => setPreviewQr(null), []);

  const patchForm = useCallback((patch: Partial<ShopPageFormValues>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const loadData = useCallback(() => {
    setLoading(true);
    setError(null);
    Promise.all([
      apiFetch<BusinessProfileResponse>('/api/business/profile'),
      apiFetch<BusinessHubAnalyticsDto>('/api/business/analytics').catch(
        () => null
      ),
    ])
      .then(([res, analRes]) => {
        setData(res);
        setHubAnalytics(analRes);
        if (res.business) {
          const biz = res.business;
          setForm({
            name: biz.name,
            categorySlug: biz.categorySlug,
            categoryCustomName: biz.categoryCustomName ?? '',
            branchName: biz.branchName ?? '',
            publicAddress: biz.publicAddress ?? '',
            openingHours: biz.openingHours ?? '',
            contactPhone: biz.contactPhone ?? '',
            description: biz.description ?? '',
            logoUrl: biz.logoUrl ?? '',
            bannerUrl: biz.bannerUrl ?? '',
            themePreset: biz.themePreset ?? 'black',
            isPublished: biz.isPublished ?? true,
            preferredLanguages: biz.preferredLanguages?.length
              ? biz.preferredLanguages
              : ['en', 'hi', 'hinglish'],
          });
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load business profile.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const logoCheck = validateBusinessLogoInput(form.logoUrl);
    if (!logoCheck.valid) {
      setError(logoCheck.error ?? 'Invalid logo.');
      return;
    }
    const bannerCheck = validateBusinessBannerInput(form.bannerUrl);
    if (!bannerCheck.valid) {
      setError(bannerCheck.error ?? 'Invalid banner.');
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch('/api/business/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: form.name.trim(),
          categorySlug: form.categorySlug,
          categoryCustomName: form.categoryCustomName.trim() || null,
          branchName: form.branchName.trim() || null,
          publicAddress: form.publicAddress.trim() || null,
          openingHours: form.openingHours.trim() || null,
          contactPhone: form.contactPhone.trim() || null,
          description: form.description.trim() || null,
          logoUrl: logoCheck.normalizedUrl,
          bannerUrl: bannerCheck.normalizedUrl,
          themePreset: form.themePreset,
          isPublished: form.isPublished,
          preferredLanguages: form.preferredLanguages,
        }),
      });
      setNotice('Shop page saved. Customers see the changes on their next scan.');
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save business profile.');
    } finally {
      setSaving(false);
    }
  };

  const categoryName = categoryDisplayName(form.categorySlug, form.categoryCustomName);
  const firstQr = data?.qrCodes[0];
  const liveHref = firstQr ? `/q/${encodeURIComponent(firstQr.publicCode)}` : undefined;

  const handleCopyLiveLink = async () => {
    if (!firstQr) return;
    try {
      const url = `${window.location.origin}/q/${encodeURIComponent(firstQr.publicCode)}`;
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  // The page exactly as a customer would see it, built from the form as it is being edited.
  const previewLinks = data?.links ?? [];
  const previewHub: PublicSmartHubDto = {
    found: true,
    publicCode: 'PREVIEW01',
    status: 'active',
    isPreview: true,
    business: {
      name: form.name.trim(),
      categorySlug: form.categorySlug,
      categoryName,
      branchName: form.branchName.trim() || null,
      publicAddress: form.publicAddress.trim() || null,
      openingHours: form.openingHours.trim() || null,
      contactPhone: form.contactPhone.trim() || null,
      description: form.description.trim() || null,
      logoUrl: validateBusinessLogoInput(form.logoUrl).normalizedUrl,
      bannerUrl: validateBusinessBannerInput(form.bannerUrl).normalizedUrl,
      themePreset: form.themePreset,
      isPublished: form.isPublished,
      preferredLanguages: form.preferredLanguages,
    },
    links: previewLinks,
    googleReviewUrl:
      previewLinks.find((l) => l.linkType === 'google_review' && l.isEnabled)?.destinationUrl ?? null,
    tags: [],
  };

  const boxes = data?.qrCodes ?? [];
  const enabledLinks = data?.links.filter((l) => l.isEnabled).length ?? 0;
  const checklist = [
    { label: 'Business name', done: form.name.trim().length >= 2 },
    { label: 'Logo', done: Boolean(validateBusinessLogoInput(form.logoUrl).normalizedUrl) },
    { label: 'Banner', done: Boolean(validateBusinessBannerInput(form.bannerUrl).normalizedUrl) },
    { label: 'Phone number', done: form.contactPhone.trim().length > 0 },
    { label: 'Page theme', done: Boolean(form.themePreset) },
    { label: 'Action links', done: enabledLinks > 0 },
    { label: 'Published', done: form.isPublished },
  ];
  const completedCount = checklist.filter((item) => item.done).length;

  return (
    <WorkspaceShell mode="customer" breadcrumb="Dashboard / Shop Page">
      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-3xl border border-white/[0.12] bg-[#0D0D10] p-12 text-sm text-white/60">
          <Loader2 className="h-4 w-4 animate-spin text-[#68EF3F]" />
          <span>Loading business workspace…</span>
        </div>
      ) : (
        <div className="space-y-6">
          {error && (
            <div className="rounded-2xl border border-[#FF77B4]/35 bg-[#230E18] px-4 py-3 text-sm text-[#FF77B4]">
              {error}
            </div>
          )}
          {notice && (
            <div className="rounded-2xl border border-[#58B58C]/35 bg-[#0F241B] px-4 py-3 text-sm text-[#58B58C]">
              {notice}
            </div>
          )}

          {/* Shop page hero */}
          <section className="relative overflow-hidden rounded-[28px] border border-white/[0.12] bg-[#0B1712] p-6 sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 88% 12%, rgba(104,239,63,0.28), transparent 42%), radial-gradient(circle at 4% 96%, rgba(255,255,255,0.08), transparent 40%)',
              }}
            />
            <div className="relative flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#68EF3F]">
                  <span className="grid size-5 place-items-center rounded-md bg-white">
                    <img src="/logo-mark.png" alt="" width={16} height={16} className="size-4 object-contain" />
                  </span>
                  <span>Taptogrow · Smart Business</span>
                </div>
                <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white">
                  Edit Shop Page
                </h1>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/65">
                  Your one-page Smart Hub. Set shop details, banner, logo, theme and shop links here.
                  Use QR Preview in Your QR Stands below to see your QR codes in three styles.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold ${
                    form.isPublished
                      ? 'border-[#68EF3F]/40 bg-[#68EF3F]/15 text-[#68EF3F]'
                      : 'border-[#FFB37A]/40 bg-[#FFB37A]/10 text-[#FFB37A]'
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${form.isPublished ? 'bg-[#68EF3F]' : 'bg-[#FFB37A]'}`}
                    aria-hidden="true"
                  />
                  {form.isPublished ? 'Published' : 'Draft'}
                </span>
                {firstQr && (
                  <button
                    type="button"
                    onClick={handleCopyLiveLink}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.16] bg-white/[0.07] px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-white/[0.12]"
                  >
                    {copied ? (
                      <Check className="h-3 w-3 text-[#68EF3F]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{copied ? 'Link copied' : 'Copy live link'}</span>
                  </button>
                )}
                {liveHref && (
                  <a
                    href={liveHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#68EF3F] px-3.5 py-1.5 text-[11px] font-semibold text-[#0B0B0C] hover:bg-[#56DC2E]"
                  >
                    <span>Open live page</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Shop stats */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.12] bg-[#0D0D10] p-5">
              <div className="text-xs font-medium text-white/55">Business Category</div>
              <div className="mt-1.5 text-xl font-bold text-white">{categoryName}</div>
              <div className="mt-1 font-mono text-xs text-[#68EF3F]">
                {boxes.length} QR stand{boxes.length === 1 ? '' : 's'} linked
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.12] bg-[#0D0D10] p-5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-white/55">
                <BarChart3 className="h-3.5 w-3.5 text-[#68EF3F]" />
                <span>Smart Hub Visits</span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-white tabular-nums">
                {hubAnalytics?.totalVisitsAllTime ?? 0}
              </div>
              <div className="mt-1 text-xs text-white/50">
                {hubAnalytics?.totalVisitsInWindow ?? 0} in last 14 days
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.12] bg-[#0D0D10] p-5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-white/55">
                <MousePointerClick className="h-3.5 w-3.5 text-[#68EF3F]" />
                <span>Button Clicks</span>
              </div>
              <div className="mt-1.5 text-xl font-bold text-white tabular-nums">
                {hubAnalytics?.totalClicksAllTime ?? 0}
              </div>
              <div className="mt-1 text-xs text-white/50">
                {enabledLinks} active links ·{' '}
                {hubAnalytics?.totalClicksInWindow ?? 0} recent
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              {/* Page checklist */}
              <section className="rounded-2xl border border-white/[0.12] bg-[#0D0D10] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
                    Page setup
                  </h2>
                  <span className="font-mono text-[11px] text-[#68EF3F]">
                    {completedCount}/{checklist.length} done
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {checklist.map((item) => (
                    <span
                      key={item.label}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
                        item.done
                          ? 'border-[#68EF3F]/30 bg-[#68EF3F]/10 text-[#68EF3F]'
                          : 'border-white/[0.12] bg-white/[0.04] text-white/45'
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Circle className="h-3 w-3" aria-hidden="true" />
                      )}
                      {item.label}
                    </span>
                  ))}
                </div>
              </section>

              <ShopPageDetailsForm
                values={form}
                onChange={patchForm}
                saving={saving}
                onSubmit={handleSaveProfile}
              />

              <ShopLinksEditor
                links={data?.links ?? []}
                disabled={!data?.business}
                onChanged={loadData}
              />

              <section className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0D0D10]">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.10] px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#68EF3F]" aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-white">Your QR Stands</h2>
                  </div>
                  <span className="text-[11px] text-white/45">See your QR codes in three styles</span>
                </div>
                {!boxes.length ? (
                  <div className="p-6 text-xs text-white/55">
                    No QR stands yet. Taptogrow sets them up for your shop.
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.08]">
                    {boxes.map((qr) => (
                      <div
                        key={qr.id}
                        className="flex items-center justify-between gap-3 px-6 py-3.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-bold text-white">
                              {qr.publicCode}
                            </span>
                            <StatusText status={qr.status} />
                          </div>
                          <div className="mt-1 truncate font-mono text-xs text-white/50">
                            {qr.destinationLabel ? `${qr.destinationLabel} · ` : ''}/q/{qr.publicCode}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewQr({
                                publicCode: qr.publicCode,
                                label: qr.destinationLabel ?? null,
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline"
                          >
                            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>QR Preview</span>
                          </button>
                          <a
                            href={`/q/${encodeURIComponent(qr.publicCode)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-white/50 hover:text-white"
                            aria-label="Open QR link"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <ShopPagePreview hub={previewHub} liveHref={liveHref} isPublished={form.isPublished} />
          </div>

          {previewQr && (
            <QrStylePreview
              publicCode={previewQr.publicCode}
              label={previewQr.label}
              onClose={closePreview}
            />
          )}
        </div>
      )}
    </WorkspaceShell>
  );
}
