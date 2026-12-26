# Deploying Taptogrow

Taptogrow needs four things in production: a Neon Postgres database, an S3-compatible object
storage bucket for uploaded images, the app server itself, and a daily cleanup job.

## Required environment variables

Set these in your host's environment settings (Vercel → Project → Settings → Environment Variables,
or `.env` on a VPS). `.env.example` lists every variable with notes.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon Postgres, pooled host (`...-pooler...`). |
| `APP_URL` | Yes | Public origin, e.g. `https://taptogrow.com`. Used for links and Google OAuth callbacks. |
| `STORAGE_ENDPOINT` | Yes | S3-compatible endpoint. For Cloudflare R2: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`. |
| `STORAGE_REGION` | No | Defaults to `auto` (correct for R2 and most S3-compatible providers). |
| `STORAGE_BUCKET` | Yes | Bucket that holds logos, avatars and page images. |
| `STORAGE_ACCESS_KEY_ID` | Yes | Access key with read/write permission on the bucket. |
| `STORAGE_SECRET_ACCESS_KEY` | Yes | Secret key for that access key. |
| `CRON_SECRET` | Yes | Long random string. Protects `GET /api/cron/cleanup`. |
| `ANALYTICS_RETENTION_DAYS` | No | Default `90`, minimum `30`. Raw scan events and link clicks older than this are deleted. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | No | Needed only for "Continue with Google". Redirect URI: `<APP_URL>/api/auth/google/callback`. |
| `SUPPORT_EMAIL` / `GRIEVANCE_OFFICER` | Recommended | Published on the Terms & Privacy page. Set at build time. |
| `REDIS_URL` | Recommended | Shared rate limiting when more than one server instance runs. Use a `rediss://` URL. |
| `TRUSTED_PROXY_IP_HEADER` / `TRUSTED_PROXY_HOPS` | Host-dependent | On Vercel set `TRUSTED_PROXY_IP_HEADER=x-vercel-forwarded-for`. Behind Nginx set `x-real-ip`. |
| `SITE_NOINDEX` | Staging only | Set `true` on preview/staging deployments. Never in production. |

Images are stored in object storage and served from `/media/...` by the app, so the bucket can stay
private. The app signs its own requests to the bucket (S3 Signature V4); no extra storage service or
SDK is needed.

### Object storage setup (Cloudflare R2 example)

1. Create a bucket, for example `taptogrow-media`.
2. Create an R2 API token with Object Read and Write permission for that bucket.
3. Copy the endpoint (`https://<ACCOUNT_ID>.r2.cloudflarestorage.com`), bucket name, access key ID
   and secret into the environment variables above. The bucket does not need public access.

## Staging and migration checks

Before a migration touches production, run it on a staging copy:

1. Copy `.env.staging.example` to `.env.staging` and set `STAGING_DATABASE_URL` to a Neon branch or a
   separate staging database.
2. Back up both databases: `npm run db:backup` and `npm run db:backup -- --env .env.staging`.
3. Apply migrations to staging only: `npm run db:migrate:staging`.
4. Check the staging app with `SITE_NOINDEX=true`.
5. Apply to production with `npm run db:migrate`.

See `docs/database.md` for backup restore and rollback files.

## Option A: Vercel (recommended for Next.js)

1. Import the GitHub repository in Vercel.
2. Add the environment variables from the table. Set `APP_URL` to the production domain.
3. Deploy. `vercel.json` sets the build command (`npm run build`, which uses webpack) and adds the
   daily cron job that calls `/api/cron/cleanup` at 03:00 UTC. Vercel sends `CRON_SECRET`
   automatically as `Authorization: Bearer <CRON_SECRET>`.
4. Apply database migrations once if you have not already: `npm run db:migrate` (run locally with
   the production `DATABASE_URL`).
5. Move existing inline images out of the database once:
   `npm run db:migrate-images` (run locally with production `DATABASE_URL` and the storage
   variables set). It is safe to run again if it stops partway.
6. Create an admin if needed: `npm run admin:create -- you@example.com`.

Cron runs once a day on the Hobby plan and as scheduled on Pro. If your plan limits cron usage, run
the cleanup from any external scheduler with:

```
curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://<APP_URL>/api/cron/cleanup
```

## Option B: Always-on VPS

1. Install Node.js 22+ and run `npm install --legacy-peer-deps --no-package-lock` (or `bun install`).
2. Create `.env` from `.env.example` and fill in the variables.
3. Build and start:
   ```
   npm run build
   npm start
   ```
   Keep `npm start` alive with systemd or pm2, and put Nginx (or Caddy) in front for HTTPS.
4. Add a daily system cron job for the cleanup:
   ```
   0 3 * * * cd /path/to/taptogrow && npm run cleanup:analytics >> /var/log/taptogrow-cleanup.log 2>&1
   ```
5. Run `npm run db:migrate-images` once to move existing inline images to object storage.
6. Use a process manager or firewall to keep only the app port reachable, and set
   `TRUSTED_PROXY_IP_HEADER=x-real-ip` when Nginx sits in front.

## Cleanup job

`GET /api/cron/cleanup` and `npm run cleanup:analytics` call the same code
(`src/server/services/analytics-cleanup.ts`). They delete rows from `qr_scan_events` and
`business_link_clicks` older than `ANALYTICS_RETENTION_DAYS` in batches of 5000. Lifetime totals
stay in `qr_codes.scan_count` and `business_links.click_count`, and the dashboards only query the
last 90 days, so nothing visible changes. Run it daily.
