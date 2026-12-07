'use client';

import {
  BarChart3,
  Building2,
  ExternalLink,
  Loader2,
  MousePointerClick,
  Save,
  Smartphone,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { BusinessLogoUploader } from '../../components/BusinessLogoUploader.tsx';
import { Checkbox } from '../../components/Checkbox.tsx';
import { ShopLinksEditor } from '../../components/ShopLinksEditor.tsx';
import { SmartHubView } from '../../components/SmartHubView.tsx';
import { StatusText } from '../../components/StatusText.tsx';
import { ThemePresetPicker } from '../../components/ThemePresetPicker.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import {
  BUSINESS_CATEGORIES,
  BUSINESS_CATEGORY_OPTION_LABELS,
  REVIEW_LANGUAGES,
  REVIEW_LANGUAGE_LABELS,
  categoryDisplayName,
  validateBusinessLogoInput,
  type BusinessCategorySlug,
  type ReviewLanguage,
  type SmartHubThemePreset,
} from '../../lib/validation/qr.ts';
import type {
  BusinessDto,
  BusinessHubAnalyticsDto,
  BusinessLinkDto,
  BusinessUsageDto,
  CategoryCatalogDto,
  PublicSmartHubDto,
  QrCodeDto,
} from '../../types/domain.ts';
import { Select } from '../../components/Select.tsx';

interface BusinessProfileResponse {
  business: BusinessDto | null;
  links: BusinessLinkDto[];
  usage: BusinessUsageDto | null;
  qrCodes: QrCodeDto[];
  categories: CategoryCatalogDto[];
}

