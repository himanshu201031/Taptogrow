import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { PRODUCTION_URL } from '../lib/app-url.ts';
import { OG_IMAGE_ALT, OG_IMAGE_SIZE, SITE_NAME } from '../lib/seo.ts';

export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';
export const alt = OG_IMAGE_ALT;

const ACCENT = '#68EF3F';

export default async function Image() {
  // Same mark as the favicon, read from its SVG source so the two never drift apart.
  const icon = await readFile(join(process.cwd(), 'src/app/icon.svg'), 'base64');

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: '100%',
          height: '100%',
          padding: 72,
          background: '#000000',
          color: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>{SITE_NAME}</div>
            <div style={{ display: 'flex', marginTop: 6, fontSize: 26, color: ACCENT }}>{new URL(PRODUCTION_URL).host}</div>
          </div>
          <img src={`data:image/svg+xml;base64,${icon}`} width={132} height={132} alt="" />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 940 }}>
            Permanent dynamic QR codes built for commercial print.
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 30, color: 'rgba(255,255,255,0.62)' }}>
            Google Reviews, social media and custom links. Update the destination without reprinting.
          </div>
        </div>
      </div>
    ),
    size
  );
}
