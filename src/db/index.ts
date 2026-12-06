import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

// Uses the Neon WebSocket Pool rather than the `neon()` HTTP client: the services rely on
// interactive `db.transaction()` calls, which the HTTP client cannot run.
export const createPool = (): Pool => {
  if (!global._postgresPool) {
    global._postgresPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      // Opening a connection costs about half a second; the default 10 s idle timeout made every page
      // visited after a short pause pay that again.
      idleTimeoutMillis: 60_000,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err: Error) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();

export const db = drizzle(pool, { schema });
export type DbClient = typeof db;
