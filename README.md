# Taptogrow

NFC/QR tap cards for shops: permanent `/q/<code>` pages, editable shop pages, QR box page designs,
and scan analytics.

See [DEPLOYMENT.md](DEPLOYMENT.md) for production setup (Neon, object storage, Vercel/VPS and the
daily cleanup job), and [docs/database.md](docs/database.md) for migrations, staging copies, backups
and rollbacks.

Common commands:

```bash
npm run dev
npm run lint
npm test
npm run db:backup
npm run db:migrate:staging   # uses .env.staging
```

Sign-up: customers can create an account at `/signup`. Admins are separate and have no sign-up page;
create or reset an admin with `npm run admin:create -- <email>`. Shop owners can also be created from
Admin → Businesses.
