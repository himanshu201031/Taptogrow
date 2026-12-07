import { describe, expect, it } from 'vitest';
import {
  contrastOn,
  DEFAULT_PAGE_DESIGN,
  isDefaultPageDesign,
  MAX_PAGE_IMAGE_LAYERS,
  MAX_PAGE_LAYERS,
  normalizePageDesign,
  pageDesignSchema,
  type PageDesign,
} from '../src/lib/pageDesign.ts';

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const design = (patch: Partial<PageDesign> = {}): PageDesign => ({ ...DEFAULT_PAGE_DESIGN, ...patch });

describe('QR box page design', () => {
  it('accepts the default design and a fully customised one', () => {
    expect(pageDesignSchema.safeParse(DEFAULT_PAGE_DESIGN).success).toBe(true);
    expect(isDefaultPageDesign(design())).toBe(true);

    const custom = design({
      font: 'playfair',
      title: 'Table 4',
      tagline: 'Order from your seat',
      note: 'Show this page for 10% off',
      pageBg: '#E8EBE0',
      cardBg: '#FFFFFF',
      textColor: '#1F3D2E',
      buttonColor: '#2F5644',
      buttonShape: 'pill',
      showLogo: false,
      coverImage: PNG,
      layers: [
        { id: 's1', type: 'sticker', stickerId: 'five-stars', color: '#EAB308', x: 84, y: 12, size: 22 },
        { id: 'i1', type: 'image', src: PNG, shape: 'circle', x: 20, y: 30, size: 18 },
        { id: 't1', type: 'text', text: 'Thank you!', font: 'caveat', color: '#68EF3F', x: 50, y: 8, size: 30 },
      ],
    });
    expect(pageDesignSchema.safeParse(custom).success).toBe(true);
    expect(isDefaultPageDesign(custom)).toBe(false);
  });

  it('rejects anything that could inject markup, scripts or CSS', () => {
    const bad: Array<Partial<PageDesign>> = [
      { pageBg: 'red; background:url(https://evil.example)' },
      { textColor: 'javascript:alert(1)' },
      { buttonColor: '#12345' },
      { coverImage: 'data:image/svg+xml;base64,PHN2Zz48c2NyaXB0PmFsZXJ0KDEpPC9zY3JpcHQ+PC9zdmc+' },
      { coverImage: 'https://evil.example/tracker.png' },
      { coverImage: 'data:text/html;base64,PHNjcmlwdD4=' },
      { font: 'comic-sans' as PageDesign['font'] },
      { buttonShape: 'star' as PageDesign['buttonShape'] },
      { layers: [{ id: 'x', type: 'image', src: 'javascript:alert(1)', shape: 'rounded', x: 1, y: 1, size: 20 }] },
      { layers: [{ id: 'x', type: 'sticker', stickerId: 'nope' as never, color: '#000000', x: 1, y: 1, size: 20 }] },
      { layers: [{ id: 'x', type: 'text', text: 'hi', font: 'default', color: 'url(x)', x: 1, y: 1, size: 20 }] },
    ];
    for (const patch of bad) {
      expect(pageDesignSchema.safeParse(design(patch)).success, JSON.stringify(patch).slice(0, 80)).toBe(false);
    }
  });

  it('keeps placed items inside the card and within the count and size limits', () => {
    const sticker = (i: number, patch = {}) => ({
      id: `s${i}`,
      type: 'sticker' as const,
      stickerId: 'top-rated' as const,
      color: '#D97706',
      x: 50,
      y: 50,
      size: 20,
      ...patch,
    });
    expect(pageDesignSchema.safeParse(design({ layers: [sticker(1, { x: 140 })] })).success).toBe(false);
    expect(pageDesignSchema.safeParse(design({ layers: [sticker(1, { y: -5 })] })).success).toBe(false);
    expect(pageDesignSchema.safeParse(design({ layers: [sticker(1, { size: 500 })] })).success).toBe(false);

    const full = Array.from({ length: MAX_PAGE_LAYERS }, (_, i) => sticker(i));
    expect(pageDesignSchema.safeParse(design({ layers: full })).success).toBe(true);
    expect(pageDesignSchema.safeParse(design({ layers: [...full, sticker(99)] })).success).toBe(false);

    const images = Array.from({ length: MAX_PAGE_IMAGE_LAYERS + 1 }, (_, i) => ({
      id: `i${i}`,
      type: 'image' as const,
      src: PNG,
      shape: 'rounded' as const,
      x: 10,
      y: 10,
      size: 20,
    }));
    expect(pageDesignSchema.safeParse(design({ layers: images })).success).toBe(false);

    const huge = `data:image/png;base64,${'A'.repeat(400_000)}`;
    expect(pageDesignSchema.safeParse(design({ coverImage: huge })).success).toBe(false);
    expect(pageDesignSchema.safeParse(design({ title: 'x'.repeat(81) })).success).toBe(false);
  });

  it('fills in missing fields of a stored design and discards an unusable one', () => {
    expect(normalizePageDesign(null)).toBeNull();
    expect(normalizePageDesign('nope')).toBeNull();
    expect(normalizePageDesign({ pageBg: 'not-a-colour' })).toBeNull();

    const partial = normalizePageDesign({ buttonColor: '#2F5644' });
    expect(partial).toEqual(design({ buttonColor: '#2F5644' }));
  });

  it('picks readable text for a custom button colour', () => {
    expect(contrastOn('#68EF3F')).toBe('#0B0B0C');
    expect(contrastOn('#FFFFFF')).toBe('#0B0B0C');
    expect(contrastOn('#2F5644')).toBe('#FFFFFF');
    expect(contrastOn('#000000')).toBe('#FFFFFF');
  });
});
