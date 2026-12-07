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
  // Light themes get darker brand icons and contrasting focus rings.
  isLight: boolean;
}

export const THEME_MAP: Record<SmartHubThemePreset, ThemeTokens> = {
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
    isLight: false,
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
    isLight: true,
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
    isLight: false,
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
    isLight: false,
  },
  midnight_blue: {
    pageBg: 'bg-[#0A1020]',
    pageText: 'text-[#F3F6FF]',
    cardBg: 'bg-[#101A30]',
    cardBorder: 'border-[#22365A]',
    subCardBg: 'bg-[#16233D]',
    badgeBg: 'bg-[#16233D] border-[#25395C]',
    badgeText: 'text-[#6EA8FF]',
    mutedText: 'text-[#A9B6D0]',
    primaryBtnBg: 'bg-[#4F8DFD]',
    primaryBtnHover: 'hover:bg-[#3D7BEB]',
    primaryBtnText: 'text-[#061024]',
    linkBtnBg: 'bg-[#101A30]',
    linkBtnHover: 'hover:bg-[#16233D]',
    linkBtnBorder: 'border-[#22365A]',
    linkBtnText: 'text-[#F3F6FF]',
    pillBorder: 'border-[#F3F6FF]/35',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4F8DFD] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A1020]',
    isLight: false,
  },
  royal_plum: {
    pageBg: 'bg-[#160D1C]',
    pageText: 'text-[#F8F3FB]',
    cardBg: 'bg-[#201328]',
    cardBorder: 'border-[#3A2346]',
    subCardBg: 'bg-[#2A1833]',
    badgeBg: 'bg-[#2A1833] border-[#43284F]',
    badgeText: 'text-[#F0C674]',
    mutedText: 'text-[#C9B3D6]',
    primaryBtnBg: 'bg-[#F0C674]',
    primaryBtnHover: 'hover:bg-[#E0B460]',
    primaryBtnText: 'text-[#24150A]',
    linkBtnBg: 'bg-[#201328]',
    linkBtnHover: 'hover:bg-[#2A1833]',
    linkBtnBorder: 'border-[#3B2646]',
    linkBtnText: 'text-[#F8F3FB]',
    pillBorder: 'border-[#F8F3FB]/35',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F0C674] focus-visible:ring-offset-2 focus-visible:ring-offset-[#160D1C]',
    isLight: false,
  },
  ocean_teal: {
    pageBg: 'bg-[#071A1E]',
    pageText: 'text-[#ECFDFA]',
    cardBg: 'bg-[#0D262B]',
    cardBorder: 'border-[#1B3B41]',
    subCardBg: 'bg-[#123138]',
    badgeBg: 'bg-[#123138] border-[#1F464D]',
    badgeText: 'text-[#5EEAD4]',
    mutedText: 'text-[#9FC4C4]',
    primaryBtnBg: 'bg-[#2DD4BF]',
    primaryBtnHover: 'hover:bg-[#22B7A4]',
    primaryBtnText: 'text-[#04211D]',
    linkBtnBg: 'bg-[#0D262B]',
    linkBtnHover: 'hover:bg-[#123138]',
    linkBtnBorder: 'border-[#1E444B]',
    linkBtnText: 'text-[#ECFDFA]',
    pillBorder: 'border-[#ECFDFA]/35',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071A1E]',
    isLight: false,
  },
  rose_quartz: {
    pageBg: 'bg-[#FBF1F4]',
    pageText: 'text-[#3B2430]',
    cardBg: 'bg-[#FFFAFC]',
    cardBorder: 'border-[#EED5DE]',
    subCardBg: 'bg-[#F7E3EA]',
    badgeBg: 'bg-[#F7E3EA] border-[#EED5DE]',
    badgeText: 'text-[#B03A6A]',
    mutedText: 'text-[#8C6C7A]',
    primaryBtnBg: 'bg-[#B03A6A]',
    primaryBtnHover: 'hover:bg-[#9C2F5D]',
    primaryBtnText: 'text-[#FFF7FA]',
    linkBtnBg: 'bg-[#FFFAFC]',
    linkBtnHover: 'hover:bg-white',
    linkBtnBorder: 'border-[#EED5DE]',
    linkBtnText: 'text-[#3B2430]',
    pillBorder: 'border-[#3B2430]/60',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B03A6A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF1F4]',
    isLight: true,
  },
  sunset_peach: {
    pageBg: 'bg-[#FFF4EC]',
    pageText: 'text-[#3D2418]',
    cardBg: 'bg-[#FFFBF6]',
    cardBorder: 'border-[#F2D9C7]',
    subCardBg: 'bg-[#FBE7D8]',
    badgeBg: 'bg-[#FBE7D8] border-[#F2D9C7]',
    badgeText: 'text-[#C05A1F]',
    mutedText: 'text-[#9A7159]',
    primaryBtnBg: 'bg-[#E8622C]',
    primaryBtnHover: 'hover:bg-[#D5531F]',
    primaryBtnText: 'text-[#FFF9F4]',
    linkBtnBg: 'bg-[#FFFBF6]',
    linkBtnHover: 'hover:bg-[#FFF4EC]',
    linkBtnBorder: 'border-[#F0D6C3]',
    linkBtnText: 'text-[#3D2418]',
    pillBorder: 'border-[#3D2418]/60',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8622C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EC]',
    isLight: true,
  },
  mono_slate: {
    pageBg: 'bg-[#F4F4F2]',
    pageText: 'text-[#141414]',
    cardBg: 'bg-white',
    cardBorder: 'border-[#DDDDD8]',
    subCardBg: 'bg-[#EBEBE7]',
    badgeBg: 'bg-[#EBEBE7] border-[#DDDDD8]',
    badgeText: 'text-[#3F3F3F]',
    mutedText: 'text-[#6B6B66]',
    primaryBtnBg: 'bg-[#111111]',
    primaryBtnHover: 'hover:bg-[#2B2B2B]',
    primaryBtnText: 'text-white',
    linkBtnBg: 'bg-white',
    linkBtnHover: 'hover:bg-[#F7F7F5]',
    linkBtnBorder: 'border-[#DDDDD8]',
    linkBtnText: 'text-[#141414]',
    pillBorder: 'border-[#141414]/60',
    focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F4F4F2]',
    isLight: true,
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
        bg: hexIn(t.pageBg, t.isLight ? '#F5F5F5' : '#000000'),
        card: hexIn(t.cardBg, t.isLight ? '#FFFFFF' : '#111111'),
        accent: hexIn(t.primaryBtnBg, '#68EF3F'),
        text: hexIn(t.pageText, t.isLight ? '#141414' : '#FFFFFF'),
      },
    ];
  })
) as Record<SmartHubThemePreset, { bg: string; card: string; accent: string; text: string }>;
