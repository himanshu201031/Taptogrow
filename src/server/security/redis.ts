import net from 'node:net';
import tls from 'node:tls';

// Minimal Redis client over the RESP protocol (redis:// and rediss:// URLs), so shared rate limiting
// needs no extra dependency. Commands are sent as plain text arrays and replies are parsed from the
// socket stream. Any connection error rejects the command; callers fall back to in-memory state.

const CONNECT_TIMEOUT_MS = 3000;
const COMMAND_TIMEOUT_MS = 2000;

class RedisReplyError extends Error {}

interface PendingReply {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
}

interface ParsedValue {
  value: unknown;
  next: number;
}

function parseReply(input: string, offset: number): ParsedValue | null {
  if (offset >= input.length) return null;
  const type = input[offset];
  const lineEnd = input.indexOf('\r\n', offset + 1);
  if (lineEnd === -1) return null;
  const header = input.slice(offset + 1, lineEnd);
  const afterLine = lineEnd + 2;

  if (type === '+') return { value: header, next: afterLine };
  if (type === '-') return { value: new RedisReplyError(header), next: afterLine };
  if (type === ':') {
    const n = Number.parseInt(header, 10);
    return Number.isFinite(n) ? { value: n, next: afterLine } : null;
  }
  if (type === '$') {
    const length = Number.parseInt(header, 10);
    if (!Number.isFinite(length)) return null;
    if (length < 0) return { value: null, next: afterLine };
    const end = afterLine + length;
    if (input.length < end + 2) return null;
    return { value: input.slice(afterLine, end), next: end + 2 };
  }
  if (type === '*') {
    const count = Number.parseInt(header, 10);
    if (!Number.isFinite(count)) return null;
    if (count < 0) return { value: null, next: afterLine };
    const items: unknown[] = [];
    let cursor = afterLine;
    for (let i = 0; i < count; i++) {
      const item = parseReply(input, cursor);
      if (!item) return null;
      items.push(item.value);
      cursor = item.next;
    }
    return { value: items, next: cursor };
  }
  return null;
}

function encodeCommand(args: string[]): string {
  const parts = args.map((arg) => `$${Buffer.byteLength(arg)}\r\n${arg}\r\n`);
  return `*${args.length}\r\n${parts.join('')}`;
}

class RedisConnection {
  private socket: net.Socket | null = null;
  private connecting: Promise<void> | null = null;
  private buffer = '';
  private readonly pending: PendingReply[] = [];

  constructor(private readonly url: URL) {}

  async command(args: string[]): Promise<unknown> {
    await this.ensureConnected();
    const socket = this.socket;
    if (!socket || socket.destroyed) {
      throw new Error('Redis is not connected.');
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const entry: PendingReply = {
        resolve: (value) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(value);
        },
        reject: (error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          reject(error);
        },
      };
      const timer = setTimeout(() => {
        // Drop the connection so a late reply cannot be matched to a newer command.
        this.handleClose(new Error('Redis command timed out.'), socket);
      }, COMMAND_TIMEOUT_MS);
      this.pending.push(entry);
      socket.write(encodeCommand(args), (error) => {
        if (error) this.handleClose(error, socket);
      });
    });
  }

  async eval(script: string, keys: string[], argv: string[]): Promise<unknown> {
    return this.command(['EVAL', script, String(keys.length), ...keys, ...argv]);
  }

  private async ensureConnected(): Promise<void> {
    if (this.socket && !this.socket.destroyed) return;
    if (!this.connecting) {
      this.connecting = this.open().finally(() => {
        this.connecting = null;
      });
    }
    await this.connecting;
  }

  private async open(): Promise<void> {
    const url = this.url;
    const secure = url.protocol === 'rediss:';
    const host = url.hostname;
    const port = Number(url.port) || (secure ? 6380 : 6379);
    const socket = secure ? tls.connect({ host, port, servername: host }) : net.connect({ host, port });

    await new Promise<void>((resolve, reject) => {
      const readyEvent = secure ? 'secureConnect' : 'connect';
      const timer = setTimeout(() => {
        cleanup();
        socket.destroy();
        reject(new Error('Redis connection timed out.'));
      }, CONNECT_TIMEOUT_MS);
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = (error: Error) => {
        cleanup();
        socket.destroy();
        reject(error);
      };
      const cleanup = () => {
        clearTimeout(timer);
        socket.off(readyEvent, onReady);
        socket.off('error', onError);
      };
      socket.once(readyEvent, onReady);
      socket.once('error', onError);
    });

    socket.on('data', (chunk: Buffer) => {
      if (this.socket === socket) this.handleData(chunk);
    });
    socket.on('error', (error) => this.handleClose(error, socket));
    socket.on('close', () => this.handleClose(new Error('Redis connection closed.'), socket));
    this.socket = socket;

    const password = decodeURIComponent(url.password);
    if (password) {
      const username = decodeURIComponent(url.username);
      await this.command(username ? ['AUTH', username, password] : ['AUTH', password]);
    }
    const db = url.pathname.replace(/^\//, '');
    if (db && /^\d+$/.test(db) && db !== '0') {
      await this.command(['SELECT', db]);
    }
  }

  private handleData(chunk: Buffer): void {
    this.buffer += chunk.toString('utf8');
    for (;;) {
      const parsed = parseReply(this.buffer, 0);
      if (!parsed) break;
      this.buffer = this.buffer.slice(parsed.next);
      const waiting = this.pending.shift();
      if (!waiting) continue;
      if (parsed.value instanceof Error) waiting.reject(parsed.value);
      else waiting.resolve(parsed.value);
    }
  }

  // Ignores late events from a socket that was already replaced or reset.
  private handleClose(error: Error, source?: net.Socket): void {
    if (source && this.socket !== source) {
      if (!source.destroyed) source.destroy();
      return;
    }
    if (this.socket && !this.socket.destroyed) this.socket.destroy();
    this.socket = null;
    this.buffer = '';
    for (const waiting of this.pending.splice(0)) waiting.reject(error);
  }

  close(): void {
    this.handleClose(new Error('Redis connection reset.'));
  }
}

let cachedConnection: { url: string; connection: RedisConnection } | null = null;

// Returns the shared Redis connection when REDIS_URL is set to a redis:// or rediss:// URL.
export function getRedis(): RedisConnection | null {
  const raw = process.env.REDIS_URL?.trim();
  if (!raw) return null;
  if (cachedConnection?.url === raw) return cachedConnection.connection;
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'redis:' && parsed.protocol !== 'rediss:') return null;
  if (!parsed.hostname) return null;
  const connection = new RedisConnection(parsed);
  cachedConnection = { url: raw, connection };
  return connection;
}

// Drops the shared connection after a failure so the next attempt opens a clean socket.
export function resetRedisConnection(): void {
  const current = cachedConnection;
  cachedConnection = null;
  current?.connection.close();
}
