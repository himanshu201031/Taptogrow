import { PDFDocument, rgb } from 'pdf-lib';
import { HttpError } from '../errors.ts';
import { getStoredObject, isImageDataUrl } from '../storage.ts';
import { isStoredImageRef } from '../../lib/media.ts';
import { buildPermanentQrUrl, generateQrPngBuffer } from './qr-render.ts';
import type { StandDesign } from './stand-designs.ts';
import type { QrCodeRow } from './qr-codes.ts';

async function loadImageBytes(image: string): Promise<{ bytes: Buffer; format: 'png' | 'jpg' }> {
  if (isImageDataUrl(image)) {
    const match = /^data:image\/(png|jpeg|webp);base64,(.+)$/i.exec(image);
    if (!match) throw new HttpError('Invalid stand image.', 400);
    const mime = match[1].toLowerCase();
    if (mime === 'webp') throw new HttpError('Use a PNG or JPEG image for the stand.', 400);
    return { bytes: Buffer.from(match[2], 'base64'), format: mime === 'jpeg' ? 'jpg' : 'png' };
  }
  if (isStoredImageRef(image)) {
    const key = image.replace(/^\/media\//, '');
    const obj = await getStoredObject(key);
    if (!obj) throw new HttpError('Stand image not found.', 404);
    const format = key.endsWith('.png') ? 'png' : key.endsWith('.jpg') || key.endsWith('.jpeg') ? 'jpg' : null;
    if (!format) throw new HttpError('Use a PNG or JPEG image for the stand.', 400);
    return { bytes: Buffer.from(obj.body), format };
  }
  throw new HttpError('Invalid stand image.', 400);
}

export async function generateCustomStandPdf(params: {
  origin: string;
  qr: QrCodeRow;
  design: StandDesign;
}): Promise<Uint8Array> {
  const { origin, qr, design } = params;
  const permanentUrl = buildPermanentQrUrl(origin, qr.publicCode);
  const qrPng = await generateQrPngBuffer(permanentUrl, 512);

  const { bytes, format } = await loadImageBytes(design.image);
  const pdfDoc = await PDFDocument.create();
  const embeddedImage = format === 'png' ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);

  const aspect = embeddedImage.width / embeddedImage.height;
  const pageWidthMm = design.pageWidthMm;
  const pageHeightMm = Math.max(40, Math.round(pageWidthMm / aspect));
  const ptPerMm = 72 / 25.4;
  const pageWidth = pageWidthMm * ptPerMm;
  const pageHeight = pageHeightMm * ptPerMm;
  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  page.drawImage(embeddedImage, { x: 0, y: 0, width: pageWidth, height: pageHeight });

  const qrSizeMm = (design.qrSize / 100) * pageWidthMm;
  const qrSizePt = qrSizeMm * ptPerMm;
  const centerXPt = (design.qrX / 100) * pageWidth;
  const centerYPtFromTop = (design.qrY / 100) * pageHeight;
  const centerYPt = pageHeight - centerYPtFromTop;
  const x = centerXPt - qrSizePt / 2;
  const y = centerYPt - qrSizePt / 2;
  const pad = qrSizePt * 0.12;

  page.drawRectangle({
    x: x - pad,
    y: y - pad,
    width: qrSizePt + 2 * pad,
    height: qrSizePt + 2 * pad,
    color: rgb(1, 1, 1),
  });

  const embeddedQr = await pdfDoc.embedPng(qrPng);
  page.drawImage(embeddedQr, { x, y, width: qrSizePt, height: qrSizePt });

  return pdfDoc.save();
}