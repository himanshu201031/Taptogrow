// Adds the free-text category name used by the "other" business category.
// Run once with: node --env-file=.env scripts/add-category-custom-name.mjs
import { neon } from '@neondatabase/serverless';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const sql = neon(url);
await sql`ALTER TABLE businesses ADD COLUMN IF NOT EXISTS category_custom_name text`;
console.log('businesses.category_custom_name is present.');
