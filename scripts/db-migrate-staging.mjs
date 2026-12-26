// Apply Drizzle migrations to the staging database only.
// Reads STAGING_DATABASE_URL or DATABASE_URL from .env.staging.
// Refuses to run when the staging URL equals the DATABASE_URL in .env.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import * as dotenv from 'dotenv';

if (!fs.existsSync('.env.staging')) {
  console.error('Missing .env.staging. Copy .env.staging.example and set STAGING_DATABASE_URL.');
  process.exit(1);
}

const current = fs.existsSync('.env') ? dotenv.config({ path: '.env' }).parsed ?? {} : {};
const staging = dotenv.config({ path: '.env.staging' }).parsed ?? {};
const target = process.env.STAGING_DATABASE_URL || staging.STAGING_DATABASE_URL || staging.DATABASE_URL;
const live = process.env.DATABASE_URL || current.DATABASE_URL;

if (!target || target.includes('USER:PASSWORD')) {
  console.error('Set STAGING_DATABASE_URL in .env.staging first.');
  process.exit(1);
}
if (live && target === live) {
  console.error('Refusing to migrate: the staging URL is the same as the .env database URL.');
  process.exit(1);
}

let label = target;
try {
  const parsed = new URL(target);
  label = `${parsed.hostname}${parsed.pathname}`;
} catch {
  // Keep the raw value out of the output when it is not a URL.
  label = 'the staging URL';
}
console.log(`Applying migrations to staging: ${label}`);

const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const result = spawnSync(
  command,
  ['drizzle-kit', 'migrate', '--config', 'src/db/drizzle.config.ts'],
  {
    stdio: 'inherit',
    env: { ...process.env, DATABASE_URL: target },
    shell: process.platform === 'win32',
  }
);

process.exit(result.status ?? 1);
