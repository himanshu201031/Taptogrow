import QRCode from 'qrcode';
import type { QrTemplateRecord } from './templates.ts';

export function buildPermanentQrUrl(origin: string, publicCode: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `${cleanOrigin}/q/${encodeURIComponent(publicCode)}`;
}

export async function generateQrSvg(
  permanentUrl: string,
  margin = 4,
  darkColor = '#0F172A'
): Promise<string> {
  return QRCode.toString(permanentUrl, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin,
    color: {
      dark: darkColor,
      light: '#FFFFFF',
    },
  });
}

export async function generateQrPngBuffer(
  permanentUrl: string,
  widthPx = 1024,
  margin = 4,
  darkColor = '#0F172A'
): Promise<Buffer> {
  return QRCode.toBuffer(permanentUrl, {
    type: 'png',
    width: widthPx,
    errorCorrectionLevel: 'H',
    margin,
    color: {
      dark: darkColor,
      light: '#FFFFFF',
    },
  });
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export async function generateTemplateCompositeSvg(params: {
  permanentUrl: string;
  publicCode: string;
  template: QrTemplateRecord;
  businessName?: string | null;
}): Promise<string> {
  const { permanentUrl, publicCode, template, businessName } = params;
  const qrSvg = await generateQrSvg(permanentUrl);

  // Extract inner SVG content & viewBox from qrcode's SVG output
  const viewBoxMatch = qrSvg.match(/viewBox="([^"]+)"/);
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : '0 0 37 37';
  const innerSvg = qrSvg
    .replace(/^<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '');

  const { widthMm, heightMm, qrXMm, qrYMm, qrSizeMm, themeConfig } = template;
  const isCompactCard = themeConfig.layoutVariant === 'card';
  const titleY = isCompactCard ? 16 : 12;
  const subtitleY = isCompactCard ? 23 : 18;
  const titleX = isCompactCard ? 7 : widthMm / 2;
  const textAnchor = isCompactCard ? 'start' : 'middle';
  const ctaY = isCompactCard ? 46 : Math.min(heightMm - 5, qrYMm + qrSizeMm + 9);
  const ctaX = isCompactCard ? 7 : widthMm / 2;

  const displayTitle = businessName && businessName.trim().length > 0
    ? `${businessName.trim()} — ${template.titleText}`
    : template.titleText;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${widthMm}mm" height="${heightMm}mm" viewBox="0 0 ${widthMm} ${heightMm}">
  <rect x="0" y="0" width="${widthMm}" height="${heightMm}" fill="${escapeXml(themeConfig.backgroundHex)}" />
  <rect x="2" y="2" width="${widthMm - 4}" height="${heightMm - 4}" rx="3" fill="none" stroke="${escapeXml(themeConfig.borderHex)}" stroke-width="0.4" />
  <text x="${titleX}" y="${titleY}" text-anchor="${textAnchor}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="${isCompactCard ? 4.4 : 4.8}" font-weight="700" fill="${escapeXml(themeConfig.textHex)}">${escapeXml(displayTitle.slice(0, 42))}</text>
  <text x="${titleX}" y="${subtitleY}" text-anchor="${textAnchor}" font-family="DM Sans, Arial, sans-serif" font-size="2.8" fill="${escapeXml(themeConfig.mutedTextHex)}">${escapeXml(template.subtitleText.slice(0, 58))}</text>
  <rect x="${qrXMm}" y="${qrYMm}" width="${qrSizeMm}" height="${qrSizeMm}" rx="2" fill="#FFFFFF" stroke="${escapeXml(themeConfig.borderHex)}" stroke-width="0.35" />
  <svg x="${qrXMm}" y="${qrYMm}" width="${qrSizeMm}" height="${qrSizeMm}" viewBox="${escapeXml(viewBox)}">
    ${innerSvg}
  </svg>
  <text x="${ctaX}" y="${ctaY}" text-anchor="${textAnchor}" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="3.1" font-weight="600" fill="${escapeXml(themeConfig.accentHex)}">${escapeXml(template.ctaText)}</text>
  <text x="${widthMm - 5}" y="${heightMm - 3.5}" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="2.1" fill="${escapeXml(themeConfig.mutedTextHex)}">${escapeXml(publicCode)}</text>
</svg>`;
}
