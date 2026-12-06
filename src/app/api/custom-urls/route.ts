import { createCustomUrlSchema } from '@/lib/validation/qr.ts';
import { authRoute, json, parseBody } from '@/server/http.ts';
import { createCustomUrl, listCustomUrls } from '@/server/services/custom-urls.ts';

export const GET = authRoute(async ({ profile }) => {
  return json({ customUrls: await listCustomUrls(profile) });
});

export const POST = authRoute(async ({ request, profile }) => {
  const data = await parseBody(request, createCustomUrlSchema, 'Invalid custom URL input.');
  return json({ customUrl: await createCustomUrl(profile, data) }, 201);
});
