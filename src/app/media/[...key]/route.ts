import { isMediaKey, mediaContentType } from '@/lib/media.ts';
import { HttpError } from '@/server/errors.ts';
import { publicRoute } from '@/server/http.ts';
import { getStoredObject } from '@/server/storage.ts';

export const dynamic = 'force-dynamic';

// Serves uploaded images from object storage at /media/<folder>/<file>.
// Keys are unguessable UUIDs and the response is safe to cache forever.
export const GET = publicRoute<{ key: string[] }>(async ({ params }) => {
  const key = params.key.join('/');
  if (!isMediaKey(key)) throw new HttpError('Image not found.', 404);

  const object = await getStoredObject(key);
  if (!object) throw new HttpError('Image not found.', 404);

  return new Response(object.body, {
    status: 200,
    headers: {
      'Content-Type': mediaContentType(key),
      'Content-Length': String(object.body.byteLength),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});
