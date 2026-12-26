import { z } from 'zod';
import { CARD_STICKERS, type CardStickerId } from './cardStickers.ts';
import { isStoredImageRef } from './media.ts';

// The look of one QR box's scan page. Every box is designed on its own; a box without a
// design uses the shop's theme preset untouched.

export const PAGE_FONTS = [
  { key: 'default', label: 'Theme default', css: '' },
  { key: 'jakarta', label: 'Plus Jakarta Sans', css: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { key: 'dm-sans', label: 'DM Sans', css: '"DM Sans", system-ui, sans-serif' },
  { key: 'playfair', label: 'Playfair Serif', css: '"Playfair Display", Georgia, serif' },
  { key: 'caveat', label: 'Caveat Script', css: '"Caveat", cursive' },
  { key: 'bebas', label: 'Bebas Display', css: '"Bebas Neue", Impact, sans-serif' },
  { key: 'mono', label: 'JetBrains Mono', css: '"JetBrains Mono", monospace' },
] as const;
export type PageFontKey = (typeof PAGE_FONTS)[number]['key'];

export const PAGE_BUTTON_SHAPES = ['rounded', 'pill', 'square'] as const;
export type PageButtonShape = (typeof PAGE_BUTTON_SHAPES)[number];

export const PAGE_BUTTON_SHAPE_LABELS: Record<PageButtonShape, string> = {
  rounded: 'Rounded',
  pill: 'Pill',
  square: 'Square',
};

export const MAX_PAGE_LAYERS = 8;
export const MAX_PAGE_IMAGE_LAYERS = 4;
const MAX_COVER_CHARS = 320_000;
const MAX_LAYER_IMAGE_CHARS = 140_000;

interface LayerBase {
  id: string;
  // Centre of the layer, as a percentage of the card's width and height
  x: number;
  y: number;
  // Width as a percentage of the card's width
  size: number;
}

export interface PageStickerLayer extends LayerBase {
  type: 'sticker';
  stickerId: CardStickerId;
  color: string;
}

export interface PageImageLayer extends LayerBase {
  type: 'image';
  src: string;
  shape: 'square' | 'rounded' | 'circle';
}

export interface PageTextLayer extends LayerBase {
  type: 'text';
  text: string;
  font: PageFontKey;
  color: string;
}

export type PageLayer = PageStickerLayer | PageImageLayer | PageTextLayer;

export interface PageDesign {
  font: PageFontKey;
  // Empty strings fall back to the shop's own value / the theme's colour
  title: string;
  tagline: string;
  note: string;
  pageBg: string;
  cardBg: string;
  textColor: string;
  buttonColor: string;
  buttonShape: PageButtonShape;
  showLogo: boolean;
  coverImage: string | null;
  layers: PageLayer[];
}

export const DEFAULT_PAGE_DESIGN: PageDesign = {
  font: 'default',
  title: '',
  tagline: '',
  note: '',
  pageBg: '',
  cardBg: '',
  textColor: '',
  buttonColor: '',
  buttonShape: 'rounded',
  showLogo: true,
  coverImage: null,
  layers: [],
};

export function isDefaultPageDesign(design: PageDesign): boolean {
  return JSON.stringify(design) === JSON.stringify(DEFAULT_PAGE_DESIGN);
}

export function pageFontCss(key: PageFontKey | undefined): string {
  return PAGE_FONTS.find((f) => f.key === key)?.css ?? '';
}

// Black or white, whichever reads better on the given background
export function contrastOn(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#0B0B0C';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#0B0B0C' : '#FFFFFF';
}

// ---- validation (shared by the editor and the API) ----

const hexOrEmpty = z.string().regex(/^(#[0-9a-fA-F]{6})?$/, 'Use a colour like #68EF3F.');
const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a colour like #68EF3F.');
// Raster uploads only: SVG data URLs can carry scripts. Saved designs point at /media/... object
// storage references instead of inline data.
const DATA_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const imageInput = (maxChars: number, tooBig: string) =>
  z.string().superRefine((value, ctx) => {
    if (isStoredImageRef(value)) return;
    if (!DATA_IMAGE_RE.test(value)) {
      ctx.addIssue({ code: 'custom', message: 'Only PNG, JPEG or WebP images are allowed.' });
      return;
    }
    if (value.length > maxChars) {
      ctx.addIssue({ code: 'custom', message: tooBig });
    }
  });

const fontKey = z.enum(PAGE_FONTS.map((f) => f.key) as [PageFontKey, ...PageFontKey[]]);
const stickerId = z.enum(CARD_STICKERS.map((s) => s.id) as [CardStickerId, ...CardStickerId[]]);

const layerBase = {
  id: z.string().trim().min(1).max(40),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  size: z.number().min(6).max(90),
};

const layerSchema = z.discriminatedUnion('type', [
  z.object({ ...layerBase, type: z.literal('sticker'), stickerId, color: hex }),
  z.object({
    ...layerBase,
    type: z.literal('image'),
    src: imageInput(MAX_LAYER_IMAGE_CHARS, 'That image is too large. Try a smaller one.'),
    shape: z.enum(['square', 'rounded', 'circle']),
  }),
  z.object({
    ...layerBase,
    type: z.literal('text'),
    text: z.string().trim().min(1).max(60),
    font: fontKey,
    color: hex,
  }),
]);

export const pageDesignSchema = z
  .object({
    font: fontKey,
    title: z.string().trim().max(80),
    tagline: z.string().trim().max(160),
    note: z.string().trim().max(160),
    pageBg: hexOrEmpty,
    cardBg: hexOrEmpty,
    textColor: hexOrEmpty,
    buttonColor: hexOrEmpty,
    buttonShape: z.enum(PAGE_BUTTON_SHAPES),
    showLogo: z.boolean(),
    coverImage: imageInput(MAX_COVER_CHARS, 'The cover image is too large. Try a smaller one.').nullable(),
    layers: z.array(layerSchema).max(MAX_PAGE_LAYERS, `A page can have up to ${MAX_PAGE_LAYERS} stickers, images and text labels.`),
  })
  .refine(
    (d) => d.layers.filter((l) => l.type === 'image').length <= MAX_PAGE_IMAGE_LAYERS,
    `A page can have up to ${MAX_PAGE_IMAGE_LAYERS} placed images.`
  );

// Accepts whatever is stored and returns a complete design, or null if it is unusable
export function normalizePageDesign(raw: unknown): PageDesign | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = pageDesignSchema.safeParse({ ...DEFAULT_PAGE_DESIGN, ...(raw as object) });
  return parsed.success ? (parsed.data as PageDesign) : null;
}

// ---- image helper for the editor (browser only) ----

// Reads an uploaded image and shrinks it so the saved page stays small and loads fast on a scan.
export async function shrinkImageFile(file: File, maxSide: number, maxChars: number): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Only PNG, JPEG or WebP images are supported.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('That file is over 8 MB. Pick a smaller image.');
  }
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Unable to read the image.')));
    reader.onerror = () => reject(new Error('Unable to read the image.'));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to open the image.'));
    el.src = source;
  });

  // PNG keeps transparency (logos, cut-outs); photos go to JPEG
  const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
  for (const side of [maxSide, Math.round(maxSide * 0.7), Math.round(maxSide * 0.5)]) {
    const scale = Math.min(1, side / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is unavailable in this browser.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const candidates = keepAlpha
      ? [canvas.toDataURL('image/webp', 0.82), canvas.toDataURL('image/png')]
      : [canvas.toDataURL('image/jpeg', 0.8)];
    const fit = candidates.find(
      (c) => /^data:image\/(png|jpeg|webp);base64,/.test(c) && c.length <= maxChars
    );
    if (fit) return fit;
  }
  throw new Error('That image is too detailed to store. Try a smaller or simpler one.');
}

