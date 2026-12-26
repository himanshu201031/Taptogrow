'use client';

import {
  AlignLeft,
  Building2,
  Clock,
  Eye,
  Globe2,
  Image as ImageIcon,
  Languages,
  LayoutGrid,
  Loader2,
  MapPin,
  Palette,
  Phone,
  Save,
  Store,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { Checkbox } from '../Checkbox.tsx';
import { Select } from '../Select.tsx';
import {
  BUSINESS_CATEGORIES,
  BUSINESS_CATEGORY_OPTION_LABELS,
  REVIEW_LANGUAGES,
  REVIEW_LANGUAGE_LABELS,
  type BusinessCategorySlug,
  type ReviewLanguage,
  type SmartHubThemePreset,
} from '../../lib/validation/qr.ts';
import { BusinessLogoUploader } from './BusinessLogoUploader.tsx';
import { ThemePresetPicker } from './ThemePresetPicker.tsx';

export interface ShopPageFormValues {
  name: string;
  categorySlug: BusinessCategorySlug;
  categoryCustomName: string;
  branchName: string;
  publicAddress: string;
  openingHours: string;
  contactPhone: string;
  description: string;
  logoUrl: string;
  bannerUrl: string;
  themePreset: SmartHubThemePreset;
  isPublished: boolean;
  preferredLanguages: ReviewLanguage[];
}

const FIELD =
  'w-full px-3.5 py-2.5 text-sm bg-[#141418] border border-white/[0.14] rounded-xl text-white placeholder:text-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-colors hover:border-white/[0.24] focus:outline-none focus:border-[#68EF3F] focus:ring-2 focus:ring-[#68EF3F]/25';
const FIELD_WITH_ICON = `${FIELD} pl-10`;
const LABEL = 'mb-1.5 flex items-center gap-1.5 text-xs font-medium text-white/80';

function FieldIcon({ icon: Icon, active = false }: { icon: LucideIcon; active?: boolean }) {
  return (
    <span
      className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${
        active ? 'text-[#68EF3F]' : 'text-white/40'
      }`}
      aria-hidden="true"
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

function SectionTitle({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#68EF3F]">
      <span className="grid size-5 place-items-center rounded-md bg-[#68EF3F]/12">
        <Icon className="h-3 w-3" aria-hidden="true" />
      </span>
      <span>{children}</span>
    </div>
  );
}

export function ShopPageDetailsForm({
  values,
  onChange,
  saving,
  onSubmit,
}: {
  values: ShopPageFormValues;
  onChange: (patch: Partial<ShopPageFormValues>) => void;
  saving: boolean;
  onSubmit: (e: FormEvent) => void;
}) {
  const toggleLanguage = (lang: ReviewLanguage) => {
    const active = values.preferredLanguages.includes(lang);
    if (active && values.preferredLanguages.length === 1) return; // Keep at least one
    onChange({
      preferredLanguages: active
        ? values.preferredLanguages.filter((l) => l !== lang)
        : [...values.preferredLanguages, lang],
    });
  };

  const hasPhone = values.contactPhone.trim().length > 0;

  return (
    <section className="overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0D0D10] shadow-[0_24px_60px_-38px_rgba(104,239,63,0.35)]">
      <div className="relative flex items-center gap-3 border-b border-white/[0.10] px-6 py-4">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#68EF3F]/45 to-transparent"
        />
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#12301F] to-[#0B1712] text-[#68EF3F] ring-1 ring-[#68EF3F]/25">
          <Building2 className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-white">Shop Page Details</h2>
          <p className="text-[11px] text-white/50">
            This is the Smart Hub page customers see after scanning your QR stand.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-5 p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="biz-name" className={LABEL}>
              <Store className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
              Business Name
            </label>
            <div className="relative">
              <FieldIcon icon={Store} active={values.name.trim().length > 0} />
              <input
                id="biz-name"
                type="text"
                required
                value={values.name}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder="e.g., Harbor Coffee Roasters"
                className={FIELD_WITH_ICON}
              />
            </div>
          </div>
          <div>
            <label htmlFor="biz-cat" className={LABEL}>
              <LayoutGrid className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
              Business Category
            </label>
            <div className="relative">
              <FieldIcon icon={LayoutGrid} active />
              <Select
                id="biz-cat"
                value={values.categorySlug}
                onChange={(e) => onChange({ categorySlug: e.target.value as BusinessCategorySlug })}
                className={FIELD_WITH_ICON}
              >
                {BUSINESS_CATEGORIES.map((slug) => (
                  <option key={slug} value={slug}>
                    {BUSINESS_CATEGORY_OPTION_LABELS[slug]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        {values.categorySlug === 'other' && (
          <div>
            <label htmlFor="biz-cat-custom" className={LABEL}>
              <Tag className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
              Custom Business Category
            </label>
            <div className="relative">
              <FieldIcon icon={Tag} active={values.categoryCustomName.trim().length > 0} />
              <input
                id="biz-cat-custom"
                type="text"
                maxLength={60}
                value={values.categoryCustomName}
                onChange={(e) => onChange({ categoryCustomName: e.target.value })}
                placeholder="e.g., Yoga Studio, Event Planner, Printing Shop"
                className={FIELD_WITH_ICON}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-white/45">
              Shown on your page instead of “General Business”. Leave blank to keep the default.
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-white/[0.10] bg-white/[0.02] p-4">
          <SectionTitle icon={ImageIcon}>Branding</SectionTitle>
          <div className="mt-3 space-y-4">
            <BusinessLogoUploader
              value={values.bannerUrl}
              onChange={(bannerUrl) => onChange({ bannerUrl })}
              label="Business Banner (optional)"
              kind="banner"
              hint="Shown across the top of your page. A QR stand cover image overrides this banner."
            />

            <BusinessLogoUploader
              value={values.logoUrl}
              onChange={(logoUrl) => onChange({ logoUrl })}
              hint="Shown in the center of your page."
            />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.10] bg-white/[0.02] p-4">
          <SectionTitle icon={MapPin}>Contact &amp; Location</SectionTitle>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="biz-phone" className={LABEL}>
                <Phone className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
                Public Contact Phone (optional)
              </label>
              <div className="relative">
                <FieldIcon icon={Phone} active={hasPhone} />
                <input
                  id="biz-phone"
                  type="tel"
                  inputMode="tel"
                  value={values.contactPhone}
                  onChange={(e) => onChange({ contactPhone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className={FIELD_WITH_ICON}
                />
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/45">
                <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                {hasPhone
                  ? 'A phone icon and tap-to-call link will show on your page.'
                  : 'Add a number to show a phone icon and tap-to-call link.'}
              </p>
            </div>
            <div>
              <label htmlFor="biz-branch" className={LABEL}>
                <MapPin className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
                Branch / Neighborhood (optional)
              </label>
              <div className="relative">
                <FieldIcon icon={MapPin} active={values.branchName.trim().length > 0} />
                <input
                  id="biz-branch"
                  type="text"
                  value={values.branchName}
                  onChange={(e) => onChange({ branchName: e.target.value })}
                  placeholder="e.g., Indiranagar"
                  className={FIELD_WITH_ICON}
                />
              </div>
            </div>
            <div>
              <label htmlFor="biz-address" className={LABEL}>
                <MapPin className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
                Public Address (optional)
              </label>
              <div className="relative">
                <FieldIcon icon={MapPin} active={values.publicAddress.trim().length > 0} />
                <input
                  id="biz-address"
                  type="text"
                  value={values.publicAddress}
                  onChange={(e) => onChange({ publicAddress: e.target.value })}
                  placeholder="100 Feet Rd, Bengaluru"
                  className={FIELD_WITH_ICON}
                />
              </div>
            </div>
            <div>
              <label htmlFor="biz-hours" className={LABEL}>
                <Clock className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
                Opening Hours (optional)
              </label>
              <div className="relative">
                <FieldIcon icon={Clock} active={values.openingHours.trim().length > 0} />
                <input
                  id="biz-hours"
                  type="text"
                  value={values.openingHours}
                  onChange={(e) => onChange({ openingHours: e.target.value })}
                  placeholder="Mon–Sun · 8 AM – 10 PM"
                  className={FIELD_WITH_ICON}
                />
              </div>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="biz-desc" className={LABEL}>
            <AlignLeft className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
            Tagline under your shop name (optional)
          </label>
          <textarea
            id="biz-desc"
            rows={2}
            maxLength={320}
            value={values.description}
            onChange={(e) => onChange({ description: e.target.value })}
            placeholder="Specialty coffee & fresh sourdough daily"
            className={FIELD}
          />
          <div className="mt-1 text-right text-[11px] text-white/35 tabular-nums">
            {values.description.length}/320
          </div>
        </div>

        <div>
          <SectionTitle icon={Palette}>Page Theme</SectionTitle>
          <div className="mt-2">
            <ThemePresetPicker
              value={values.themePreset}
              onChange={(themePreset) => onChange({ themePreset })}
            />
          </div>
        </div>

        <div>
          <SectionTitle icon={Languages}>Review Languages</SectionTitle>
          <div className="mt-2 flex flex-wrap gap-2">
            {REVIEW_LANGUAGES.map((lang) => {
              const active = values.preferredLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLanguage(lang)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors motion-reduce:transition-none ${
                    active
                      ? 'border-[#68EF3F] bg-[#68EF3F] font-semibold text-[#0B0B0C]'
                      : 'border-white/[0.14] bg-[#141418] text-white/75 hover:border-white/[0.24] hover:bg-white/[0.08]'
                  }`}
                >
                  {REVIEW_LANGUAGE_LABELS[lang]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Smart Hub Visibility */}
        <div className="rounded-2xl border border-[#68EF3F]/30 bg-[#0B1712] p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#68EF3F] text-[#0B0B0C]">
                <Eye className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Globe2 className="h-3.5 w-3.5 text-[#68EF3F]" aria-hidden="true" />
                  <span>Smart Hub Visibility</span>
                </div>
                <div className="text-xs leading-relaxed text-white/55">
                  When it is on, customers see this page after scanning your QR codes.
                </div>
              </div>
            </div>
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 pt-1">
              <span className="sr-only">Public Smart Hub Visibility</span>
              <Checkbox
                checked={values.isPublished}
                onChange={(e) => onChange({ isPublished: e.target.checked })}
              />
            </label>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.10] pt-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold ${
                values.isPublished
                  ? 'border-[#68EF3F]/40 bg-[#68EF3F]/15 text-[#68EF3F]'
                  : 'border-[#FFB37A]/40 bg-[#FFB37A]/10 text-[#FFB37A]'
              }`}
            >
              {values.isPublished ? 'Active · visible to customers' : 'Draft · hidden from customers'}
            </span>
            <span className="text-[11px] text-white/50">
              {values.isPublished
                ? 'Your public page is live on every linked QR stand.'
                : 'Scans show an unavailable message until you turn this on.'}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-[#68EF3F] px-5 py-2.5 text-xs font-semibold text-[#0B0B0C] shadow-[0_10px_30px_-12px_rgba(104,239,63,0.8)] hover:bg-[#56DC2E] disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          <span>Save Shop Page</span>
        </button>
      </form>
    </section>
  );
}
