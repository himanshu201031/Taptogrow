import { SMART_HUB_THEME_PRESETS, type SmartHubThemePreset } from './validation/qr.ts';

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
  isLight: boolean;
}

export const THEME_MAP: Record<SmartHubThemePreset, ThemeTokens> = {
  white: {
    pageBg: 'bg-white',
    pageText: 'text-[#0B0B0C]',
    cardBg: 'bg-white',
    cardBorder: 'border-black/10',
    subCardBg: 'bg-[#F4F4F2]',
    badgeBg: 'bg-[#F4F4F2] border-black/10',
    badgeText: 'text-[#0B0B0C]',
    mutedText: 'text-black/60',
    primaryBtnBg: 'bg-[#0B0B0C]',
    primaryBtnHover: 'hover:bg-[#242424]',
    primaryBtnText: 'text-white',
    linkBtnBg: 'bg-white',
    linkBtnHover: 'hover:bg-[#F4F4F2]',
    linkBtnBorder: 'border-black/12',
    linkBtnText: 'text-[#0B0B0C]',
    pillBorder: 'border-black/35',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0B0C] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
    isLight: true,
  },
  black: {
    pageBg: 'bg-black',
    pageText: 'text-white',
    cardBg: 'bg-[#0D0D10]',
    cardBorder: 'border-white/[0.14]',
    subCardBg: 'bg-[#17171A]',
    badgeBg: 'bg-[#17171A] border-white/[0.14]',
    badgeText: 'text-white',
    mutedText: 'text-white/65',
    primaryBtnBg: 'bg-white',
    primaryBtnHover: 'hover:bg-white/85',
    primaryBtnText: 'text-[#0B0B0C]',
    linkBtnBg: 'bg-[#0D0D10]',
    linkBtnHover: 'hover:bg-[#1B1B1F]',
    linkBtnBorder: 'border-white/[0.16]',
    linkBtnText: 'text-white',
    pillBorder: 'border-white/40',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black',
    isLight: false,
  },
};

// Picker previews read their colours from the themes themselves, so the two can't drift apart.
const hexIn = (cls: string, fallback: string) => cls.match(/#[0-9A-Fa-f]{3,8}/)?.[0] ?? fallback;

export const THEME_SWATCHES = Object.fromEntries(
  SMART_HUB_THEME_PRESETS.map((preset) => {
    const t = THEME_MAP[preset];
    return [
      preset,
      {
        bg: hexIn(t.pageBg, t.isLight ? '#FFFFFF' : '#000000'),
        card: hexIn(t.cardBg, t.isLight ? '#FFFFFF' : '#111111'),
        accent: hexIn(t.primaryBtnBg, t.isLight ? '#0B0B0C' : '#FFFFFF'),
        text: hexIn(t.pageText, t.isLight ? '#0B0B0C' : '#FFFFFF'),
      },
    ];
  })
) as Record<SmartHubThemePreset, { bg: string; card: string; accent: string; text: string }>;
