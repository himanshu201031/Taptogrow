import crypto from 'node:crypto';
import type { MediaFolder } from '../lib/media.ts';
import type { PageDesign } from '../lib/pageDesign.ts';
import { HttpError } from './errors.ts';

// S3-compatible object storage (Cloudflare R2, AWS S3, MinIO) over plain HTTP with SigV4 signing,
// so no storage SDK is needed. Bytes live in the bucket; the database keeps only /media/... refs.

const IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/i;

const EXTENSIONS: Record<string, string> = { png: 'png', jpeg: 'jpg', webp: 'webp' };
const CONTENT_TYPES: Record<string, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
};

interface StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
}

function readStorageConfig(): StorageConfig | null {
  const endpoint = process.env.STORAGE_ENDPOINT?.trim().replace(/\/+$/, '');
  const bucket = process.env.STORAGE_BUCKET?.trim();
  const accessKeyId = process.env.STORAGE_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.STORAGE_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null;
  return {
    endpoint,
    bucket,
    accessKeyId,
    secretAccessKey,
    region: process.env.STORAGE_REGION?.trim() || 'auto',
  };
}

export function isStorageConfigured(): boolean {
  return readStorageConfig() !== null;
}

export function isImageDataUrl(value: string): boolean {
  return IMAGE_DATA_URL_RE.test(value);
}

const sha256Hex = (data: string | Buffer) => crypto.createHash('sha256').update(data).digest('hex');
const hmacSha256 = (key: string | Buffer, data: string) => crypto.createHmac('sha256', key).update(data).digest();

// Builds a signed S3 request using path-style URLs: <endpoint>/<bucket>/<key>.
function signRequest(
  config: StorageConfig,
  method: 'GET' | 'PUT',
  key: string,
  body: Buffer,
  contentType?: string
): { url: string; headers: Record<string, string> } {
  const url = new URL(`${config.endpoint}/${config.bucket}/${key}`);
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(body);

  const signedHeaderValues: Record<string, string> = {
    host: url.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  if (contentType) signedHeaderValues['content-type'] = contentType;

  const headerNames = Object.keys(signedHeaderValues).sort();
  const canonicalHeaders = headerNames.map((name) => `${name}:${signedHeaderValues[name]}\n`).join('');
  const signedHeaders = headerNames.join(';');
  const canonicalRequest = [
    method,
    url.pathname,
    url.searchParams.toString(),
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const scope = `${dateStamp}/${config.region}/s3/aws4_request`;
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256Hex(canonicalRequest)].join('\n');
  const signingKey = hmacSha256(
    hmacSha256(hmacSha256(hmacSha256(`AWS4${config.secretAccessKey}`, dateStamp), config.region), 's3'),
    'aws4_request'
  );
  const signature = crypto.createHmac('sha256', signingKey).update(stringToSign).digest('hex');

  const headers: Record<string, string> = {};
  for (const name of headerNames) {
    if (name !== 'host') headers[name] = signedHeaderValues[name];
  }
  headers.authorization =
    `AWS4-HMAC-SHA256 Credential=${config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  return { url: url.toString(), headers };
}

async function putObject(config: StorageConfig, key: string, body: Buffer, contentType: string): Promise<void> {
  const signed = signRequest(config, 'PUT', key, body, contentType);
  let response: Response;
  try {
    response = await fetch(signed.url, {
      method: 'PUT',
      headers: signed.headers,
      body: new Uint8Array(body),
    });
  } catch (error) {
    console.error('Object storage upload failed:', error);
    throw new HttpError('Image storage is unavailable. Please try again.', 502);
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    console.error(`Object storage PUT ${key} failed (${response.status}):`, detail.slice(0, 300));
    throw new HttpError('Could not save the image. Please try again.', 502);
  }
}

export async function getStoredObject(
  key: string
): Promise<{ body: ArrayBuffer; contentType: string } | null> {
  const config = readStorageConfig();
  if (!config) return null;
  const signed = signRequest(config, 'GET', key, Buffer.alloc(0));
  let response: Response;
  try {
    response = await fetch(signed.url, { method: 'GET', headers: signed.headers, cache: 'no-store' });
  } catch (error) {
    console.error('Object storage download failed:', error);
    throw new HttpError('Image storage is unavailable.', 502);
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    console.error(`Object storage GET ${key} failed (${response.status}).`);
    throw new HttpError('Image storage is unavailable.', 502);
  }
  const body = await response.arrayBuffer();
  return { body, contentType: response.headers.get('content-type') ?? 'application/octet-stream' };
}

// Uploads a base64 data URL to object storage and returns its /media/... reference.
// Values that are already URLs (stored refs or pasted logo links) pass through unchanged.
// Without storage configured, development and tests keep the old data-URL behaviour; production
// rejects the upload so images never go back into the database by accident.
export async function persistImage(value: string, folder: MediaFolder): Promise<string> {
  const trimmed = value.trim();
  if (!isImageDataUrl(trimmed)) return trimmed;

  const config = readStorageConfig();
  if (!config) {
    if (process.env.NODE_ENV === 'production') {
      throw new HttpError('Image storage is not configured on this server.', 503);
    }
    return trimmed;
  }

  const match = IMAGE_DATA_URL_RE.exec(trimmed);
  if (!match) return trimmed;
  const mime = match[1].toLowerCase();
  const ext = EXTENSIONS[mime];
  const bytes = Buffer.from(match[2], 'base64');
  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await putObject(config, key, bytes, CONTENT_TYPES[ext]);
  return `/media/${key}`;
}

export async function persistPageDesignImages(design: PageDesign): Promise<PageDesign> {
  const coverImage = design.coverImage ? await persistImage(design.coverImage, 'page-designs') : null;
  const layers = await Promise.all(
    design.layers.map(async (layer) => {
      if (layer.type !== 'image') return layer;
      return { ...layer, src: await persistImage(layer.src, 'page-designs') };
    })
  );
  return { ...design, coverImage, layers };
}
