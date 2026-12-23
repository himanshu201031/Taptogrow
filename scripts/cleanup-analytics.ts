// Deletes raw scan events and link clicks older than ANALYTICS_RETENTION_DAYS (default 90).
// Usage: npm run cleanup:analytics
// Schedule it daily from system cron on a VPS, or let Vercel Cron call /api/cron/cleanup.
import 'dotenv/config';
import { cleanupOldAnalytics } from '../src/server/services/analytics-cleanup.ts';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Add it to .env first.');
  process.exit(1);
}

try {
  const result = await cleanupOldAnalytics();
  console.log(
    `Cleanup done (retention ${result.retentionDays} days, older than ${result.cutoff}): ` +
      `${result.scansDeleted} scan events and ${result.clicksDeleted} link clicks deleted.`
  );
  process.exit(0);
} catch (error) {
  console.error('Cleanup failed:', error);
  process.exit(1);
}