export function CustomerBusinessPage() {
  const [data, setData] = useState<BusinessProfileResponse | null>(null);
  const [hubAnalytics, setHubAnalytics] = useState<BusinessHubAnalyticsDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [categorySlug, setCategorySlug] = useState<BusinessCategorySlug>('cafe');
  const [categoryCustomName, setCategoryCustomName] = useState('');
  const [branchName, setBranchName] = useState('');
  const [publicAddress, setPublicAddress] = useState('');
  const [openingHours, setOpeningHours] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [themePreset, setThemePreset] = useState<SmartHubThemePreset>('obsidian_neon');
  const [isPublished, setIsPublished] = useState(true);
  const [preferredLanguages, setPreferredLanguages] = useState<ReviewLanguage[]>(['en', 'hi', 'hinglish']);
  const [aiAssistantEnabled, setAiAssistantEnabled] = useState(true);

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
          setName(res.business.name);
          setCategorySlug(res.business.categorySlug);
          setCategoryCustomName(res.business.categoryCustomName ?? '');
          setBranchName(res.business.branchName ?? '');
          setPublicAddress(res.business.publicAddress ?? '');
          setOpeningHours(res.business.openingHours ?? '');
          setContactPhone(res.business.contactPhone ?? '');
          setDescription(res.business.description ?? '');
          setLogoUrl(res.business.logoUrl ?? '');
          setThemePreset(res.business.themePreset ?? 'obsidian_neon');
          setIsPublished(res.business.isPublished ?? true);
          setPreferredLanguages(
            res.business.preferredLanguages?.length
              ? res.business.preferredLanguages
              : ['en', 'hi', 'hinglish']
          );
          setAiAssistantEnabled(res.business.aiAssistantEnabled);
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load business profile.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleLanguage = (lang: ReviewLanguage) => {
    setPreferredLanguages((prev) => {
      if (prev.includes(lang)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter((l) => l !== lang);
      }
      return [...prev, lang];
    });
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const logoCheck = validateBusinessLogoInput(logoUrl);
    if (!logoCheck.valid) {
      setError(logoCheck.error ?? 'Invalid logo.');
      return;
    }
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await apiFetch('/api/business/profile', {
        method: 'PUT',
        body: JSON.stringify({
          name: name.trim(),
          categorySlug,
          categoryCustomName: categoryCustomName.trim() || null,
          branchName: branchName.trim() || null,
          publicAddress: publicAddress.trim() || null,
          openingHours: openingHours.trim() || null,
          contactPhone: contactPhone.trim() || null,
          description: description.trim() || null,
          logoUrl: logoCheck.normalizedUrl,
          themePreset,
          isPublished,
          preferredLanguages,
          aiAssistantEnabled,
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

  const activeCategory = data?.categories.find((c) => c.slug === categorySlug) ?? null;
  const categoryName = categoryDisplayName(categorySlug, categoryCustomName);

  // The page exactly as a customer would see it, built from the form as it is being edited.
  const previewLinks = data?.links ?? [];
  const previewHub: PublicSmartHubDto = {
    found: true,
    publicCode: 'PREVIEW01',
    status: 'active',
    isPreview: true,
    business: {
      name: name.trim(),
      categorySlug,
      categoryName,
      branchName: branchName.trim() || null,
      publicAddress: publicAddress.trim() || null,
      openingHours: openingHours.trim() || null,
      contactPhone: contactPhone.trim() || null,
      description: description.trim() || null,
      logoUrl: validateBusinessLogoInput(logoUrl).normalizedUrl,
      themePreset,
      isPublished,
      preferredLanguages,
      aiAssistantEnabled,
    },
    links: previewLinks,
    googleReviewUrl:
      previewLinks.find((l) => l.linkType === 'google_review' && l.isEnabled)?.destinationUrl ?? null,
    tags: [],
  };
  const usagePct =
    data?.usage && data.usage.limit > 0
      ? Math.min(100, Math.round((data.usage.used / data.usage.limit) * 100))
      : 0;

  return (
    <WorkspaceShell mode="customer" breadcrumb="Dashboard / Shop Page">
      {loading ? (
        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-12 flex items-center justify-center gap-2 text-sm text-white/60">
          <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
          <span>Loading business workspace…</span>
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

          {/* Top Stats & Quota Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-[#0D0D10] border border-white/[0.12] rounded-2xl p-5">
              <div className="text-xs font-medium text-white/55">Business Category</div>
              <div className="text-xl font-bold text-white mt-1.5">
                {categoryName}
              </div>
              <div className="text-xs text-[#68EF3F] mt-1 font-mono">
                {activeCategory?.tags.length ?? 0} active review tags
              </div>
            </div>

            <div className="bg-[#0D0D10] border border-white/[0.12] rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs font-medium text-white/55">
                <span>Monthly AI Quota</span>
                <span className="font-mono">{data?.usage?.periodKey ?? 'Current'}</span>
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
                {data?.usage ? `${data.usage.used} / ${data.usage.limit}` : '0 / 250'}
              </div>
              <div className="mt-2.5 h-2 w-full rounded-full bg-white/[0.08] overflow-hidden">
                <div className="h-full bg-[#68EF3F]" style={{ width: `${usagePct}%` }} />
              </div>
            </div>

            <div className="bg-[#0D0D10] border border-white/[0.12] rounded-2xl p-5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-white/55">
                <BarChart3 className="w-3.5 h-3.5 text-[#68EF3F]" />
                <span>Smart Hub Visits</span>
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
                {hubAnalytics?.totalVisitsAllTime ?? 0}
              </div>
              <div className="text-xs text-white/50 mt-1">
                {hubAnalytics?.totalVisitsInWindow ?? 0} in last 14 days
              </div>
            </div>

            <div className="bg-[#0D0D10] border border-white/[0.12] rounded-2xl p-5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-white/55">
                <MousePointerClick className="w-3.5 h-3.5 text-[#A9B2FF]" />
                <span>Button Clicks</span>
              </div>
              <div className="text-xl font-bold font-mono text-white mt-1.5 tabular-nums">
                {hubAnalytics?.totalClicksAllTime ?? 0}
              </div>
              <div className="text-xs text-white/50 mt-1">
                {data?.links.filter((l) => l.isEnabled).length ?? 0} active links ·{' '}
                {hubAnalytics?.totalClicksInWindow ?? 0} recent
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
            {/* Business Profile & AI Settings */}
            <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
              <div className="flex items-center gap-2 pb-4 border-b border-white/[0.10]">
                <Building2 className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
                <h1 className="text-base font-semibold text-white">
                  Shop Page Details
                </h1>
              </div>

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="biz-name" className="block text-xs font-medium text-white/75 mb-1.5">
                      Business Name
                    </label>
                    <input
                      id="biz-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g., Harbor Coffee Roasters"
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="biz-cat" className="block text-xs font-medium text-white/75 mb-1.5">
                      Verified Category
                    </label>
                    <Select
                      id="biz-cat"
                      value={categorySlug}
                      onChange={(e) => setCategorySlug(e.target.value as BusinessCategorySlug)}
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    >
                      {BUSINESS_CATEGORIES.map((slug) => (
                        <option key={slug} value={slug}>
                          {BUSINESS_CATEGORY_OPTION_LABELS[slug]}
                        </option>
                      ))}
                    </Select>
                  </div>
                </div>

                {categorySlug === 'other' && (
                  <div>
                    <label htmlFor="biz-cat-custom" className="block text-xs font-medium text-white/75 mb-1.5">
                      Custom Business Category
                    </label>
                    <input
                      id="biz-cat-custom"
                      type="text"
                      maxLength={60}
                      value={categoryCustomName}
                      onChange={(e) => setCategoryCustomName(e.target.value)}
                      placeholder="e.g., Photography Studio, Yoga Studio, Event Planner"
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    />
                    <p className="mt-1.5 text-[11px] text-white/45">
                      Shown on your page instead of “General Business”. Leave blank to keep the default.
                    </p>
                  </div>
                )}

                <BusinessLogoUploader value={logoUrl} onChange={setLogoUrl} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="biz-branch" className="block text-xs font-medium text-white/75 mb-1.5">
                      Branch / Neighborhood (optional)
                    </label>
                    <input
                      id="biz-branch"
                      type="text"
                      value={branchName}
                      onChange={(e) => setBranchName(e.target.value)}
                      placeholder="e.g., Indiranagar"
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="biz-phone" className="block text-xs font-medium text-white/75 mb-1.5">
                      Public Contact Phone (optional)
                    </label>
                    <input
                      id="biz-phone"
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="biz-address" className="block text-xs font-medium text-white/75 mb-1.5">
                      Public Address (optional)
                    </label>
                    <input
                      id="biz-address"
                      type="text"
                      value={publicAddress}
                      onChange={(e) => setPublicAddress(e.target.value)}
                      placeholder="100 Feet Rd, Bengaluru"
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    />
                  </div>
                  <div>
                    <label htmlFor="biz-hours" className="block text-xs font-medium text-white/75 mb-1.5">
                      Opening Hours (optional)
                    </label>
                    <input
                      id="biz-hours"
                      type="text"
                      value={openingHours}
                      onChange={(e) => setOpeningHours(e.target.value)}
                      placeholder="Mon–Sun · 8 AM – 10 PM"
                      className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                    />
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-white/75 mb-2">
                    Smart Hub Theme Preset
                  </span>
                  <ThemePresetPicker value={themePreset} onChange={setThemePreset} />
                </div>

                <div>
                  <label htmlFor="biz-desc" className="block text-xs font-medium text-white/75 mb-1.5">
                    Tagline under your shop name (optional)
                  </label>
                  <textarea
                    id="biz-desc"
                    rows={2}
                    maxLength={320}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Specialty coffee & fresh sourdough daily"
                    className="w-full px-3 py-2 text-sm bg-[#141418] border border-white/[0.16] rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-[#68EF3F]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-white/75 mb-2">
                    Supported AI Review Languages
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {REVIEW_LANGUAGES.map((lang) => {
                      const active = preferredLanguages.includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() => toggleLanguage(lang)}
                          className={`px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors ${
                            active
                              ? 'bg-[#68EF3F] border-[#68EF3F] text-[#0B0B0C] font-semibold'
                              : 'bg-[#141418] border-white/[0.14] text-white/75 hover:bg-white/[0.08]'
                          }`}
                        >
                          {REVIEW_LANGUAGE_LABELS[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#141418] border border-white/[0.12] cursor-pointer">
                  <span className="text-xs">
                    <span className="font-semibold text-white block">Public Smart Hub Visibility</span>
                    <span className="text-white/55">
                      Allow customers scanning your QR codes to view your Smart Hub
                    </span>
                  </span>
                  <Checkbox
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#141418] border border-white/[0.12] cursor-pointer">
                  <span className="flex items-center gap-2.5 text-xs">
                    <Sparkles className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
                    <span>
                      <span className="font-semibold text-white block">AI Review Assistant</span>
                      <span className="text-white/55">
                        Offer optional AI drafting alongside direct Google reviews
                      </span>
                    </span>
                  </span>
                  <Checkbox
                    checked={aiAssistantEnabled}
                    onChange={(e) => setAiAssistantEnabled(e.target.checked)}
                  />
                </label>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Shop Page</span>
                </button>
              </form>
            </section>

              <ShopLinksEditor
                links={data?.links ?? []}
                disabled={!data?.business}
                onChanged={loadData}
              />

            <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
              <div className="px-6 py-4 border-b border-white/[0.10]">
                <h2 className="text-sm font-semibold text-white">Your QR Boxes</h2>
              </div>
              {!data?.qrCodes.length ? (
                <div className="p-6 text-xs text-white/55">No QR boxes yet. FolioQR sets them up for your shop.</div>
              ) : (
                <div className="divide-y divide-white/[0.08]">
                  {data.qrCodes.map((qr) => (
                    <div key={qr.id} className="px-6 py-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-bold text-white">{qr.publicCode}</span>
                          <StatusText status={qr.status} />
                        </div>
                        <div className="text-xs font-mono text-white/50 truncate mt-1">
                          {qr.destinationLabel ? `${qr.destinationLabel} · ` : ''}/q/{qr.publicCode}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Link
                          href={`/review/${encodeURIComponent(qr.publicCode)}`}
                          target="_blank"
                          className="text-xs text-[#68EF3F] hover:underline"
                        >
                          Review Page
                        </Link>
                        <a
                          href={`/q/${encodeURIComponent(qr.publicCode)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-white/50 hover:text-white"
                          aria-label="Open QR link"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

              <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6">
                <div className="flex items-center gap-2 pb-3 border-b border-white/[0.10]">
                  <Tag className="w-4 h-4 text-[#FFB37A]" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-white">
                    Category Experience Tags ({categoryName})
                  </h2>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeCategory?.tags.map((t) => (
                    <span
                      key={t.id}
                      className="px-2.5 py-1 rounded-lg bg-[#141418] border border-white/[0.12] text-[11px] text-white/80"
                    >
                      {t.label}
                    </span>
                  ))}
                </div>
              </section>
            </div>

            {/* Live preview of the page customers see */}
            <aside className="lg:col-span-5 lg:self-start lg:sticky lg:top-24 space-y-3">
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <Smartphone className="w-4 h-4 text-[#68EF3F]" aria-hidden="true" />
                  <span>What customers see</span>
                </div>
                {data?.qrCodes[0] && (
                  <a
                    href={`/q/${encodeURIComponent(data.qrCodes[0].publicCode)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#68EF3F] hover:underline"
                  >
                    <span>Open live page</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
              <SmartHubView hub={previewHub} embeddedPreview showPreviewBanner={false} />
              <p className="px-1 text-xs text-white/50 leading-relaxed">
                {isPublished
                  ? 'The preview follows what you type. Details go live when you save; links go live straight away.'
                  : 'Your page is hidden right now. Turn on visibility and save to show it to customers.'}
              </p>
            </aside>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
