// Back up the database named by DATABASE_URL.
// Usage:
//   npm run db:backup
//   npm run db:backup -- --env .env.staging
// The backup is written to backups/<timestamp>.sql.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as dotenv from 'dotenv';

const args = process.argv.slice(2);
const envFlag = args.indexOf('--env');
const envFile = envFlag >= 0 ? args[envFlag + 1] : '.env';
if (!envFile || !fs.existsSync(envFile)) {
  console.error(`Env file not found: ${envFile}`);
  process.exit(1);
}
dotenv.config({ path: envFile, override: true });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error(`DATABASE_URL is not set in ${envFile}`);
  process.exit(1);
}

const outDir = path.resolve('backups');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const outFile = path.join(outDir, `${stamp}.sql`);

const dumpArgs = ['--no-owner', '--no-privileges', '--format=plain', databaseUrl];

let result = spawnSync('pg_dump', ['--version'], { encoding: 'utf8' });
if (result.error?.code === 'ENOENT') {
  result = spawnSync(
    'docker',
    ['run', '--rm', '-e', 'DATABASE_URL', 'postgres:16-alpine', 'pg_dump', '--no-owner', '--no-privileges', '--format=plain', databaseUrl],
    { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 }
  );
} else {
  result = spawnSync('pg_dump', dumpArgs, { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 });
}

if (result.error || result.status !== 0) {
  console.error('Backup failed.');
  if (result.error) console.error(result.error.message);
  if (result.stderr) console.error(Buffer.from(result.stderr).toString('utf8'));
  console.error('Install pg_dump or start Docker Desktop. The postgres:16-alpine image is used as a fallback.');
  process.exit(1);
}

fs.writeFileSync(outFile, result.stdout);
console.log(`Backup written to ${outFile}`);
