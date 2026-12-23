'use client';

import {
  AlertCircle,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Facebook,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MapPin,
  Navigation,
  Phone,
  QrCode,
  Share2,
  Youtube,
} from 'lucide-react';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { contrastOn, pageFontCss, type PageDesign } from '../../lib/pageDesign.ts';
import { THEME_MAP } from '../../lib/hubThemes.ts';
import type { HubLinkType, SmartHubThemePreset } from '../../lib/validation/qr.ts';
import type { PublicSmartHubDto } from '../../types/domain.ts';
import { PageLayers, type PageLayerEditor } from '../PageLayers.tsx';

// Solid brand-colour tile behind each icon on the Smart Hub link grid.
export const LINK_TILE_BG: Record<HubLinkType, string> = {
  google_review: '#4285F4',
  whatsapp: '#25D366',
  instagram: 'linear-gradient(135deg, #F58529 0%, #DD2A7B 50%, #8134AF 100%)',
  facebook: '#1877F2',
  youtube: '#FF0000',
  linkedin: '#0A66C2',
  menu: '#F97316',
  booking: '#0D9488',
  maps: '#16A34A',
  website: '#2563EB',
  custom: '#6366F1',
};

// Original brand marks for the link grid and editors. Simple line icons stay for
// utility links (menu, booking, maps, website, custom).
export function HubLinkTypeIcon({
  linkType,
  isLight = false,
}: {
  linkType: HubLinkType;
  isLight?: boolean;
}) {
  switch (linkType) {
    case 'google_review':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      );
    case 'instagram':
      return <Instagram className={`w-5 h-5 ${isLight ? 'text-[#BE185D]' : 'text-[#FF77B4]'}`} aria-hidden="true" />;
    case 'facebook':
      return <Facebook className={`w-5 h-5 ${isLight ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'}`} aria-hidden="true" />;
    case 'menu':
      return <BookOpen className={`w-5 h-5 ${isLight ? 'text-[#B45309]' : 'text-[#FFB37A]'}`} aria-hidden="true" />;
    case 'booking':
      return <Calendar className={`w-5 h-5 ${isLight ? 'text-[#0F766E]' : 'text-[#5EEAD4]'}`} aria-hidden="true" />;
    case 'maps':
      return <Navigation className={`w-5 h-5 ${isLight ? 'text-[#15803D]' : 'text-[#68EF3F]'}`} aria-hidden="true" />;
    case 'youtube':
      return <Youtube className={`w-5 h-5 ${isLight ? 'text-[#DC2626]' : 'text-[#FCA5A5]'}`} aria-hidden="true" />;
    case 'linkedin':
      return <Linkedin className={`w-5 h-5 ${isLight ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'}`} aria-hidden="true" />;
    case 'website':
      return <Globe className={`w-5 h-5 ${isLight ? 'text-[#4338CA]' : 'text-[#A9B2FF]'}`} aria-hidden="true" />;
    case 'custom':
    default:
      return <Link2 className={`w-5 h-5 ${isLight ? 'text-[#374151]' : 'text-[#A9B2FF]'}`} aria-hidden="true" />;
  }
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 48 48" className="size-8" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}

function trackLinkClick(publicCode: string, linkId: number, isPreview?: boolean) {
  if (isPreview || !publicCode || publicCode === 'PREVIEW01') return;
  const url = `/api/public/business/${encodeURIComponent(publicCode)}/click`;
  const payload = JSON.stringify({ linkId });
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon(url, blob);
      return;
    }
    void fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Click tracking must never block navigation
  }
}

