# Database migrations

The schema lives in `src/db/schema.ts`. Versioned SQL is generated into `drizzle/`, and Drizzle records
applied migrations in `drizzle.__drizzle_migrations`.

## Fresh database

```bash
npm run db:migrate
```

This applies every file in `drizzle/` in journal order and creates the tracking table.

## Existing database (created before migrations)

Production and staging already contain the tables, so applying `0000_chief_pride.sql` would fail with
"relation already exists". Baseline the database once:

1. Back up the database.
2. Create the tracking objects in a SQL console:

```sql
CREATE SCHEMA IF NOT EXISTS drizzle;
CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);
```

3. Compute the migration hash (it is the SHA-256 of the SQL file):

```bash
node -e "const fs=require('fs'),c=require('crypto');const s=fs.readFileSync('drizzle/0000_chief_pride.sql','utf8');console.log(c.createHash('sha256').update(s).digest('hex'))"
```

4. Insert the row. `created_at` is the `when` value for the same tag in `drizzle/meta/_journal.json`
   (currently `1797170340419`):

```sql
INSERT INTO drizzle.__drizzle_migrations (hash, created_at)
VALUES ('<hash from step 3>', 1797170340419);
```

5. Run `npm run db:migrate`; it should report that there is nothing new to apply.

## Staging workflow

1. Copy `.env.staging.example` to `.env.staging` (the file is gitignored).
2. Set `STAGING_DATABASE_URL` to a Neon branch or a separate staging database. Use a Neon branch
   created from the production database if you need a copy of real data.
3. Apply the pending migrations to staging only:

```bash
npm run db:migrate:staging
```

The script refuses to run when the staging URL equals `DATABASE_URL` in `.env`. Set
`SITE_NOINDEX=true` on the staging app so search engines ignore it.

For a local copy without Neon, start Postgres 16 with Docker, restore a backup, and set
`STAGING_DATABASE_URL` to that container:

```bash
docker run --name taptogrow-staging -e POSTGRES_PASSWORD=staging -e POSTGRES_DB=taptogrow \
  -p 55432:5432 -d postgres:16-alpine
docker exec -i taptogrow-staging psql -U postgres -d taptogrow < backups/<backup>.sql
# .env.staging
STAGING_DATABASE_URL="postgresql://postgres:staging@localhost:55432/taptogrow"
```

## Backup before a data migration

```bash
npm run db:backup
npm run db:backup -- --env .env.staging
# back up and then migrate in one step:
npm run db:migrate:safe
```

The backup is a plain SQL dump in `backups/<timestamp>.sql`. The script uses `pg_dump` when it is
installed, and falls back to `docker run postgres:16-alpine pg_dump`. Restore it with `psql`:

```bash
psql "$DATABASE_URL" < backups/<timestamp>.sql
```

## Rollback files

`drizzle/rollback/` holds notes or SQL for reversing a migration:

- `0005_delete_old_review_card_templates.down.sql` restores the two old review-card template
  definitions with new IDs. It needs the `qr_templates.compatible_categories` column, so run it only
  while 0006 has not been applied. Boxes that pointed at the deleted rows now have `template_id = NULL`.
  Restore their old IDs from the backup if you need the original links.
- `0006_drop_legacy_categories.down.sql` lists the dropped tables and columns. It is a note, not an
  executable SQL rollback. Restore the backup to undo 0006.

If both migrations are applied, restore the pre-migration backup instead of running the 0005 down
SQL.

## Rollout plan: migrations 0005 and 0006

Read this plan before the release window. Do not run `drizzle-kit push`.

### What the migrations do

- `0005_delete_old_review_card_templates.sql` deletes the two old review-card template rows. Boxes
  that pointed to them get `template_id = NULL` from the foreign key. Their `/q/<publicCode>` link
  stays the same. They print with the default template until an admin picks a template.
- `0006_far_apocalypse.sql` drops legacy columns from `qr_batches`, `qr_codes` and `qr_templates`,
  and drops the legacy tables plus `custom_urls`.

The old and new app builds need different schemas for writes. Plan a short write freeze (maintenance
page or stopped app), and deploy the database change and the new app build together.

### 1. Prepare before the window

1. Confirm the release build matches the new schema: `npm run lint`, `npm test`, `npm run build`.
2. Check that a backup tool works. Install `pg_dump` or start Docker Desktop, because the backup
   script falls back to the `postgres:16-alpine` image. Run one test backup before the window.
