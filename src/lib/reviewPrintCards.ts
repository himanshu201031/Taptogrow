import { PRODUCTION_URL } from './app-url.ts';
import type { CardStickerId } from './cardStickers.ts';

export type ReviewCardVariant = 'white_review_card' | 'black_review_card' | 'hub_dark_card';
export type PrintCardTheme = 'white' | 'black' | 'hub';
export type QrFrameStyle = 'clean' | 'bordered' | 'accent';
export type CardFontKey =
  | 'jakarta'
  | 'dm-sans'
  | 'playfair'
  | 'caveat'
  | 'bebas'
  | 'mono';

export const CARD_FONT_OPTIONS: Array<{
  key: CardFontKey;
  label: string;
  cssFamily: string;
}> = [
  {
    key: 'jakarta',
    label: 'Plus Jakarta Sans',
    cssFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  {
    key: 'dm-sans',
    label: 'DM Sans',
    cssFamily: '"DM Sans", system-ui, sans-serif',
  },
  {
    key: 'playfair',
    label: 'Playfair Serif',
    cssFamily: '"Playfair Display", Georgia, serif',
  },
  {
    key: 'caveat',
    label: 'Caveat Script',
    cssFamily: '"Caveat", cursive',
  },
  {
    key: 'bebas',
    label: 'Bebas Display',
    cssFamily: '"Bebas Neue", Impact, sans-serif',
  },
  {
    key: 'mono',
    label: 'JetBrains Mono',
    cssFamily: '"JetBrains Mono", monospace',
  },
];

export function getCardFontCss(key?: CardFontKey): string {
  return (
    CARD_FONT_OPTIONS.find((f) => f.key === key)?.cssFamily ??
    CARD_FONT_OPTIONS[0].cssFamily
  );
}

export interface CardBoxRegion {
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
}

export interface ReviewCardSpec {
  variant: ReviewCardVariant;
  theme: PrintCardTheme;
  label: string;
  shortLabel: string;
  subtitle: string;
  imageUrl: string;
  publicFilePath: string;
  imageWidthPx: number;
  imageHeightPx: number;
  cardBounds: CardBoxRegion;
  surfaceBgHex: string;
  primaryTextHex: string;
  accentTextHex: string;
  mutedTextHex: string;
  defaultCtaFillHex: string;
  defaultCtaTextHex: string;
  maskX: number;
  maskY: number;
  maskW: number;
  maskH: number;
  maskRadius: number;
  maskFill: string;
  qrX: number;
  qrY: number;
  qrSize: number;
  topNoteRegion: CardBoxRegion;
  quoteRegion: CardBoxRegion;
  ctaRegion: CardBoxRegion;
  footerRegion: CardBoxRegion;
  cardWidthMm: number;
  cardHeightMm: number;
  // Hub-style cards only: circle avatar (baked into the artwork) gets the business
  // initial drawn on top, and the nameplate sits under it instead of the top strip.
  avatarRegion?: CardBoxRegion;
  avatarTextHex?: string;
  nameplate?: {
    topPct: number;
    heightPct: number;
    fontCqw: number;
    fontKey: CardFontKey;
    colorHex: string;
  };
  publicCodeHex?: string;
}

export interface CardCustomization {
  businessName: string;
  topNote: string;
  quoteText: string;
  ctaText: string;
  footerText: string;
  fontFamily: CardFontKey;
  primaryTextColor: string;
  accentTextColor: string;
  cardBorderColor: string;
  canvasBgColor: string;
  qrColor: string;
  qrBgColor: string;
  qrFrameStyle: QrFrameStyle;
  ctaColor: string;
  showPublicCode: boolean;
}

export interface CardTextElement {
  id: string;
  type: 'text';
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontFamily: CardFontKey;
  color: string;
  bgColor: string;
}

export interface CardExtraQrElement {
  id: string;
  type: 'qr';
  url: string;
  label: string;
  x: number;
  y: number;
  size: number;
  color: string;
  bgColor: string;
}

export interface CardImageElement {
  id: string;
  type: 'image';
  src: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  shape: 'square' | 'rounded' | 'circle';
}

export interface CardStickerElement {
  id: string;
  type: 'sticker';
  stickerId: CardStickerId;
  x: number;
  y: number;
  size: number;
  color: string;
}

export type CardElement =
  | CardTextElement
  | CardExtraQrElement
  | CardImageElement
  | CardStickerElement;

export const DEFAULT_CARD_COPY = {
  topNote: 'Your Feedback Helps Us Grow',
  quoteText: 'A small review makes a big difference!',
  ctaText: 'SCAN QR CODE',
  footerText: 'Tap • Review • Share',
} as const;

export function createDefaultCardCustomization(businessName?: string | null): CardCustomization {
  return {
    businessName: businessName?.trim() ?? '',
    topNote: DEFAULT_CARD_COPY.topNote,
    quoteText: DEFAULT_CARD_COPY.quoteText,
    ctaText: DEFAULT_CARD_COPY.ctaText,
    footerText: DEFAULT_CARD_COPY.footerText,
    fontFamily: 'jakarta',
    primaryTextColor: '',
    accentTextColor: '',
    cardBorderColor: '',
    canvasBgColor: '#FFFFFF',
    qrColor: '#000000',
    qrBgColor: '#FFFFFF',
    qrFrameStyle: 'clean',
    ctaColor: '',
    showPublicCode: true,
  };
}

export const REVIEW_PRINT_CARDS: Record<ReviewCardVariant, ReviewCardSpec> = {
  white_review_card: {
    variant: 'white_review_card',
    theme: 'white',
    label: 'White Review Card (NFC & QR)',
    shortLabel: 'White Card',
    subtitle: 'Classic white Google review frame with multi-color corner brackets',
    imageUrl: '/assets/aistudio/wtrev_96e920c9.png',
    publicFilePath: 'public/assets/aistudio/wtrev_96e920c9.png',
    imageWidthPx: 1024,
    imageHeightPx: 1024,
    cardBounds: { x: 24, y: 136, w: 976, h: 778, radius: 28 },
    surfaceBgHex: '#F4F4F4',
    primaryTextHex: '#0F172A',
    accentTextHex: '#1D4ED8',
    mutedTextHex: '#334155',
    defaultCtaFillHex: '#F5B71A',
    defaultCtaTextHex: '#0F172A',
    maskX: 668,
    maskY: 388,
    maskW: 274,
    maskH: 261,
    maskRadius: 8,
    maskFill: '#F4F4F4',
    qrX: 676,
    qrY: 390,
    qrSize: 258,
    topNoteRegion: { x: 676, y: 168, w: 292, h: 158 },
    quoteRegion: { x: 84, y: 382, w: 534, h: 166 },
    ctaRegion: { x: 658, y: 660, w: 298, h: 86, radius: 43 },
    footerRegion: { x: 668, y: 745, w: 280, h: 48 },
    cardWidthMm: 90,
    cardHeightMm: 90,
  },
  black_review_card: {
    variant: 'black_review_card',
    theme: 'black',
    label: 'Black & Gold Review Card (NFC & QR)',
    shortLabel: 'Black Card',
    subtitle: 'Matte black & gold border edition with high-contrast QR plate',
    imageUrl: '/assets/aistudio/blkrev_af9dd6cd.png',
    publicFilePath: 'public/assets/aistudio/blkrev_af9dd6cd.png',
    imageWidthPx: 1024,
    imageHeightPx: 1024,
    cardBounds: { x: 38, y: 136, w: 954, h: 782, radius: 28 },
    surfaceBgHex: '#181818',
    primaryTextHex: '#FFFFFF',
    accentTextHex: '#FACC15',
    mutedTextHex: '#E2C068',
    defaultCtaFillHex: '#EAB308',
    defaultCtaTextHex: '#0F172A',
    maskX: 676,
    maskY: 362,
    maskW: 283,
    maskH: 283,
    maskRadius: 14,
    maskFill: '#FFFFFF',
    qrX: 682,
    qrY: 368,
    qrSize: 271,
    topNoteRegion: { x: 690, y: 172, w: 248, h: 174 },
    quoteRegion: { x: 84, y: 392, w: 572, h: 98 },
    ctaRegion: { x: 658, y: 660, w: 304, h: 86, radius: 43 },
    footerRegion: { x: 668, y: 745, w: 290, h: 48 },
    cardWidthMm: 90,
    cardHeightMm: 90,
  },
  hub_dark_card: {
    variant: 'hub_dark_card',
    theme: 'hub',
    label: 'Smart Hub Card (NFC & QR)',
    shortLabel: 'Hub Card',
    subtitle: 'Dark Smart Hub style — green avatar, serif name, green scan button',
    imageUrl: '/assets/cards/hub_dark.svg',
    publicFilePath: 'public/assets/cards/hub_dark.svg',
    imageWidthPx: 1024,
    imageHeightPx: 1024,
    cardBounds: { x: 48, y: 48, w: 928, h: 928, radius: 32 },
    surfaceBgHex: '#0A0A0C',
    primaryTextHex: '#FFFFFF',
    accentTextHex: '#68EF3F',
    mutedTextHex: '#8B8B93',
    defaultCtaFillHex: '#68EF3F',
    defaultCtaTextHex: '#0A0A0C',
    maskX: 352,
    maskY: 470,
    maskW: 320,
    maskH: 320,
    maskRadius: 16,
    maskFill: '#0A0A0C',
    qrX: 352,
    qrY: 470,
    qrSize: 320,
    topNoteRegion: { x: 212, y: 366, w: 600, h: 50 },
    quoteRegion: { x: 212, y: 418, w: 600, h: 46 },
    ctaRegion: { x: 262, y: 820, w: 500, h: 88, radius: 44 },
    footerRegion: { x: 212, y: 918, w: 600, h: 52 },
    cardWidthMm: 90,
    cardHeightMm: 90,
    avatarRegion: { x: 442, y: 92, w: 140, h: 140 },
    avatarTextHex: '#0A0A0C',
    nameplate: {
      topPct: 0.255,
      heightPct: 0.095,
      fontCqw: 5.2,
      fontKey: 'playfair',
      colorHex: '#FFFFFF',
    },
    publicCodeHex: '#6E6E76',
  },
};

export const REVIEW_PRINT_CARD_LIST: ReviewCardSpec[] = [
  REVIEW_PRINT_CARDS.white_review_card,
  REVIEW_PRINT_CARDS.black_review_card,
  REVIEW_PRINT_CARDS.hub_dark_card,
];

export function getCardSpecByTheme(theme: PrintCardTheme): ReviewCardSpec {
  if (theme === 'white') return REVIEW_PRINT_CARDS.white_review_card;
  if (theme === 'black') return REVIEW_PRINT_CARDS.black_review_card;
  return REVIEW_PRINT_CARDS.hub_dark_card;
}

export function buildClientPermanentQrUrl(publicCode: string, origin?: string): string {
  const baseOrigin =
    origin ?? (typeof window !== 'undefined' ? window.location.origin : PRODUCTION_URL);
  const cleanOrigin = baseOrigin.replace(/\/+$/, '');
  return `${cleanOrigin}/q/${encodeURIComponent(publicCode)}`;
}
