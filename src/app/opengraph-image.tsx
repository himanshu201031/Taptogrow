import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { OG_IMAGE_ALT, OG_IMAGE_SIZE, SITE_NAME } from '../lib/seo.ts';

export const size = OG_IMAGE_SIZE;
export const contentType = 'image/png';
export const alt = OG_IMAGE_ALT;

const INK = '#1C1C1C';
const PAPER = '#F9F9F9';
const GREEN = '#005840';
const LIME = '#E7FF25';
const MUTED = '#5E5E5E';

export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public/taptogrow.png'), 'base64');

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
          background: PAPER,
          color: INK,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 96,
                height: 96,
                borderRadius: 24,
                background: '#FFFFFF',
                border: '1px solid rgba(28,28,28,0.14)',
                overflow: 'hidden',
              }}
            >
              <img src={`data:image/png;base64,${logo}`} width={88} height={88} alt="" style={{ objectFit: 'contain' }} />
            </div>
            <div style={{ display: 'flex', fontSize: 46, fontWeight: 700, letterSpacing: -1 }}>{SITE_NAME}</div>
          </div>
          <div
            style={{
              display: 'flex',
              padding: '12px 24px',
              borderRadius: 999,
              background: GREEN,
              color: '#ffffff',
              fontSize: 24,
              fontWeight: 600,
            }}
          >
            QR &amp; NFC review cards
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 86,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: -3,
              maxWidth: 1000,
            }}
          >
            <div style={{ display: 'flex' }}>From your counter</div>
            <div style={{ display: 'flex' }}>
              to <span style={{ color: GREEN, marginLeft: 20 }}>Google reviews.</span>
            </div>
          </div>
          <div style={{ display: 'flex', marginTop: 30, fontSize: 30, color: MUTED, maxWidth: 960 }}>
            One printed box opens your shop page: reviews, WhatsApp, menu and maps. Edit the page anytime — the box never
            changes.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: GREEN, fontWeight: 600 }}>
            <span style={{ display: 'flex', width: 44, height: 10, borderRadius: 999, background: LIME }} />
            <span style={{ display: 'flex' }}>Printed once. Live forever.</span>
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: MUTED }}>For local shops</div>
        </div>
      </div>
    ),
    size
  );
}
