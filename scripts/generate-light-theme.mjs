// Generates src/app/light-theme.css: the light look of the dashboard and admin console.
//
// The app's components are written with fixed dark colours (bg-[#0D0D10], text-white/65, ...).
// Rather than rewrite every component, this script finds each dark colour utility that is used
// and writes a rule giving it a light value while <html data-app-theme="light"> is set
// (only the dashboard/admin sets it; see src/lib/appTheme.ts).
//
// Run after adding colour classes to dashboard screens:  node scripts/generate-light-theme.mjs
// Anything inside an element with data-keep-theme (scan page previews, print cards) is left alone.

import fs from 'node:fs';
import path from 'node:path';

const SRC = path.resolve('src');
const OUT = path.resolve('src/app/light-theme.css');

// ---- palette (Taptogrow: paper, ink, green, lime) ----
const INK = '28 28 28'; // Taptogrow ink, as "r g b"
const SURFACES = {
  '#000000': '#F9F9F9',
  '#070709': '#FFFFFF',
  '#0B0B0E': '#F4F6F2',
  '#0D0D10': '#FFFFFF',
  '#101014': '#F4F6F2',
  '#111115': '#FFFFFF',
  '#121216': '#FFFFFF',
  '#141418': '#EDEFEC',
  '#1A1A20': '#E3E6E1',
  '#1C1C22': '#E3E6E1',
  '#121412': '#F4F6F2',
  '#0B1712': '#E3EFE8',
  '#24190E': '#F5EDE2',
  // brand accents as solid fills
  '#68EF3F': '#E7FF25',
  '#56DC2E': '#D6EE1B',
  // status tints
  '#0F241B': '#E3EFE8',
  '#0B1A09': '#EDF5DB',
  '#230E18': '#FCE8EF',
  '#331323': '#F8D3E3',
  '#1E140E': '#F5EDE2',
  '#2B1D14': '#F0E2CC',
  '#291B12': '#F0E2CC',
};
// Light accent colours used for text and icons on dark; these are their readable-on-white versions
const INKS = {
  '#68EF3F': '#005840',
  '#56DC2E': '#00412F',
  '#58B58C': '#005840',
  '#8FE8A8': '#005840',
  '#FF77B4': '#BE185D',
  '#FF6AA8': '#BE185D',
  '#FFB37A': '#B4530A',
  '#A9B2FF': '#3F4FD6',
  '#93C5FD': '#1D4ED8',
  '#FCA5A5': '#DC2626',
  '#5EEAD4': '#0F766E',
  '#F5B041': '#A8650A',
};
// Solid blocks that keep their own background in light mode, so text on them keeps its
// dark-theme colour (white, or the bright accent)
const SATURATED = ['#0B0B0C', '#2E43FF', '#2538DB', '#3D50FF', '#236B4E', '#1D5B42', '#B35D33', '#9C502B', '#C81E68', '#B0185A', '#2B7A5B', '#C2683A', '#C8235D', '#AD1D50', '#2C7F5E'];

const VARIANTS = {
  '': '',
  hover: ':hover',
  focus: ':focus',
  'focus-visible': ':focus-visible',
  'focus-within': ':focus-within',
  active: ':active',
  disabled: ':disabled',
  placeholder: '::placeholder',
  'group-hover': null, // handled specially
};

const PROPS = {
  bg: ['background-color'],
  text: ['color'],
  border: ['border-color'],
  'border-t': ['border-top-color'],
  'border-b': ['border-bottom-color'],
  'border-l': ['border-left-color'],
  'border-r': ['border-right-color'],
  divide: ['border-color'],
  ring: ['--tw-ring-color'],
  'ring-offset': ['--tw-ring-offset-color'],
  outline: ['outline-color'],
  accent: ['accent-color'],
  fill: ['fill'],
  stroke: ['stroke'],
};

