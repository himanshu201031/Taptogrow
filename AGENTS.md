<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Taptogrow project notes

- Product model: a tenant is a shop (`businesses`). A shop has many QR/NFC boxes (`qr_codes`), each with a permanent system-assigned link `/q/<publicCode>` that is never editable (it is printed). Every box of a shop opens the shop page (`SmartHubView`), whose details and shop-wide links (`business_links` with `qr_code_id` null) the owner edits under Dashboard → Shop Page (`/api/business/profile`, `/api/business/links`). A box can also have links of its own (`business_links.qr_code_id` set, edited on the box's page via `/api/qr-codes/:id/links`); a box with any own links shows those instead of the shop's. Always go through `linkScope()` in `smart-hub.ts` when querying links. Each box can also have its own page design (`qr_page_designs`, shape and validation in `src/lib/pageDesign.ts`, edited with `PageStudio` on the box's page via `/api/qr-codes/:id/design`): fonts, colours, cover image, and freely placed stickers/images/text (`PageLayers`). Design is per box only; there is no shop-level design beyond the theme preset. Design values reach inline styles, so anything new must be validated in `pageDesignSchema` (hex colours only, raster data-URL images only). Boxes have no destination URL, category choice, activation code or custom slug; do not reintroduce them. Only admins create boxes and print them (`POST /api/qr-codes`, `/api/admin/batches`, and every print/export route under `/api/qr-codes/:id/` are admin-only; the print studio is on the admin box page). Shop owners only update: their shop page, and each box's design and links. Admins can create unassigned stock boxes and link them to a shop (`/api/admin/qr-codes/:id/business`). Migration `0006_far_apocalypse.sql` drops the old `destination_url`, `category`, `platform` and `hub_mode` columns, the template `compatible_categories` column, and the `activation_credentials`, `destination_change_*`, `category_catalog`, `category_tags` and `custom_urls` tables.

- Stack: Next.js 16 App Router (`src/app`), React 19, Tailwind v4 (`@tailwindcss/postcss`), Drizzle + `@neondatabase/serverless` (WebSocket Pool, needed for transactions), built-in auth (scrypt passwords + Google OAuth, sessions in Postgres, httpOnly `folioqr_session` cookie).
- Commands: `npm run dev` (port 3000), `npm run build`, `npm start`, `npm run lint` (`tsc --noEmit`), `npm test` (vitest), `npm run db:backup`, `npm run db:migrate`, `npm run db:migrate:staging`.
- `dev`/`build` pass `--webpack`: Turbopack failed on this machine because junction creation on the `D:` drive errors (os error 1392). Drop the flag where junctions work.
- Install: the repo lockfile is `bun.lock`. With npm use `npm install --legacy-peer-deps --no-package-lock`.
- Layout:
  - `src/app/**/page.tsx` are thin server components (metadata + render) around client screens in `src/views` (do not rename to `src/pages`; Next would treat it as the Pages Router).
  - `src/app/api/**/route.ts` are the HTTP API. Build handlers with `publicRoute` / `authRoute` / `adminRoute` from `src/server/http.ts`; throw `HttpError` or `DomainError` instead of building error responses.
  - `src/proxy.ts` sets the HTTP status (200/404/410) for `/q/:code` and records a scan for a live box. It never redirects. `/hub/:code` and `/review/:code` were removed.
  - `/dashboard/*` and `/admin/*` are guarded client-side by `RouteGuard` in their layouts; the API enforces auth independently.
- Tests call the route handlers and proxy through `tests/helpers/app-server.ts`; auth is mocked with `tests/helpers/auth-mock.ts`.
- Auth: `src/server/auth.ts` (guards), `src/server/session.ts`, `src/server/google-oauth.ts`, routes under `src/app/api/auth`. Cookie-authenticated writes are checked with `assertSameOrigin`. Admins are rows in the `admins` table (checked on every request); create one with `npm run admin:create -- <email>`. Customers are rows in `users`. There is no admin sign-up. Signed-in accounts manage themselves on `/dashboard/profile`: name and picture (`PATCH /api/me`), sign-in email (`POST /api/me/email`, needs the current password) and password (`POST /api/me/password`, ends all other sessions and issues a new one). Customers sign in with an email or a phone number (`parseLoginIdentifier` in `src/lib/validation/auth.ts`); an admin can create a business owner's login, or reset its password, from Admin → Businesses (`provisionCustomerLogin`).
- SEO: root defaults in `src/app/layout.tsx`; build page metadata with `publicPageMetadata` (indexable: canonical, Open Graph, robots) or `privatePageMetadata` (noindex) from `src/lib/seo.ts`. The canonical origin is `siteUrl()` in `src/lib/app-url.ts`: `APP_URL` if set, else `https://folioqr.premdivyan.dev` in production builds and localhost in dev. Set `SITE_NOINDEX=true` at build and run time on staging. Indexable pages must keep their content in the server HTML: no `useSearchParams` in a statically rendered page (read `searchParams` in `page.tsx` and pass props). Add new indexable routes to `src/app/sitemap.ts`.
- Light/dark mode (dashboard and admin only): components are written with fixed dark colour classes. `src/app/light-theme.css` is GENERATED by `node scripts/generate-light-theme.mjs`, which gives each dark colour class a light value while `<html data-app-theme="light">` is set (`src/lib/appTheme.ts`, toggle in `WorkspaceShell`). Re-run the script after adding colour classes to dashboard screens, and add any new dark surface or accent hex to its palette. Mark regions that must keep their own colours (scan page previews, print cards) with `data-keep-theme`. Public pages are never themed.
- Icons: `src/app/icon.svg` is the source; `node scripts/generate-icons.mjs` regenerates `favicon.ico`, `apple-icon.png` and `public/icons/*`.
- Schema changes: edit `src/db/schema.ts`, run `npm run db:generate`, review the SQL in `drizzle/`, back up with `npm run db:backup`, then apply with `npm run db:migrate` or `npm run db:migrate:staging` (see `docs/database.md`). Never run `drizzle-kit push` against production.
- The dev server needs a Neon `DATABASE_URL` in `.env` for anything that reads data; without it those routes return 500.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
