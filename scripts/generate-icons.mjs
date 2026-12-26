// Regenerates src/app/favicon.ico (16/32/48), src/app/icon.svg, src/app/apple-icon.png (180) and
// public/icons/* from the Taptogrow logo mark (public/logo-mark.png).
// Usage: node scripts/generate-icons.mjs   (uses sharp, which ships with Next.js)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const mark = await readFile('public/logo-mark.png');
const TILE = '#FFFFFF';

async function tile(size, radius, markScale) {
  const target = Math.round(size * markScale);
  const scaled = await sharp(mark).resize({ width: target, height: target, fit: 'inside' }).png().toBuffer();
  return sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect x="${Math.max(1, size * 0.02)}" y="${Math.max(1, size * 0.02)}" width="${size - Math.max(2, size * 0.04)}" height="${size - Math.max(2, size * 0.04)}" rx="${Math.max(0, radius - size * 0.02)}" fill="${TILE}" stroke="#1C1C1C" stroke-opacity="0.14" stroke-width="${Math.max(1, size * 0.04)}"/></svg>`
    )
  )
    .composite([{ input: scaled, gravity: 'center' }])
    .png()
    .toBuffer();
}

async function png(size, kind) {
  if (kind === 'fullBleed') return tile(size, 0, 0.72);
  if (size <= 16) return tile(size, 3.5, 0.8);
  return tile(size, size * 0.22, 0.78);
}

// An .ico file is a small directory of images; modern browsers accept PNG entries.
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size, 0);
    entry.writeUInt8(size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

await mkdir('public/icons', { recursive: true });
const icoImages = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(size) }))
);
await writeFile('src/app/favicon.ico', ico(icoImages));
await writeFile('src/app/apple-icon.png', await png(180, 'fullBleed'));
const svgPng = await png(192);
await writeFile(
  'src/app/icon.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><image href="data:image/png;base64,${svgPng.toString('base64')}" width="192" height="192"/></svg>\n`
);
await writeFile('public/icons/icon-192.png', await png(192));
await writeFile('public/icons/icon-512.png', await png(512));
await writeFile('public/icons/icon-maskable-512.png', await png(512, 'fullBleed'));
console.log('Icons written.');