3. Create a staging copy from production. Use a Neon branch, or restore a production backup into a
   separate staging database.
4. Copy `.env.staging.example` to `.env.staging` and set `STAGING_DATABASE_URL` to the staging copy.
   Check that it is not the production `DATABASE_URL`.
5. Set `SITE_NOINDEX=true` on the staging app.
6. Keep backup files in a safe place outside git. They contain account data and password hashes.

### 2. Verify on staging

1. Back up staging: `npm run db:backup -- --env .env.staging`.
2. Apply the migrations to staging only: `npm run db:migrate:staging`. The script refuses to run if
   the staging URL equals the production URL.
3. Check the migrated staging database:
   - `drizzle.__drizzle_migrations` contains 0005 and 0006.
   - `qr_codes`, `qr_batches` and `qr_templates` no longer have the dropped columns.
   - `activation_credentials`, `category_catalog`, `category_tags`, `destination_change_logs`,
     `destination_change_requests` and `custom_urls` no longer exist.
   - The two old review-card templates are gone.
   - Boxes with `template_id IS NULL` are only boxes that pointed to the removed templates.
4. Start the new app build against staging and test:
   - Admin sign-in and these pages: Overview, Businesses, QR Stands, Batches, Templates.
   - An existing public `/q/<publicCode>` page loads.
   - Create a template, edit it, unpublish it and publish it again.
   - Create a box and a batch. Save template selection, page design, box links and stand image.
   - Print and export: preview SVG, single PDF, A4 PDF, QR PNG, QR SVG, custom stand PDF, batch ZIP
     and inventory CSV.
   - Check server logs for 500 errors.
5. Test rollback on a separate staging copy. Restore the staging backup with `psql`, start the old
   app build, and check sign-in, admin pages and print. Do not skip this check.

### 3. Deployment window

1. Announce the short write freeze. Stop writes or show a maintenance page.
2. Take the final production backup: `npm run db:backup`. Confirm the file exists and is not empty.
3. Apply the migrations: `npm run db:migrate`. This applies 0005 and then 0006 in order. Stop if the
   command returns an error.
4. Deploy the new app build at once. On Vercel, promote the prepared deployment. On a VPS, build
   before the window, then restart the service after the migration.
5. Run smoke tests on production:
   - `/api/health` and `/` return 200.
   - Admin can sign in and open Overview, QR Stands, Batches and Templates.
   - The two old review-card templates are gone.
   - One existing box opens `/q/<publicCode>` and its print preview and PDF work.
   - A box with `template_id = NULL` prints with the default template.
   - Server logs show no 500 errors.
6. Open traffic again.
7. Watch errors, sign-ins, template/box creation and print downloads for at least 30 minutes.

### 4. Rollback

Use rollback if the migration fails, the app returns 500 errors, or create, save or print flows fail.

**If only 0005 applied and 0006 did not:**

- Fix the cause and run `npm run db:migrate` again, or
- Restore the production backup. You may run `0005_delete_old_review_card_templates.down.sql` only
  while the `qr_templates.compatible_categories` column still exists. It recreates the two templates
  with new IDs. Old box links stay `NULL`, so restore the backup if you need the original IDs.

**If both 0005 and 0006 applied:**

1. Stop writes or show the maintenance page again.
2. Back up the current database before restore: `npm run db:backup`. Keep this file for later
   analysis. Writes made after the migration will be lost when you restore.
3. Restore the pre-migration backup:
   `psql "$DATABASE_URL" < backups/<backup-before-0005>.sql`. Without `psql`, run the restore in the
   Docker `postgres:16-alpine` container.
4. Deploy the previous app build.
5. Check sign-in, admin pages, an existing box page and print exports.
6. Open traffic again and watch the logs.

Do not run the 0005 down SQL after 0006, because the `compatible_categories` column no longer exists.

## Rules

- Never run `drizzle-kit push` against production. It diffs the live database against the schema and can
  propose dropping tables or columns that still hold data.
- Edit `schema.ts`, run `npm run db:generate`, review the SQL, back up, then run `npm run db:migrate`
  (production) or `npm run db:migrate:staging`.
- Migration `0006_far_apocalypse.sql` removes the old columns and tables. `custom_urls` was not in
  `schema.ts`, so its `DROP TABLE IF EXISTS` line was added by hand to that migration.
