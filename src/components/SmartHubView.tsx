'use client';

import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Share2,
  Star,
  Youtube,
} from 'lucide-react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { useState, type CSSProperties } from 'react';
import { contrastOn, pageFontCss, type PageDesign } from '../lib/pageDesign.ts';
import type { HubLinkType, SmartHubThemePreset } from '../lib/validation/qr.ts';
import type { PublicSmartHubDto } from '../types/domain.ts';
import { PageLayers, type PageLayerEditor } from './PageLayers.tsx';

interface ThemeTokens {
  pageBg: string;
  pageText: string;
  cardBg: string;
  cardBorder: string;
  subCardBg: string;
  badgeBg: string;
  badgeText: string;
  mutedText: string;
  primaryBtnBg: string;
  primaryBtnHover: string;
  primaryBtnText: string;
  linkBtnBg: string;
  linkBtnHover: string;
  linkBtnBorder: string;
  linkBtnText: string;
  pillBorder: string;
  focusRing: string;
}

const THEME_MAP: Record<SmartHubThemePreset, ThemeTokens> = {
  obsidian_neon: {
    pageBg: 'bg-black',
    pageText: 'text-white',
    cardBg: 'bg-[#0D0D10]',
    cardBorder: 'border-white/[0.12]',
    subCardBg: 'bg-[#141418]',
    badgeBg: 'bg-[#141418] border-white/[0.12]',
    badgeText: 'text-[#68EF3F]',
    mutedText: 'text-white/65',
    primaryBtnBg: 'bg-[#68EF3F]',
    primaryBtnHover: 'hover:bg-[#56DC2E]',
    primaryBtnText: 'text-[#0B0B0C]',
    linkBtnBg: 'bg-[#0D0D10]',
    linkBtnHover: 'hover:bg-[#141418]',
    linkBtnBorder: 'border-white/[0.14]',
    linkBtnText: 'text-white',
    pillBorder: 'border-white/35',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68EF3F] focus-visible:ring-offset-2 focus-visible:ring-offset-black',
  },
  crisp_light: {
    pageBg: 'bg-[#F5EDE2]',
    pageText: 'text-[#2C231B]',
    cardBg: 'bg-[#FDFAF4]',
    cardBorder: 'border-[#E3D5C2]',
    subCardBg: 'bg-[#F1E7D8]',
    badgeBg: 'bg-[#F1E7D8] border-[#E3D5C2]',
    badgeText: 'text-[#8A6F4D]',
    mutedText: 'text-[#8B7B66]',
    primaryBtnBg: 'bg-[#2C231B]',
    primaryBtnHover: 'hover:bg-[#443528]',
    primaryBtnText: 'text-[#F5EDE2]',
    linkBtnBg: 'bg-[#FDFAF4]',
    linkBtnHover: 'hover:bg-white',
    linkBtnBorder: 'border-[#E3D5C2]',
    linkBtnText: 'text-[#2C231B]',
    pillBorder: 'border-[#2C231B]/70',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2C231B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EDE2]',
  },
  warm_espresso: {
    pageBg: 'bg-[#161210]',
    pageText: 'text-[#FAF5EE]',
    cardBg: 'bg-[#211B18]',
    cardBorder: 'border-[#3B302A]',
    subCardBg: 'bg-[#2B231F]',
    badgeBg: 'bg-[#2B231F] border-[#473932]',
    badgeText: 'text-[#F5B041]',
    mutedText: 'text-[#D6C7B8]',
    primaryBtnBg: 'bg-[#F5B041]',
    primaryBtnHover: 'hover:bg-[#E5A030]',
    primaryBtnText: 'text-[#1A130E]',
    linkBtnBg: 'bg-[#211B18]',
    linkBtnHover: 'hover:bg-[#2B231F]',
    linkBtnBorder: 'border-[#3E322C]',
    linkBtnText: 'text-[#FAF5EE]',
    pillBorder: 'border-[#FAF5EE]/40',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B041] focus-visible:ring-offset-2 focus-visible:ring-offset-[#161210]',
  },
  emerald_slate: {
    pageBg: 'bg-[#0B1412]',
    pageText: 'text-[#F2F7F5]',
    cardBg: 'bg-[#111E1B]',
    cardBorder: 'border-[#213832]',
    subCardBg: 'bg-[#172723]',
    badgeBg: 'bg-[#172723] border-[#26423B]',
    badgeText: 'text-[#4ADE80]',
    mutedText: 'text-[#A7C4BA]',
    primaryBtnBg: 'bg-[#34D399]',
    primaryBtnHover: 'hover:bg-[#26BD86]',
    primaryBtnText: 'text-[#062118]',
    linkBtnBg: 'bg-[#111E1B]',
    linkBtnHover: 'hover:bg-[#172723]',
    linkBtnBorder: 'border-[#243E37]',
    linkBtnText: 'text-[#F2F7F5]',
    pillBorder: 'border-[#F2F7F5]/40',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#34D399] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B1412]',
  },
};