export function SmartHubView({
  hub,
  embeddedPreview = false,
  showPreviewBanner = true,
  design: designOverride,
  layerEditor,
}: {
  hub: PublicSmartHubDto;
  embeddedPreview?: boolean;
  showPreviewBanner?: boolean;
  // The editor passes the design being worked on; otherwise the box's saved design is used
  design?: PageDesign | null;
  layerEditor?: PageLayerEditor;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  if (!hub.found || (!hub.isPreview && hub.status !== 'active') || !hub.business) {
    return (
      <div
        data-keep-theme
        className={`${embeddedPreview ? 'py-10 rounded-3xl' : 'min-h-screen'} bg-black text-white flex items-center justify-center p-4`}
      >
        <div className="w-full max-w-md bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-8 text-center">
          <AlertCircle className="w-10 h-10 text-[#FF77B4] mx-auto" aria-hidden="true" />
          <h1 className="text-xl font-bold text-white mt-4">
            {hub.status === 'unpublished'
              ? 'Smart Hub Temporarily Unpublished'
              : hub.status === 'revoked'
                ? 'QR Code Revoked'
                : hub.status === 'disabled'
                  ? 'QR Code Disabled'
                  : hub.status === 'unclaimed' || hub.status === 'unconfigured'
                    ? 'This QR Box Is Not Set Up Yet'
                    : hub.found
                      ? 'Smart Hub Unavailable'
                      : 'QR Code Not Found'}
          </h1>
          <p className="text-sm text-white/65 mt-2 leading-relaxed">
            {hub.status === 'unpublished'
              ? 'This business page is currently being updated by the administrator.'
              : hub.status === 'unclaimed' || hub.status === 'unconfigured'
                ? 'This QR box has not been linked to a shop yet.'
                : 'This QR code is currently inactive or unavailable.'}
          </p>
          {!embeddedPreview && (
            <Link
              href="/"
              className="mt-6 inline-flex items-center justify-center px-5 py-3 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] rounded-xl transition-colors motion-reduce:transition-none"
            >
              Back to Taptogrow
            </Link>
          )}
        </div>
      </div>
    );
  }

  const { business, links, googleReviewUrl, isPreview } = hub;
  const themeKey: SmartHubThemePreset = business.themePreset ?? 'black';
  const theme = THEME_MAP[themeKey] ?? THEME_MAP.black;
  const isLight = theme.isLight;
  // The editor preview and the admin preview show the page without a real box behind it.
  const isSample = Boolean(isPreview && hub.publicCode === 'PREVIEW01');

  const visibleLinks = links.filter((l) => l.isEnabled !== false);
  const reviewLink = visibleLinks.find((l) => l.linkType === 'google_review') ?? null;
  const gridLinks = visibleLinks.filter((l) => l.linkType !== 'google_review');
  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  // This box's own design, layered over the shop theme. Empty values keep the theme's.
  const design = designOverride !== undefined ? designOverride : (hub.design ?? null);
  const title = design?.title || business.name || 'Your shop name';
  const tagline = design?.tagline || business.description || '';
  const textColor = design?.textColor || '';
  const softLine = textColor ? `color-mix(in srgb, ${textColor} 22%, transparent)` : undefined;
  const radius =
    design?.buttonShape === 'pill' ? 'rounded-full' : design?.buttonShape === 'square' ? 'rounded-md' : 'rounded-xl';

  const pageStyle: CSSProperties = {
    backgroundColor: design?.pageBg || undefined,
    color: textColor || undefined,
    fontFamily: pageFontCss(design?.font) || undefined,
  };
  const cardStyle: CSSProperties = {
    backgroundColor: design?.cardBg || undefined,
    borderColor: softLine,
    containerType: 'inline-size',
  };
  const mutedStyle: CSSProperties | undefined = textColor ? { color: textColor, opacity: 0.72 } : undefined;
  const primaryStyle: CSSProperties | undefined = design?.buttonColor
    ? { backgroundColor: design.buttonColor, color: contrastOn(design.buttonColor) }
    : undefined;
  // Tiles sit on the card, so once the card or text colour is custom they go see-through
  const tileStyle: CSSProperties | undefined =
    design?.cardBg || textColor
      ? {
          backgroundColor: 'transparent',
          color: textColor || undefined,
          borderColor: softLine,
        }
      : undefined;
  const pillStyle: CSSProperties | undefined = textColor
    ? { color: textColor, borderColor: `color-mix(in srgb, ${textColor} 55%, transparent)` }
    : undefined;

  const primaryCls = `flex items-center justify-center gap-2 w-full min-h-[46px] px-4 ${radius} ${theme.primaryBtnBg} ${theme.primaryBtnHover} ${theme.primaryBtnText} ${theme.focusRing} text-sm font-semibold transition-colors motion-reduce:transition-none`;
  const pillCls = `flex-1 min-h-[40px] px-3 rounded-full border ${theme.pillBorder} ${theme.linkBtnText} ${theme.linkBtnHover} ${theme.focusRing} text-xs font-semibold transition-colors motion-reduce:transition-none disabled:opacity-60`;

  const handleShare = async () => {
    if (isSample) return;
    const url = window.location.href;
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: business.name, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 1800);
    } catch {
      // Share sheet dismissed or clipboard unavailable
    }
  };

  const handleSaveContact = () => {
    if (isSample) return;
    const lines = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${business.name}`,
      `ORG:${business.name}`,
      business.categoryName ? `TITLE:${business.categoryName}` : '',
      business.contactPhone ? `TEL;TYPE=CELL:${business.contactPhone}` : '',
      business.publicAddress ? `ADR;TYPE=WORK:;;${business.publicAddress.replace(/,/g, '\\,')};;;;` : '',
      business.openingHours ? `NOTE:${business.openingHours.replace(/,/g, '\\,')}` : '',
      `URL:${window.location.href}`,
      'END:VCARD',
    ].filter(Boolean);
    const blob = new Blob([lines.join('\r\n')], { type: 'text/vcard;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = `${business.name.trim().replace(/[^\w-]+/g, '-') || 'contact'}.vcf`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(href);
  };

  const handleShowQr = async () => {
    if (isSample) return;
    try {
      // Load the QR encoder only when the visitor asks for the QR dialog.
      const { default: QRCode } = await import('qrcode');
      setQrDataUrl(
        await QRCode.toDataURL(window.location.href, {
          width: 480,
          margin: 2,
          errorCorrectionLevel: 'M',
        })
      );
    } catch {
      setQrDataUrl(null);
    }
  };

  const activePillStyle: CSSProperties = {
    borderColor: isLight ? '#0B0B0C40' : '#FFFFFF40',
    backgroundColor: isLight ? '#0B0B0C0D' : '#FFFFFF14',
    color: isLight ? '#0B0B0C' : '#FFFFFF',
  };
  const reviewCardStyle: CSSProperties = tileStyle ?? { backgroundColor: undefined };

  return (
    <div
      data-keep-theme
      className={`${embeddedPreview ? `rounded-3xl border py-5 px-3 sm:px-4 ${isLight ? 'border-black/10' : 'border-white/[0.12]'}` : 'min-h-screen px-4 py-6 sm:py-10'} ${theme.pageBg} ${theme.pageText} flex justify-center`}
      style={pageStyle}
      onClick={layerEditor ? () => layerEditor.onSelect(null) : undefined}
    >
      <div className="w-full max-w-sm">
        {isPreview && showPreviewBanner && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#141418] border border-[#68EF3F]/40 text-xs text-white"
          >
            <span className="inline-flex items-center gap-2 font-medium">
              <Eye className="w-3.5 h-3.5 text-[#68EF3F]" aria-hidden="true" />
              <span>Admin Preview Mode</span>
            </span>
            <span
              className={`font-mono font-semibold ${
                business.isPublished === false ? 'text-[#FF77B4]' : 'text-[#68EF3F]'
              }`}
            >
              {business.isPublished === false ? 'Draft (Hidden from Public)' : 'Published'}
            </span>
          </div>
        )}

        <div
          className={`relative overflow-hidden ${theme.cardBg} border ${theme.cardBorder} rounded-[28px] px-4 pb-5 pt-4 shadow-sm`}
          style={cardStyle}
        >
          <PageLayers layers={design?.layers ?? []} editor={layerEditor} />

          {/* Top label and share */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <span
              className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.mutedText}`}
              style={mutedStyle}
            >
              Taptogrow · Smart Business
            </span>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share this page"
              title={shareCopied ? 'Link copied' : 'Share this page'}
              className={`grid size-9 shrink-0 place-items-center rounded-full border ${theme.pillBorder} ${theme.linkBtnHover} ${theme.focusRing} transition-colors motion-reduce:transition-none`}
            >
              {shareCopied ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Cover banner: box cover image first, then the shop banner */}
          {(design?.coverImage || business.bannerUrl) ? (
            <div className="h-36 w-full overflow-hidden rounded-2xl border border-black/10">
              <img
                src={(design?.coverImage || business.bannerUrl) as string}
                alt={`${business.name} banner`}
                width={720}
                height={288}
                fetchPriority="high"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              className={`relative flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border ${theme.cardBorder} ${theme.subCardBg}`}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: isLight
                    ? 'radial-gradient(circle at 82% 18%, rgba(0,0,0,0.12), transparent 55%), radial-gradient(circle at 8% 92%, rgba(0,0,0,0.05), transparent 48%)'
                    : 'radial-gradient(circle at 82% 18%, rgba(255,255,255,0.20), transparent 55%), radial-gradient(circle at 8% 92%, rgba(255,255,255,0.07), transparent 48%)',
                }}
              />
              <div className="relative text-center px-4 pb-12">
                <span className={`text-3xl font-black tracking-tight ${theme.pageText}`}>
                  {title}
                </span>
                <span className={`mt-1 block text-[11px] font-medium ${theme.mutedText}`} style={mutedStyle}>
                  {business.categoryName}
                </span>
              </div>
            </div>
          )}

          {/* Centered business logo and Save Contact */}
          {design?.showLogo !== false && (
            <div className="relative -mt-12 flex justify-center">
              <div
                className={`grid size-24 shrink-0 place-items-center overflow-hidden rounded-full ring-4 ring-white shadow-lg ${
                  business.logoUrl ? 'bg-white' : `${theme.primaryBtnBg}`
                }`}
                style={business.logoUrl ? undefined : primaryStyle}
              >
                {business.logoUrl ? (
                  <img
                    src={business.logoUrl}
                    alt={`${business.name} logo`}
                    width={96}
                    height={96}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className={`text-2xl font-bold tracking-wide ${primaryStyle ? '' : theme.primaryBtnText}`}>
                    {initials || 'QR'}
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={handleSaveContact}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-5 text-xs font-semibold ${theme.primaryBtnBg} ${theme.primaryBtnHover} ${theme.primaryBtnText} ${theme.focusRing} transition-colors motion-reduce:transition-none`}
              style={primaryStyle}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Contact</span>
            </button>
          </div>

          {/* Business identity */}
          <header className={`${design?.showLogo !== false ? 'mt-4' : 'mt-2'} px-0.5 text-left`}>
            <h1
              className="text-2xl font-extrabold leading-tight tracking-tight text-balance"
              style={pageStyle.fontFamily ? { fontFamily: pageStyle.fontFamily } : undefined}
            >
              {title}
            </h1>
            <p className={`mt-0.5 text-sm font-medium ${theme.mutedText}`} style={mutedStyle}>
              {business.categoryName}
              {business.branchName ? ` · ${business.branchName}` : ''}
            </p>
            {business.publicAddress && (
              <p
                className={`mt-2 inline-flex items-start gap-1.5 text-xs leading-relaxed ${theme.mutedText}`}
                style={mutedStyle}
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{business.publicAddress}</span>
              </p>
            )}
            {(business.openingHours || business.contactPhone) && (
              <div
                className={`mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${theme.mutedText}`}
                style={mutedStyle}
              >
                {business.openingHours && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{business.openingHours}</span>
                  </span>
                )}
                {business.contactPhone && (
                  <a
                    href={`tel:${business.contactPhone.replace(/[^\d+]/g, '')}`}
                    className={`inline-flex items-center gap-1.5 underline-offset-2 hover:underline ${theme.focusRing} rounded`}
                  >
                    <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{business.contactPhone}</span>
                  </a>
                )}
              </div>
            )}
            {tagline && (
              <p className={`mt-2 text-xs leading-relaxed text-pretty ${theme.mutedText}`} style={mutedStyle}>
                {tagline}
              </p>
            )}

            <div className="mt-3">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold"
                style={isPreview && business.isPublished === false ? { borderColor: isLight ? '#B03A6A55' : '#FF9BC855', backgroundColor: isLight ? '#B03A6A14' : '#B03A6A22', color: isLight ? '#B03A6A' : '#FF9BC8' } : activePillStyle}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isPreview && business.isPublished === false
                    ? 'Hidden from public — draft page'
                    : 'Active Smart Business Page'}
                </span>
              </span>
            </div>
          </header>

          <main aria-label="Business links">
            {/* Google review card */}
            {(reviewLink || googleReviewUrl) && (
              <section
                className={`mt-4 rounded-2xl border ${theme.cardBorder} ${theme.subCardBg} px-4 py-4 text-center`}
                style={reviewCardStyle}
              >
                <span className="mx-auto grid size-11 place-items-center rounded-full bg-white shadow-sm">
                  <GoogleGlyph />
                </span>
                <h2 className="mt-2.5 text-base font-extrabold tracking-tight">
                  {reviewLink?.label || 'Review Us on Google'}
                </h2>
                <p className={`mt-1 text-xs leading-relaxed text-pretty ${theme.mutedText}`} style={mutedStyle}>
                  Share your genuine experience. Your honest feedback matters to us.
                </p>
                {isSample && reviewLink ? (
                  <a
                    href={reviewLink.destinationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${primaryCls} mt-3`}
                    style={primaryStyle}
                  >
                    <span>Write a Google Review</span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={`/review/${encodeURIComponent(hub.publicCode)}`}
                    onClick={reviewLink ? () => trackLinkClick(hub.publicCode, reviewLink.id, isPreview) : undefined}
                    className={`${primaryCls} mt-3`}
                    style={primaryStyle}
                  >
                    <span>Write a Google Review</span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </section>
            )}

            {gridLinks.length > 0 && (
              <>
                <h2
                  className={`mb-2.5 mt-5 text-[11px] font-bold uppercase tracking-[0.18em] ${theme.mutedText}`}
                  style={mutedStyle}
                >
                  Connect With Us
                </h2>
                <div className="grid grid-cols-3 gap-2.5">
                  {gridLinks.map((link) => {
                    const isTelLink = link.destinationUrl.startsWith('tel:');
                    return (
                      <a
                        key={link.id}
                        href={link.destinationUrl}
                        target={isTelLink ? undefined : '_blank'}
                        rel={isTelLink ? undefined : 'noopener noreferrer'}
                        onClick={() => trackLinkClick(hub.publicCode, link.id, isPreview)}
                        title={link.description || link.label}
                        style={tileStyle}
                        className={`flex min-h-[100px] flex-col items-center justify-center gap-2 px-2 py-3 text-center ${radius} ${theme.linkBtnBg} ${theme.linkBtnHover} border ${theme.linkBtnBorder} ${theme.linkBtnText} ${theme.focusRing} transition-colors motion-reduce:transition-none`}
                      >
                        <span
                          className="grid size-9 shrink-0 place-items-center rounded-[10px] text-white shadow-sm [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-white"
                          style={{ background: LINK_TILE_BG[link.linkType] }}
                        >
                          <HubLinkTypeIcon linkType={link.linkType} isLight={isLight} />
                        </span>
                        <span className="line-clamp-2 w-full break-words text-[11px] font-semibold leading-tight">
                          {link.label}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </>
            )}

            {gridLinks.length === 0 && !reviewLink && !googleReviewUrl && (
              <div
                className={`${theme.subCardBg} border ${theme.cardBorder} mt-4 rounded-xl p-5 text-center text-sm ${theme.mutedText}`}
                style={tileStyle ? { ...tileStyle, opacity: 0.8 } : undefined}
              >
                {isSample
                  ? 'Add a link and it will show up here.'
                  : 'No links have been added for this shop yet. Check back soon.'}
              </div>
            )}

            {design?.note && (
              <p
                className={`mt-4 rounded-2xl border ${theme.cardBorder} ${theme.subCardBg} px-4 py-3 text-center text-xs leading-relaxed text-pretty ${theme.mutedText}`}
                style={mutedStyle}
              >
                {design.note}
              </p>
            )}

            <div className="mt-4 flex items-center gap-2.5">
              <button type="button" onClick={handleShare} className={pillCls} style={pillStyle}>
                {shareCopied ? 'Link copied' : 'Share this page'}
              </button>
              <button
                type="button"
                onClick={handleShowQr}
                className={`${pillCls} inline-flex items-center justify-center gap-1.5`}
                style={pillStyle}
              >
                <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show my QR</span>
              </button>
            </div>

            <footer className="mt-4 text-center">
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] ${theme.mutedText} underline-offset-2 hover:underline ${theme.focusRing}`}
                style={mutedStyle}
              >
                <span>
                  Powered by <span className="font-semibold">Taptogrow</span>
                </span>
              </Link>
            </footer>
          </main>
        </div>
      </div>

      {qrDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`QR code for ${business.name}`}
          onClick={() => setQrDataUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-3xl bg-white p-5 text-center text-[#0B0B0C] shadow-2xl"
          >
            <img
              src={qrDataUrl}
              alt={`QR code that opens the ${business.name} page`}
              width={240}
              height={240}
              className="mx-auto aspect-square w-full max-w-[240px]"
            />
            <p className="mt-2 text-sm font-semibold">{business.name}</p>
            <p className="text-xs text-black/55">Scan to open this page</p>
            <button
              type="button"
              autoFocus
              onClick={() => setQrDataUrl(null)}
              className="mt-4 min-h-[42px] w-full rounded-full bg-[#0B0B0C] text-sm font-semibold text-white hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0C] focus-visible:ring-offset-2"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
