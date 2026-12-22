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

## Rules

- Never run `drizzle-kit push` against production. It diffs the live database against the schema and can
  propose dropping tables or columns that still hold data.
- Additive changes: edit `schema.ts`, run `npm run db:generate`, review the generated SQL, back up, then
  run `npm run db:migrate`.
- The live database still contains a legacy `custom_urls` table that is no longer in `schema.ts`. Leave it
  alone until a planned cleanup migration.
- The schema still declares legacy `activation_credentials`, `destination_change_logs`,
  `destination_change_requests`, `category_catalog`, and `category_tags` tables. They are not read by the
  current product, but dropping them is a separate, backed-up migration.
