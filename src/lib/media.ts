// Shared rules for uploaded images kept in object storage. Client-safe (no Node imports).
// A stored image is referenced as /media/<folder>/<uuid>.<ext>; the bytes live in object storage.

export const MEDIA_FOLDERS = ['logos', 'banners', 'avatars', 'page-designs', 'stand-designs'] as const;
export type MediaFolder = (typeof MEDIA_FOLDERS)[number];

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const EXTENSION = '\\.(?:png|jpg|webp)';
const FOLDER = `(?:${MEDIA_FOLDERS.join('|')})`;

const STORED_IMAGE_REF_RE = new RegExp(`^/media/${FOLDER}/${UUID}${EXTENSION}$`);
const MEDIA_KEY_RE = new RegExp(`^${FOLDER}/${UUID}${EXTENSION}$`);

export function isStoredImageRef(value: string): boolean {
  return STORED_IMAGE_REF_RE.test(value);
}

export function isMediaKey(value: string): boolean {
  return MEDIA_KEY_RE.test(value);
}

export function mediaContentType(key: string): string {
  if (key.endsWith('.png')) return 'image/png';
  if (key.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}