// Stand artwork uses PNG or JPEG only so it can be exported to PDF. No WebP output.
export async function shrinkStandImageFile(file: File, maxSide: number, maxChars: number): Promise<string> {
  if (!['image/png', 'image/jpeg'].includes(file.type)) {
    throw new Error('Only PNG or JPEG images are supported for a printed stand.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('That file is over 8 MB. Pick a smaller image.');
  }
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Unable to read the image.')));
    reader.onerror = () => reject(new Error('Unable to read the image.'));
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Unable to open the image.'));
    el.src = source;
  });
  const keepAlpha = file.type === 'image/png';
  for (const side of [maxSide, Math.round(maxSide * 0.7), Math.round(maxSide * 0.5)]) {
    const scale = Math.min(1, side / Math.max(img.width || 1, img.height || 1));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Image processing is unavailable in this browser.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const candidates = keepAlpha
      ? [canvas.toDataURL('image/png')]
      : [canvas.toDataURL('image/jpeg', 0.85)];
    const fit = candidates.find((c) => c.length <= maxChars);
    if (fit) return fit;
  }
  throw new Error('That image is too detailed to store. Try a smaller or simpler one.');
}

export const COVER_IMAGE_LIMITS = { maxSide: 900, maxChars: MAX_COVER_CHARS } as const;
export const LAYER_IMAGE_LIMITS = { maxSide: 360, maxChars: MAX_LAYER_IMAGE_CHARS } as const;
