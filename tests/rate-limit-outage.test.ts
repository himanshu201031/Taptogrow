import http from 'node:http';
import net from 'node:net';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { SlidingWindowRateLimiter } from '../src/server/security/rate-limit.ts';

vi.mock('../src/server/services/users.ts', async () => {
  return {
    verifyPasswordLogin: async () => null,
    createPasswordUser: async () => {
      throw new Error('not used');
    },
    upsertGoogleUser: async () => {
      throw new Error('not used');
    },
    updateUserProfile: async () => {
      throw new Error('not used');
    },
    updateAdminDisplayName: async () => {
      throw new Error('not used');
    },
    listAllUsers: async () => [],
  };
});

vi.mock('../src/server/session.ts', () => ({
  createSession: async () => 'token',
  sessionResponse: () => new Response('ok'),
  deleteSession: async () => undefined,
  getSessionProfile: async () => null,
  setSessionCookie: (response: Response) => response,
  cookieBaseOptions: {},
}));

// The proxy only needs a decision; no database is touched in this test file.
vi.mock('../src/server/public-resolver.ts', () => ({
  resolvePublicQr: async (code: string) => ({
    publicCode: code.toUpperCase(),
    statusCode: 404 as const,
    live: false,
  }),
  recordScanForPublicCode: async () => undefined,
}));

import { startAppServer } from './helpers/app-server.ts';

async function startFakeRedis(mode: 'close' | 'error' | 'hang'): Promise<{ url: string; close: () => Promise<void> }> {
  const sockets = new Set<net.Socket>();
  const server = net.createServer((socket) => {
    sockets.add(socket);
    socket.on('close', () => sockets.delete(socket));
    socket.on('data', () => {
      if (mode === 'close') socket.destroy();
      else if (mode === 'error') socket.write('-ERR simulated outage\r\n');
      // hang: keep the socket open and never reply
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address() as net.AddressInfo;
  return {
    url: `redis://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve) => {
        for (const s of sockets) s.destroy();
        server.close(() => resolve());
      }),
  };
}

describe('rate limiter during a Redis outage', () => {
  const originalRedisUrl = process.env.REDIS_URL;

  afterEach(() => {
    if (originalRedisUrl === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = originalRedisUrl;
  });

  it('falls back to memory when Redis refuses the connection and still blocks', async () => {
    process.env.REDIS_URL = 'redis://127.0.0.1:1';
    const limiter = new SlidingWindowRateLimiter(2, 60_000, 'outage_refused');
    expect((await limiter.consume('key')).allowed).toBe(true);
    expect((await limiter.consume('key')).allowed).toBe(true);
    const blocked = await limiter.consume('key');
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('falls back when Redis returns an error reply', async () => {
    const fake = await startFakeRedis('error');
    process.env.REDIS_URL = fake.url;
    try {
      const limiter = new SlidingWindowRateLimiter(1, 60_000, 'outage_error');
      expect((await limiter.consume('key')).allowed).toBe(true);
      expect((await limiter.consume('key')).allowed).toBe(false);
    } finally {
      await fake.close();
    }
  });

  it('falls back when Redis closes the socket', async () => {
    const fake = await startFakeRedis('close');
    process.env.REDIS_URL = fake.url;
    try {
      const limiter = new SlidingWindowRateLimiter(1, 60_000, 'outage_close');
      expect((await limiter.consume('key')).allowed).toBe(true);
      expect((await limiter.consume('key')).allowed).toBe(false);
    } finally {
      await fake.close();
    }
  });

  it('falls back after a command timeout and skips Redis during the cooldown', async () => {
    const fake = await startFakeRedis('hang');
    process.env.REDIS_URL = fake.url;
    try {
      const limiter = new SlidingWindowRateLimiter(1, 60_000, 'outage_hang');
      const started = Date.now();
      expect((await limiter.consume('key')).allowed).toBe(true);
      expect(Date.now() - started).toBeGreaterThanOrEqual(1_500);

      const secondStart = Date.now();
      const blocked = await limiter.consume('key');
      expect(blocked.allowed).toBe(false);
      expect(Date.now() - secondStart).toBeLessThan(500);
    } finally {
      await fake.close();
    }
  }, 15_000);
});

describe('auth and /q limits under Redis outage over HTTP', () => {
  let server: http.Server;
  let baseUrl: string;
  const originalRedisUrl = process.env.REDIS_URL;

  beforeAll(async () => {
    process.env.REDIS_URL = 'redis://127.0.0.1:1';
    ({ server, baseUrl } = await startAppServer());
  });

  afterAll(async () => {
    if (originalRedisUrl === undefined) delete process.env.REDIS_URL;
    else process.env.REDIS_URL = originalRedisUrl;
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('returns 429 (not 500) for blocked login attempts', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: baseUrl,
          'x-forwarded-for': '203.0.113.10',
        },
        body: JSON.stringify({ identifier: 'outage-login@example.com', password: 'wrong-password' }),
      });
      statuses.push(res.status);
      if (i === 10) expect(res.headers.get('retry-after')).toBeTruthy();
    }
    expect(statuses.slice(0, 10)).toEqual(Array(10).fill(401));
    expect(statuses[10]).toBe(429);
  });

  it('returns 429 (not 500) for blocked /q scans', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 61; i++) {
      const res = await fetch(`${baseUrl}/q/NOPE123`, {
        headers: { 'x-forwarded-for': '203.0.113.20' },
      });
      statuses.push(res.status);
    }
    expect(statuses.slice(0, 60)).toEqual(Array(60).fill(404));
    expect(statuses[60]).toBe(429);
  });
});