const TOKEN =
  /(?<![\w-])((?:[a-z-]+:)*)(bg|text|border-[tblr]|border|divide|ring-offset|ring|outline|accent|fill|stroke)-(white|black|\[#[0-9a-fA-F]{6}\])(?:\/(\[[0-9.]+\]|[0-9]+))?(?![\w/[-])/g;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(tsx|ts)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return `${parseInt(h.slice(0, 2), 16)} ${parseInt(h.slice(2, 4), 16)} ${parseInt(h.slice(4, 6), 16)}`;
};
const round = (n) => Math.round(n * 100) / 100;

// What a dark-theme colour becomes in light mode, or null to leave it as it is
function lightValue(util, color, alpha) {
  const kind = util.startsWith('border') || util === 'divide' || util === 'ring' || util === 'outline' ? 'line' : util;
  if (color === 'white') {
    if (kind === 'text' || kind === 'fill' || kind === 'stroke') {
      // Light text needs more weight on white than it did on black
      return `rgb(${INK} / ${alpha === null ? 1 : round(Math.min(1, alpha + 0.2))})`;
    }
    if (kind === 'bg') return alpha === null ? null : `rgb(${INK} / ${round(Math.max(0.035, alpha * 0.85))})`;
    if (kind === 'line') return `rgb(${INK} / ${alpha === null ? 0.9 : round(Math.min(1, alpha + 0.03))})`;
    if (kind === 'ring-offset') return alpha === null ? null : `rgb(${INK} / ${alpha})`;
    return null;
  }
  if (color === 'black') {
    if (kind === 'bg') {
      if (alpha === null) return SURFACES['#000000'];
      // Nearly opaque black is a surface (the sticky top bar); anything lighter is a dimming overlay
      return alpha >= 0.9 ? `rgb(${hexToRgb(SURFACES['#000000'])} / ${alpha})` : `rgb(${INK} / ${round(alpha * 0.55)})`;
    }
    if (kind === 'ring-offset') return SURFACES['#000000'];
    return null;
  }
  const hex = color.toUpperCase();
  if (kind === 'bg' || kind === 'ring-offset') {
    const surface = SURFACES[hex];
    if (!surface) return null;
    return alpha === null ? surface : `rgb(${hexToRgb(surface)} / ${alpha})`;
  }
  if (kind === 'text' || kind === 'fill' || kind === 'stroke' || kind === 'accent') {
    const ink = INKS[hex];
    if (!ink) return null;
    return alpha === null ? ink : `rgb(${hexToRgb(ink)} / ${alpha})`;
  }
  if (kind === 'line') {
    // Accent borders: keep the hue but use the readable version so they show on white
    const ink = INKS[hex];
    if (ink) return alpha === null ? ink : `rgb(${hexToRgb(ink)} / ${round(Math.min(1, alpha + 0.1))})`;
    const surface = SURFACES[hex];
    return surface ? `rgb(${INK} / 0.14)` : null;
  }
  return null;
}

const escapeClass = (cls) => cls.replace(/[^a-zA-Z0-9_-]/g, (ch) => `\\${ch}`);

const tokens = new Map();
for (const file of walk(SRC)) {
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(TOKEN)) {
    tokens.set(m[0], { variants: m[1], util: m[2], color: m[3].replace(/^\[|\]$/g, ''), alphaRaw: m[4] ?? null });
  }
}

const SCOPE = ':where(html[data-app-theme="light"])';
const KEEP = ':where(:not([data-keep-theme], [data-keep-theme] *))';
const rules = [];
const keptTextClasses = [];
const skipped = [];

for (const [cls, t] of [...tokens].sort(([a], [b]) => a.localeCompare(b))) {
  const alpha = t.alphaRaw === null ? null : t.alphaRaw.startsWith('[') ? Number(t.alphaRaw.slice(1, -1)) : Number(t.alphaRaw) / 100;
  const variantList = t.variants.split(':').filter(Boolean);
  if (variantList.some((v) => !(v in VARIANTS))) {
    skipped.push(cls);
    continue;
  }
  const value = lightValue(t.util, t.color, alpha);
  if (value === null) continue;

  let selector = `.${escapeClass(cls)}`;
  let prefix = '';
  for (const v of variantList) {
    if (v === 'group-hover') prefix = ':where(.group):hover ';
    else selector += VARIANTS[v];
  }
  // ::placeholder must come last, after the keep-out test
  const pseudoElement = selector.endsWith('::placeholder') ? '::placeholder' : '';
  if (pseudoElement) selector = selector.slice(0, -pseudoElement.length);
  const full = `${SCOPE} ${prefix}${selector}${KEEP}${pseudoElement}`;

  const body =
    t.util === 'divide'
      ? null
      : PROPS[t.util].map((p) => `${p}: ${value};`).join(' ');
  if (t.util === 'divide') {
    rules.push(`${SCOPE} ${prefix}${selector}${KEEP} > :not(:last-child) { border-color: ${value}; }`);
  } else {
    rules.push(`${full} { ${body} }`);
  }
  if (t.util === 'text' && variantList.length === 0) {
    const original =
      t.color === 'white'
        ? `rgb(255 255 255 / ${alpha ?? 1})`
        : alpha === null
          ? t.color
          : `rgb(${hexToRgb(t.color)} / ${alpha})`;
    keptTextClasses.push({ selector: `.${escapeClass(cls)}`, original });
  }
}

// White text keeps its colour on solid colour blocks (quick-link tiles, status icon boxes)
const saturatedSelector = `:is(${SATURATED.flatMap((hex) => {
  const variants = new Set([hex, hex.toLowerCase(), hex.toUpperCase()]);
  for (const key of tokens.keys()) {
    const m = /\[(#[0-9a-fA-F]{6})\]/.exec(key);
    if (m && m[1].toUpperCase() === hex && key.startsWith('bg-')) variants.add(m[1]);
  }
  return [...variants].map((v) => `.${escapeClass(`bg-[${v}]`)}`);
}).join(', ')})`;
const restore = keptTextClasses.map(
  ({ selector, original }) =>
    `${SCOPE} ${saturatedSelector}${selector}, ${SCOPE} ${saturatedSelector} ${selector} { color: ${original}; }`
);

const css = `/* GENERATED by scripts/generate-light-theme.mjs. Do not edit by hand; re-run the script. */
@layer utilities {
${rules.map((r) => '  ' + r).join('\n')}

  /* text keeps its dark-theme colour on blocks that keep their own background */
${restore.map((r) => '  ' + r).join('\n')}
}
`;
fs.writeFileSync(OUT, css);
console.log(`light-theme.css: ${rules.length} colour rules, ${restore.length} kept-text rules, from ${tokens.size} colour classes`);
if (skipped.length) console.log(`skipped (variant not handled): ${skipped.join(', ')}`);
