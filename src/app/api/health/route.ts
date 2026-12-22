import { sql } from 'drizzle-orm';
import { db } from '@/db/index.ts';
import { json, publicRoute } from '@/server/http.ts';
import { logError } from '@/server/observability.ts';

export const dynamic = 'force-dynamic';

// Public liveness/readiness probe for uptime monitors. It intentionally exposes no host details.
export const GET = publicRoute(async () => {
  try {
    await db.execute(sql`select 1`);
    return json({ status: 'ok', database: 'ok' }, 200, { 'Cache-Control': 'no-store' });
  } catch (error) {
    logError('health.database.failed', error);
    return json({ status: 'degraded', database: 'unavailable' }, 503, {
      'Cache-Control': 'no-store',
    });
  }
});