// Brand-coloured left edge on each link row, so the type reads at a glance.
const LINK_ACCENT: Partial<Record<HubLinkType, string>> = {
  whatsapp: '#22C55E',
  instagram: '#E1306C',
  facebook: '#1877F2',
  youtube: '#FF0000',
  linkedin: '#0A66C2',
  menu: '#F59E0B',
  booking: '#14B8A6',
  maps: '#34A853',
  website: '#6366F1',
};

export function HubLinkTypeIcon({
  linkType,
  isLight = false,
}: {
  linkType: HubLinkType;
  isLight?: boolean;
}) {
  switch (linkType) {
    case 'google_review':
      return <Star className="w-5 h-5" aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className={`w-5 h-5 ${isLight ? 'text-[#15803D]' : 'text-[#68EF3F]'}`} aria-hidden="true" />;
    case 'instagram':
      return <Instagram className={`w-5 h-5 ${isLight ? 'text-[#BE185D]' : 'text-[#FF77B4]'}`} aria-hidden="true" />;
    case 'facebook':
      return <Share2 className={`w-5 h-5 ${isLight ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'}`} aria-hidden="true" />;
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
              Back to FolioQR
            </Link>
          )}
        </div>
      </div>
    );
  }

  const { business, links, googleReviewUrl, isPreview } = hub;
  const themeKey: SmartHubThemePreset = business.themePreset ?? 'obsidian_neon';
  const theme = THEME_MAP[themeKey] ?? THEME_MAP.obsidian_neon;
  const isLight = themeKey === 'crisp_light';
  // The editor preview and the admin preview show the page without a real box behind it.
  const isSample = Boolean(isPreview && hub.publicCode === 'PREVIEW01');

  const visibleLinks = links.filter((l) => l.isEnabled !== false);
  const hasExplicitReviewLink = visibleLinks.some((l) => l.linkType === 'google_review');
  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  const hasContactDetails = Boolean(
    business.publicAddress || business.openingHours || business.contactPhone
  );
  // This box's own design, layered over the shop theme. Empty values keep the theme's.
  const design = designOverride !== undefined ? designOverride : (hub.design ?? null);
  const title = design?.title || business.name || 'Your shop name';
  const tagline =
    design?.tagline ||
    business.description ||
    `${business.categoryName}${business.branchName ? ` · ${business.branchName}` : ''}`;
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
  // Link rows sit on the card, so once the card or text colour is custom they go see-through
  const rowStyle: CSSProperties | undefined =
    design?.cardBg || textColor
      ? {
          backgroundColor: 'transparent',
          color: textColor || undefined,
          // Longhands, so a row's accent edge can override just the left side
          borderTopColor: softLine,
          borderRightColor: softLine,
          borderBottomColor: softLine,
          borderLeftColor: softLine,
        }
      : undefined;
  const pillStyle: CSSProperties | undefined = textColor
    ? { color: textColor, borderColor: `color-mix(in srgb, ${textColor} 55%, transparent)` }
    : undefined;

  const primaryCls = `flex items-center justify-between gap-3 w-full min-h-[52px] px-4 ${radius} ${theme.primaryBtnBg} ${theme.primaryBtnHover} ${theme.primaryBtnText} ${theme.focusRing} text-sm font-semibold transition-colors motion-reduce:transition-none`;
  const pillCls = `flex-1 min-h-[42px] px-3 rounded-full border ${theme.pillBorder} ${theme.linkBtnText} ${theme.linkBtnHover} ${theme.focusRing} text-sm font-semibold transition-colors motion-reduce:transition-none disabled:opacity-60`;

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

  const handleShowQr = async () => {
    if (isSample) return;
    try {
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

  return (
    <div
      data-keep-theme
      className={`${embeddedPreview ? 'rounded-3xl border border-white/[0.12] py-6 px-4' : 'min-h-screen px-4 py-10'} ${theme.pageBg} ${theme.pageText} flex flex-col items-center justify-center`}
      style={pageStyle}
      onClick={layerEditor ? () => layerEditor.onSelect(null) : undefined}
    >
      <div className="w-full max-w-sm space-y-3">
        {isPreview && showPreviewBanner && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#141418] border border-[#68EF3F]/40 text-xs text-white"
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
          className={`relative overflow-hidden ${theme.cardBg} border ${theme.cardBorder} rounded-3xl px-4 py-6 sm:px-5 shadow-sm`}
          style={cardStyle}
        >
          <PageLayers layers={design?.layers ?? []} editor={layerEditor} />

          {design?.coverImage && (
            <div className="-mx-4 -mt-6 sm:-mx-5 mb-4 h-28 overflow-hidden">
              <img src={design.coverImage} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Business header */}
          <header className="text-center">
            {design?.showLogo !== false && (
            <div
              className={`relative mx-auto size-16 rounded-full ${theme.primaryBtnBg} flex items-center justify-center overflow-hidden ${
                design?.coverImage ? '-mt-12 ring-4 ring-black/10' : ''
              }`}
              style={primaryStyle}
            >
              {business.logoUrl ? (
                <img
                  src={business.logoUrl}
                  alt={`${business.name} logo`}
                  width={64}
                  height={64}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span
                  className={`text-lg font-bold tracking-wide ${primaryStyle ? '' : theme.primaryBtnText}`}
                >
                  {initials || 'QR'}
                </span>
              )}
            </div>
            )}

            <h1
              className="mt-3.5 text-2xl font-bold tracking-tight leading-tight text-balance"
              style={pageStyle.fontFamily ? { fontFamily: pageStyle.fontFamily } : undefined}
            >
              {title}
            </h1>
            <p className={`mt-1.5 text-sm ${theme.mutedText} leading-relaxed text-pretty`} style={mutedStyle}>
              {tagline}
            </p>

            {hasContactDetails && (
              <div
                className={`mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs ${theme.mutedText}`}
                style={mutedStyle}
              >
                {business.publicAddress && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{business.publicAddress}</span>
                  </span>
                )}
                {business.openingHours && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{business.openingHours}</span>
                  </span>
                )}
                {business.contactPhone && (
                  <a
                    href={`tel:${business.contactPhone.replace(/[^\d+]/g, '')}`}
                    className={`inline-flex items-center gap-1.5 underline-offset-2 hover:underline ${theme.focusRing} rounded`}
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{business.contactPhone}</span>
                  </a>
                )}
              </div>
            )}
          </header>

          {/* Destination buttons */}
          <main className="mt-5 space-y-2.5" aria-label="Business links">
            {!hasExplicitReviewLink && googleReviewUrl && (
              <Link href={`/review/${encodeURIComponent(hub.publicCode)}`} className={primaryCls} style={primaryStyle}>
                <span className="truncate">Leave a Google Review</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            )}

            {visibleLinks.map((link) => {
              if (link.linkType === 'google_review') {
                const inner = (
                  <>
                    <span className="truncate">{link.label}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </>
                );
                return isSample ? (
                  <a
                    key={link.id}
                    href={link.destinationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={primaryCls}
                    style={primaryStyle}
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    key={link.id}
                    href={`/review/${encodeURIComponent(hub.publicCode)}`}
                    onClick={() => trackLinkClick(hub.publicCode, link.id, isPreview)}
                    className={primaryCls}
                    style={primaryStyle}
                  >
                    {inner}
                  </Link>
                );
              }

              const isTelLink = link.destinationUrl.startsWith('tel:');
              const accent = LINK_ACCENT[link.linkType];
              return (
                <a
                  key={link.id}
                  href={link.destinationUrl}
                  target={isTelLink ? undefined : '_blank'}
                  rel={isTelLink ? undefined : 'noopener noreferrer'}
                  onClick={() => trackLinkClick(hub.publicCode, link.id, isPreview)}
                  style={{ ...rowStyle, ...(accent ? { borderLeftColor: accent, borderLeftWidth: 3 } : {}) }}
                  className={`flex items-center gap-3 w-full min-h-[52px] px-4 ${radius} ${theme.linkBtnBg} ${theme.linkBtnHover} border ${theme.linkBtnBorder} ${theme.linkBtnText} ${theme.focusRing} transition-colors motion-reduce:transition-none`}
                >
                  <span className="shrink-0">
                    <HubLinkTypeIcon linkType={link.linkType} isLight={isLight} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold truncate">{link.label}</span>
                    {link.description && (
                      <span className={`block text-xs ${theme.mutedText} truncate`} style={mutedStyle}>
                        {link.description}
                      </span>
                    )}
                  </span>
                  <ArrowRight className={`w-4 h-4 shrink-0 ${theme.mutedText}`} style={mutedStyle} aria-hidden="true" />
                </a>
              );
            })}

            {visibleLinks.length === 0 && !googleReviewUrl && (
              <div
                className={`${theme.subCardBg} border ${theme.cardBorder} rounded-xl p-5 text-center text-sm ${theme.mutedText}`}
                style={rowStyle ? { ...rowStyle, opacity: 0.8 } : undefined}
              >
                {isSample
                  ? 'Add a link and it will show up here.'
                  : 'No links have been added for this shop yet. Check back soon.'}
              </div>
            )}
          </main>

          {design?.note && (
            <p className={`mt-4 text-center text-sm ${theme.mutedText} leading-relaxed text-pretty`} style={mutedStyle}>
              {design.note}
            </p>
          )}

          <div className="mt-4 flex items-center gap-2.5">
            <button type="button" onClick={handleShare} className={pillCls} style={pillStyle}>
              {shareCopied ? 'Link copied' : 'Share this page'}
            </button>
            <button type="button" onClick={handleShowQr} className={pillCls} style={pillStyle}>
              Show my QR
            </button>
          </div>

          <footer className="mt-4 text-center">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 text-[11px] ${theme.mutedText} hover:underline underline-offset-2 ${theme.focusRing} rounded px-2 py-1`}
              style={mutedStyle}
            >
              <span>
                Powered by <span className="font-semibold">FolioQR</span>
              </span>
            </Link>
          </footer>
        </div>
      </div>

      {qrDataUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`QR code for ${business.name}`}
          onClick={() => setQrDataUrl(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/70 backdrop-blur-sm"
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
              className="mx-auto w-full max-w-[240px] aspect-square"
            />
            <p className="mt-2 text-sm font-semibold">{business.name}</p>
            <p className="text-xs text-black/55">Scan to open this page</p>
            <button
              type="button"
              autoFocus
              onClick={() => setQrDataUrl(null)}
              className="mt-4 w-full min-h-[42px] rounded-full bg-[#0B0B0C] text-white text-sm font-semibold hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B0B0C]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
