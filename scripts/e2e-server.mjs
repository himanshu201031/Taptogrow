// Starts the browser-test stack: seeded in-memory PGlite, a WebSocket proxy for the Neon driver,
// and Next.js in production mode. Run `bun run build` first.
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { WebSocketServer } from 'ws';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PG_PORT = 55432;
const WS_PORT = 55433;
const APP_PORT = 3100;
const scrypt = promisify(crypto.scrypt);

if (!fs.existsSync(path.join(root, '.next', 'BUILD_ID'))) {
  console.error('No production build found. Run `bun run build` before the browser tests.');
  process.exit(1);
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scrypt(password.normalize('NFKC'), salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

const db = new PGlite();
await migrate(drizzle(db), { migrationsFolder: path.join(root, 'drizzle') });

const passwordHash = await hashPassword('E2E-Password-123!');
const adminUid = 'e2e-admin';
const ownerUid = 'e2e-owner';

await db.query(
  `INSERT INTO admins (uid, email, display_name, password_hash) VALUES ($1, $2, $3, $4)`,
  [adminUid, 'e2e-admin@example.com', 'E2E Admin', passwordHash]
);
await db.query(
  `INSERT INTO users (uid, email, display_name, password_hash) VALUES ($1, $2, $3, $4)`,
  [ownerUid, 'e2e-customer@example.com', 'E2E Owner', passwordHash]
);
const business = await db.query(
  `INSERT INTO businesses (owner_uid, name, category_slug, description, is_published, is_active)
   VALUES ($1, $2, $3, $4, true, true) RETURNING id`,
  [ownerUid, 'E2E Cafe', 'cafe', 'Coffee, snacks and good company.']
);
const businessId = business.rows[0].id;
await db.query(
  `INSERT INTO business_links (business_id, link_type, label, destination_url, display_order, is_enabled)
   VALUES ($1, 'website', 'Menu', 'https://example.com/menu', 0, true)`,
  [businessId]
);
const themeConfig = {
  backgroundHex: '#FFFFFF',
  accentHex: '#1D4ED8',
  textHex: '#0F172A',
  mutedTextHex: '#475569',
  borderHex: '#CBD5E1',
  layoutVariant: 'counter',
};
await db.query(
  `INSERT INTO qr_templates
    (slug, name, description, width_mm, height_mm, qr_x_mm, qr_y_mm, qr_size_mm,
     title_text, subtitle_text, cta_text, theme_config, is_published, has_bleed_marks, created_by_uid)
   VALUES ($1, $2, $3, 85, 110, 18, 28, 49, $4, $5, $6, $7::jsonb, true, true, $8)`,
  [
    'e2e-counter-stand',
    'E2E Counter Stand',
    'Seeded template for browser tests',
    'Scan here',
    'Point your camera at the code',
    'Scan to open',
    JSON.stringify(themeConfig),
    adminUid,
  ]
);
await db.query(
  `INSERT INTO qr_codes
    (public_code, owner_uid, business_id, created_by_uid, status, destination_label, business_name)
   VALUES ('E2ECAFE01', $1, $2, $3, 'active', 'Seeded Counter', 'E2E Cafe')`,
  [ownerUid, businessId, adminUid]
);

const socketServer = new PGLiteSocketServer({
  db,
  host: '127.0.0.1',
  port: PG_PORT,
  maxConnections: 20,
});
await socketServer.start();

// Minimal WebSocket-to-TCP bridge. The Neon serverless driver opens ws://...?address=host:port
// and forwards raw Postgres protocol bytes, so PGlite can stand in for Neon without app code.
const sockets = new Set();
const wss = new WebSocketServer({ host: '127.0.0.1', port: WS_PORT });
wss.on('connection', (ws, request) => {
  const url = new URL(request.url ?? '/', `http://127.0.0.1:${WS_PORT}`);
  const address = url.searchParams.get('address') ?? '';
  const separator = address.lastIndexOf(':');
  const host = address.slice(0, separator).replace(/^\[|\]$/g, '');
  const port = Number(address.slice(separator + 1));
  if (separator < 0 || host !== '127.0.0.1' || port !== PG_PORT) {
    ws.close(1008, 'Address not allowed');
    return;
  }

  const tcp = net.connect({ host, port });
  sockets.add(tcp);
  const close = () => {
    sockets.delete(tcp);
    tcp.destroy();
    if (ws.readyState === ws.OPEN) ws.close();
  };
  tcp.on('connect', () => {
    ws.on('message', (data) => {
      const chunk = Buffer.isBuffer(data)
        ? data
        : Array.isArray(data)
          ? Buffer.concat(data)
          : Buffer.from(data);
      tcp.write(chunk);
    });
  });
  tcp.on('data', (chunk) => {
    if (ws.readyState === ws.OPEN) ws.send(chunk, { binary: true });
  });
  tcp.on('error', close);
  tcp.on('close', close);
  ws.on('close', close);
  ws.on('error', close);
});

const nextBin = path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next');
const next = spawn(process.execPath, [nextBin, 'start', '-H', '127.0.0.1', '-p', String(APP_PORT)], {
  cwd: root,
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    DATABASE_URL: `postgresql://postgres:postgres@127.0.0.1:${PG_PORT}/postgres?sslmode=disable`,
    E2E_NEON_WS_PROXY: `127.0.0.1:${WS_PORT}/v1`,
  },
});

let shuttingDown = false;
async function shutdown(code) {
  if (shuttingDown) return;
  shuttingDown = true;
  next.kill();
  for (const socket of sockets) socket.destroy();
  wss.close();
  await socketServer.stop().catch(() => undefined);
  await db.close().catch(() => undefined);
  process.exit(code);
}

next.on('exit', (code, signal) => {
  if (!shuttingDown) {
    console.error(`Next server stopped (${signal ?? code}).`);
    void shutdown(code && code !== 0 ? code : 1);
  }
});
process.on('SIGINT', () => void shutdown(0));
process.on('SIGTERM', () => void shutdown(0));
