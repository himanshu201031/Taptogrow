// Regenerates the raster icons from src/app/icon.svg:
//   src/app/favicon.ico (16/32/48), src/app/apple-icon.png (180), public/icons/* (web manifest).
// Usage: node scripts/generate-icons.mjs   (uses sharp, which ships with Next.js)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const source = await readFile('src/app/icon.svg', 'utf8');

// Apple and maskable icons get cropped by the platform, so they are full-bleed with the mark
// scaled into the central safe zone instead of using the rounded tile.
const fullBleed = source
  .replace(/<rect width="64" height="64" rx="14"/, '<rect width="64" height="64"')
  .replace('<g fill="#0B0B0C" fill-rule="evenodd">', '<g fill="#0B0B0C" fill-rule="evenodd" transform="translate(32 32) scale(0.8) translate(-32 -32)">');

// At 16px the full mark blurs, so that size is redrawn on the pixel grid with the same motif.
const tiny = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">
  <rect width="16" height="16" rx="3.5" fill="#68EF3F"/>
  <g fill="#0B0B0C" fill-rule="evenodd">
    <path d="M3 3h4v4H3Zm1 1v2h2V4Z"/>
    <path d="M9 3h4v4H9Zm1 1v2h2V4Z"/>
    <path d="M3 9h4v4H3Zm1 1v2h2v-2Z"/>
    <rect x="9" y="9" width="2" height="2"/>
    <rect x="11" y="11" width="2" height="2"/>
  </g>
</svg>`;

const png = (svg, size) => sharp(Buffer.from(svg), { density: 600 }).resize(size, size).png().toBuffer();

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
  [16, 32, 48].map(async (size) => ({ size, data: await png(size === 16 ? tiny : source, size) }))
);
await writeFile('src/app/favicon.ico', ico(icoImages));
await writeFile('src/app/apple-icon.png', await png(fullBleed, 180));
await writeFile('public/icons/icon-192.png', await png(source, 192));
await writeFile('public/icons/icon-512.png', await png(source, 512));
await writeFile('public/icons/icon-maskable-512.png', await png(fullBleed, 512));
console.log('Icons written.');
