import crypto from 'node:crypto';
import { cleanupOldAnalytics } from '@/server/services/analytics-cleanup.ts';
import { HttpError } from '@/server/errors.ts';
import { json, publicRoute } from '@/server/http.ts';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const provided = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return provided.length === expected.length && crypto.timingSafeEqual(provided, expected);
}

// Vercel Cron (and any scheduler that sends "Authorization: Bearer <CRON_SECRET>") calls this daily.
export const GET = publicRoute(async ({ request }) => {
  if (!process.env.CRON_SECRET?.trim()) {
    throw new HttpError('Cleanup job is not configured.', 503);
  }
  if (!isAuthorized(request)) {
    throw new HttpError('Unauthorized.', 401);
  }
  const result = await cleanupOldAnalytics();
  console.log('analytics.cleanup', JSON.stringify(result));
  return json(result, 200, { 'Cache-Control': 'no-store' });
});
