import {
  ImagePlus,
  Link2,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sticker,
  Trash2,
  Type,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { buildStickerDataUri, CARD_STICKERS, type CardStickerId } from '../lib/cardStickers.ts';
import {
  COVER_IMAGE_LIMITS,
  LAYER_IMAGE_LIMITS,
  MAX_PAGE_IMAGE_LAYERS,
  MAX_PAGE_LAYERS,
  PAGE_BUTTON_SHAPE_LABELS,
  PAGE_BUTTON_SHAPES,
  PAGE_FONTS,
  shrinkImageFile,
  type PageDesign,
  type PageFontKey,
  type PageImageLayer,
  type PageLayer,
} from '../lib/pageDesign.ts';
import {
  HUB_LINK_LABELS,
  HUB_LINK_TYPES,
  validateHubLinkUrl,
  type HubLinkType,
} from '../lib/validation/qr.ts';
import { Checkbox } from './Checkbox.tsx';
import { Select } from './Select.tsx';

type StudioTab = 'text' | 'links' | 'colors' | 'images' | 'stickers';

const TABS: Array<{ key: StudioTab; label: string; Icon: typeof Type }> = [
  { key: 'text', label: 'Text & Fonts', Icon: Type },
  { key: 'links', label: 'Links', Icon: Link2 },
  { key: 'colors', label: 'Colours & Buttons', Icon: Palette },
  { key: 'images', label: 'Images', Icon: ImagePlus },
  { key: 'stickers', label: 'Stickers', Icon: Sticker },
];

const COLOR_FIELDS: Array<{
  key: 'pageBg' | 'cardBg' | 'textColor' | 'buttonColor';
  label: string;
  presets: string[];
}> = [
  { key: 'pageBg', label: 'Page background', presets: ['#000000', '#0B1412', '#F5EDE2', '#E8EBE0', '#FFFFFF'] },
  { key: 'cardBg', label: 'Card', presets: ['#0D0D10', '#111E1B', '#FDFAF4', '#FFFFFF', '#1A1420'] },
  { key: 'textColor', label: 'Text', presets: ['#FFFFFF', '#F2F7F5', '#2C231B', '#0B0B0C', '#1F3D2E'] },
  { key: 'buttonColor', label: 'Main button', presets: ['#68EF3F', '#2F5644', '#F5B041', '#2E43FF', '#0B0B0C'] },
];

const INPUT_CLASS =
  'w-full px-2.5 py-1.5 text-xs bg-[#0D0D10] border border-white/[0.16] rounded-xl text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-[#68EF3F]';
const LABEL_CLASS = 'block text-[11px] font-medium text-white/70 mb-1';

const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

// The page studio for one QR box: the same idea as the print card studio, for the scan page.
// Settings restyle the page; stickers, images and text labels are dragged on the preview.
export function PageStudio(props: {
  design: PageDesign;
  shopName: string;
  shopTagline: string;
  selectedLayerId: string | null;
  onSelectLayer: (id: string | null) => void;
  onChange: (next: PageDesign) => void;
  dirty: boolean;
  hasSavedDesign: boolean;
  saving: boolean;
  onSave: () => void;
  onReset: () => void;
  // Links are saved straight away (they are not part of the design draft)
  linkCount: number;
  usesShopLinks: boolean;
  onAddLink: (link: { linkType: HubLinkType; label: string; destinationUrl: string }) => Promise<void>;
}) {
  const { design, onChange, selectedLayerId, onSelectLayer } = props;
  const [tab, setTab] = useState<StudioTab>('text');
  const [imageError, setImageError] = useState<string | null>(null);
  const [busyImage, setBusyImage] = useState<'cover' | 'layer' | null>(null);
  const [newText, setNewText] = useState('Thank you for visiting!');
  const [newTextFont, setNewTextFont] = useState<PageFontKey>('caveat');
  const [newTextColor, setNewTextColor] = useState('#68EF3F');
  const [stickerColor, setStickerColor] = useState('');
  const [imageShape, setImageShape] = useState<PageImageLayer['shape']>('rounded');
  const [linkType, setLinkType] = useState<HubLinkType>('custom');
  const [linkLabel, setLinkLabel] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [linkNotice, setLinkNotice] = useState<string | null>(null);
  const [addingLink, setAddingLink] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const layerInputRef = useRef<HTMLInputElement>(null);

  const set = (patch: Partial<PageDesign>) => onChange({ ...design, ...patch });
  const layersFull = design.layers.length >= MAX_PAGE_LAYERS;
  const imageLayerCount = design.layers.filter((l) => l.type === 'image').length;
  const selectedLayer = design.layers.find((l) => l.id === selectedLayerId) ?? null;

  const addLayer = (layer: PageLayer) => {
    if (layersFull) return;
    set({ layers: [...design.layers, layer] });
    onSelectLayer(layer.id);
  };
  const patchLayer = (id: string, patch: Partial<PageLayer>) =>
    set({ layers: design.layers.map((l) => (l.id === id ? ({ ...l, ...patch } as PageLayer) : l)) });
  const removeLayer = (id: string) => {
    set({ layers: design.layers.filter((l) => l.id !== id) });
    onSelectLayer(null);
  };

  const handleImage = async (kind: 'cover' | 'layer', event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusyImage(kind);
    setImageError(null);
    try {
      if (kind === 'cover') {
        set({ coverImage: await shrinkImageFile(file, COVER_IMAGE_LIMITS.maxSide, COVER_IMAGE_LIMITS.maxChars) });
      } else {
        const src = await shrinkImageFile(file, LAYER_IMAGE_LIMITS.maxSide, LAYER_IMAGE_LIMITS.maxChars);
        addLayer({ id: newId('img'), type: 'image', src, shape: imageShape, x: 80, y: 14, size: 22 });
      }
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Unable to use that image.');
    } finally {
      setBusyImage(null);
    }
  };

  const handleAddLink = async (event: FormEvent) => {
    event.preventDefault();
    setLinkNotice(null);
    const check = validateHubLinkUrl(linkType, linkUrl);
    if (!check.valid) {
      setLinkError(check.error ?? 'Enter a valid link.');
      return;
    }
    const label = linkLabel.trim() || HUB_LINK_LABELS[linkType];
    setAddingLink(true);
    setLinkError(null);
    try {
      await props.onAddLink({ linkType, label, destinationUrl: linkUrl.trim() });
      setLinkLabel('');
      setLinkUrl('');
      setLinkNotice(`"${label}" is now on this QR stand's page.`);
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : 'Unable to add the link.');
    } finally {
      setAddingLink(false);
    }
  };

  return (
    <section className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/[0.10]">
        <div>
          <h2 className="text-base font-semibold text-white">Page Studio</h2>
          <p className="text-xs text-white/60 mt-1">
            Design the page this QR stand opens. Stickers, images and text labels can be
            dragged on the preview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={props.saving || (!props.dirty && !props.hasSavedDesign)}
            onClick={props.onReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white/80 bg-white/[0.06] border border-white/[0.14] hover:bg-white/[0.12] disabled:opacity-50 rounded-xl whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Design</span>
          </button>
          <button
            type="button"
            disabled={props.saving || !props.dirty}
            onClick={props.onSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl whitespace-nowrap"
          >
            {props.saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{props.dirty ? 'Save Design' : 'Saved'}</span>
          </button>
        </div>
      </div>

      <div className="bg-[#141418] border border-white/[0.12] rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.10] pb-3">
          <div
            role="tablist"
            aria-label="Page studio sections"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#0D0D10] border border-white/[0.10] rounded-xl"
          >
            {TABS.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  tab === key ? 'bg-[#68EF3F] text-[#0B0B0C] font-semibold' : 'text-white/65 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <span className="text-xs font-mono text-white/55 tabular-nums">
            {design.layers.length}/{MAX_PAGE_LAYERS} placed items
          </span>
        </div>

        {tab === 'text' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ps-font" className={LABEL_CLASS}>
                  Page font
                </label>
                <Select
                  id="ps-font"
                  value={design.font}
                  onChange={(e) => set({ font: e.target.value as PageFontKey })}
                  className={INPUT_CLASS}
                >
                  {PAGE_FONTS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="ps-title" className={LABEL_CLASS}>
                  Title on this QR stand
                </label>
                <input
                  id="ps-title"
                  type="text"
                  maxLength={80}
                  value={design.title}
                  onChange={(e) => set({ title: e.target.value })}
                  placeholder={props.shopName || 'Shop name'}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ps-tagline" className={LABEL_CLASS}>
                  Tagline on this QR stand
                </label>
                <input
                  id="ps-tagline"
                  type="text"
                  maxLength={160}
                  value={design.tagline}
                  onChange={(e) => set({ tagline: e.target.value })}
                  placeholder={props.shopTagline || 'Shown under the title'}
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label htmlFor="ps-note" className={LABEL_CLASS}>
                  Note under the links
                </label>
                <input
                  id="ps-note"
                  type="text"
                  maxLength={160}
                  value={design.note}
                  onChange={(e) => set({ note: e.target.value })}
                  placeholder="e.g., Show this page for 10% off"
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <p className="text-[11px] text-white/50">
              Leave the title or tagline empty to use the shop&apos;s own.
            </p>

            <div className="pt-3 border-t border-white/[0.10] flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[180px]">
                <label htmlFor="ps-new-text" className={LABEL_CLASS}>
                  Add a text label to drag onto the page
                </label>
                <input
                  id="ps-new-text"
                  type="text"
                  maxLength={60}
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>
              <div className="w-40">
                <label htmlFor="ps-new-text-font" className={LABEL_CLASS}>
                  Font
                </label>
                <Select
                  id="ps-new-text-font"
                  value={newTextFont}
                  onChange={(e) => setNewTextFont(e.target.value as PageFontKey)}
                  className={INPUT_CLASS}
                >
                  {PAGE_FONTS.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <span className={LABEL_CLASS}>Colour</span>
                <input
                  type="color"
                  aria-label="Text label colour"
                  value={newTextColor}
                  onChange={(e) => setNewTextColor(e.target.value)}
                  className="size-8 p-0 border border-white/25 rounded cursor-pointer bg-[#0D0D10]"
                />
              </div>
              <button
                type="button"
                disabled={layersFull || !newText.trim()}
                onClick={() =>
                  addLayer({
                    id: newId('txt'),
                    type: 'text',
                    text: newText.trim(),
                    font: newTextFont,
                    color: newTextColor,
                    x: 50,
                    y: 4,
                    size: 26,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Text</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'links' && (
          <form onSubmit={handleAddLink} className="space-y-3">
            {linkError && (
              <div role="alert" className="text-xs text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-xl px-3 py-2">
                {linkError}
              </div>
            )}
            {linkNotice && (
              <div role="status" className="text-xs text-[#58B58C] bg-[#0F241B] border border-[#58B58C]/35 rounded-xl px-3 py-2">
                {linkNotice}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ps-link-type" className={LABEL_CLASS}>
                  Type
                </label>
                <Select
                  id="ps-link-type"
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value as HubLinkType)}
                  className={INPUT_CLASS}
                >
                  {HUB_LINK_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {HUB_LINK_LABELS[t]}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="ps-link-label" className={LABEL_CLASS}>
                  Button text
                </label>
                <input
                  id="ps-link-label"
                  type="text"
                  maxLength={60}
                  value={linkLabel}
                  onChange={(e) => setLinkLabel(e.target.value)}
                  placeholder={HUB_LINK_LABELS[linkType]}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[220px]">
                <label htmlFor="ps-link-url" className={LABEL_CLASS}>
                  {linkType === 'whatsapp' ? 'WhatsApp number or link' : 'URL'}
                </label>
                <input
                  id="ps-link-url"
                  type="text"
                  required
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder={linkType === 'whatsapp' ? '919876543210' : 'https://yourdomain.com/page'}
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
              <button
                type="submit"
                disabled={addingLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl whitespace-nowrap"
              >
                {addingLink ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>Add Link</span>
              </button>
            </div>
            <p className="text-[11px] text-white/50 leading-relaxed">
              {props.usesShopLinks
                ? props.linkCount > 0
                  ? 'This QR stand currently shows the shop links. Adding a link here gives the QR stand its own list: the shop links are copied in and your new link is added to them.'
                  : 'The link is added to this QR stand only and goes live straight away.'
                : `This QR stand has ${props.linkCount} link${props.linkCount === 1 ? '' : 's'} of its own. New links go live straight away; edit, reorder or remove them under "Links on This Stand" below.`}
            </p>
          </form>
        )}

        {tab === 'colors' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {COLOR_FIELDS.map((field) => {
                const value = design[field.key];
                return (
                  <div key={field.key}>
                    <span className={LABEL_CLASS}>{field.label}</span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => set({ [field.key]: '' })}
                        aria-pressed={value === ''}
                        className={`px-2 py-1 text-[11px] rounded-md border ${
                          value === ''
                            ? 'border-[#68EF3F] text-[#68EF3F]'
                            : 'border-white/[0.16] text-white/70 hover:bg-white/[0.08]'
                        }`}
                      >
                        Theme
                      </button>
                      {field.presets.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          title={hex}
                          aria-label={`${field.label} ${hex}`}
                          aria-pressed={value.toLowerCase() === hex.toLowerCase()}
                          onClick={() => set({ [field.key]: hex })}
                          style={{ backgroundColor: hex }}
                          className={`size-6 rounded-md border transition-transform ${
                            value.toLowerCase() === hex.toLowerCase()
                              ? 'ring-2 ring-[#68EF3F] ring-offset-1 ring-offset-[#141418] border-white'
                              : 'border-white/25 hover:scale-105'
                          }`}
                        />
                      ))}
                      <input
                        type="color"
                        aria-label={`Custom ${field.label.toLowerCase()} colour`}
                        value={value || '#000000'}
                        onChange={(e) => set({ [field.key]: e.target.value })}
                        className="size-7 p-0 border border-white/25 rounded cursor-pointer bg-[#0D0D10]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/[0.10]">
              <span className={LABEL_CLASS}>Button shape</span>
              <div className="inline-flex items-center gap-1 p-1 bg-[#0D0D10] border border-white/[0.10] rounded-xl">
                {PAGE_BUTTON_SHAPES.map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    aria-pressed={design.buttonShape === shape}
                    onClick={() => set({ buttonShape: shape })}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                      design.buttonShape === shape
                        ? 'bg-white text-[#0B0B0C] font-semibold'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {PAGE_BUTTON_SHAPE_LABELS[shape]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'images' && (
          <div className="space-y-4">
            {imageError && (
              <div className="text-xs text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-xl px-3 py-2">
                {imageError}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className={LABEL_CLASS}>Cover image (banner at the top)</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyImage !== null}
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] disabled:opacity-50 rounded-xl"
                  >
                    {busyImage === 'cover' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{design.coverImage ? 'Replace Cover' : 'Upload Cover'}</span>
                  </button>
                  {design.coverImage && (
                    <button
                      type="button"
                      onClick={() => set({ coverImage: null })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-white/70 hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleImage('cover', e)}
                  className="sr-only"
                  aria-label="Upload cover image"
                />
              </div>

              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0D0D10] border border-white/[0.12] cursor-pointer self-end">
                <span className="text-xs font-medium text-white">Show the shop logo</span>
                <Checkbox
                  checked={design.showLogo}
                  onChange={(e) => set({ showLogo: e.target.checked })}
                />
              </label>
            </div>

            <div className="pt-3 border-t border-white/[0.10] flex flex-wrap items-end gap-3">
              <div>
                <span className={LABEL_CLASS}>
                  Place an image on the page ({imageLayerCount}/{MAX_PAGE_IMAGE_LAYERS})
                </span>
                <button
                  type="button"
                  disabled={busyImage !== null || layersFull || imageLayerCount >= MAX_PAGE_IMAGE_LAYERS}
                  onClick={() => layerInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl"
                >
                  {busyImage === 'layer' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Add Image</span>
                </button>
                <input
                  ref={layerInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => handleImage('layer', e)}
                  className="sr-only"
                  aria-label="Upload an image to place on the page"
                />
              </div>
              <div className="w-36">
                <label htmlFor="ps-image-shape" className={LABEL_CLASS}>
                  Shape
                </label>
                <Select
                  id="ps-image-shape"
                  value={imageShape}
                  onChange={(e) => setImageShape(e.target.value as PageImageLayer['shape'])}
                  className={INPUT_CLASS}
                >
                  <option value="rounded">Rounded</option>
                  <option value="circle">Circle</option>
                  <option value="square">Square</option>
                </Select>
              </div>
            </div>
          </div>
        )}

        {tab === 'stickers' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[11px] font-medium text-white/70">Sticker colour</span>
              <button
                type="button"
                onClick={() => setStickerColor('')}
                aria-pressed={stickerColor === ''}
                className={`px-2 py-1 text-[11px] rounded-md border ${
                  stickerColor === ''
                    ? 'border-[#68EF3F] text-[#68EF3F]'
                    : 'border-white/[0.16] text-white/70 hover:bg-white/[0.08]'
                }`}
              >
                Original
              </button>
              <input
                type="color"
                aria-label="Sticker colour"
                value={stickerColor || '#68EF3F'}
                onChange={(e) => setStickerColor(e.target.value)}
                className="size-7 p-0 border border-white/25 rounded cursor-pointer bg-[#0D0D10]"
              />
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {CARD_STICKERS.filter((sticker) => !sticker.hidden).map((sticker) => {
                const color = stickerColor || sticker.defaultColor;
                return (
                  <button
                    key={sticker.id}
                    type="button"
                    disabled={layersFull}
                    title={sticker.label}
                    onClick={() =>
                      addLayer({
                        id: newId('stk'),
                        type: 'sticker',
                        stickerId: sticker.id as CardStickerId,
                        color,
                        x: 84,
                        y: 12,
                        size: 22,
                      })
                    }
                    className="p-2 rounded-xl bg-[#0D0D10] border border-white/[0.12] hover:border-[#68EF3F]/60 disabled:opacity-40 flex flex-col items-center gap-1"
                  >
                    <img src={buildStickerDataUri(sticker.id, color)} alt="" className="size-10" />
                    <span className="text-[10px] text-white/65 truncate max-w-full">{sticker.label}</span>
                  </button>
                );
              })}
            </div>
            {layersFull && (
              <p className="text-[11px] text-[#FFB37A]">
                This page already has {MAX_PAGE_LAYERS} placed items. Remove one to add another.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Controls for whichever placed item is selected on the preview */}
      {selectedLayer ? (
        <div className="bg-[#141418] border border-[#68EF3F]/35 rounded-2xl p-3.5 flex flex-wrap items-end gap-4">
          <div className="text-xs font-semibold text-white min-w-[110px]">
            {selectedLayer.type === 'text' ? 'Text label' : selectedLayer.type === 'image' ? 'Image' : 'Sticker'}
            <span className="block font-normal text-white/55">selected</span>
          </div>
          {selectedLayer.type === 'text' && (
            <div className="flex-1 min-w-[160px]">
              <label htmlFor="ps-layer-text" className={LABEL_CLASS}>
                Text
              </label>
              <input
                id="ps-layer-text"
                type="text"
                maxLength={60}
                value={selectedLayer.text}
                onChange={(e) => patchLayer(selectedLayer.id, { text: e.target.value })}
                className={INPUT_CLASS}
              />
            </div>
          )}
          <div className="w-40">
            <label htmlFor="ps-layer-size" className={LABEL_CLASS}>
              Size
            </label>
            <input
              id="ps-layer-size"
              type="range"
              min={6}
              max={90}
              value={selectedLayer.size}
              onChange={(e) => patchLayer(selectedLayer.id, { size: Number(e.target.value) })}
              className="w-full accent-[#68EF3F]"
            />
          </div>
          {selectedLayer.type !== 'image' && (
            <div>
              <span className={LABEL_CLASS}>Colour</span>
              <input
                type="color"
                aria-label="Selected item colour"
                value={selectedLayer.color}
                onChange={(e) => patchLayer(selectedLayer.id, { color: e.target.value })}
                className="size-8 p-0 border border-white/25 rounded cursor-pointer bg-[#0D0D10]"
              />
            </div>
          )}
          <button
            type="button"
            onClick={() => removeLayer(selectedLayer.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.14] hover:bg-white/[0.12] rounded-xl"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      ) : (
        design.layers.length > 0 && (
          <p className="text-[11px] text-white/50">
            Click a sticker, image or text label on the preview to resize, recolour or remove it. Drag
            it to move, or use the arrow keys.
          </p>
        )
      )}
    </section>
  );
}
