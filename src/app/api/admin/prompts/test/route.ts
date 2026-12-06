import { testPromptTemplateSchema } from '@/lib/validation/qr.ts';
import { adminRoute, ndjsonResponse, parseBody } from '@/server/http.ts';
import { startPromptTemplateTestAdmin } from '@/server/services/review-ai.ts';

// Streams the draft as it is written: { type: 'partial' } events, then { type: 'done' } or { type: 'error' }.
export const POST = adminRoute(async ({ request, profile }) => {
  const data = await parseBody(request, testPromptTemplateSchema, 'Invalid test prompt input.');
  const { templateKey, version, events } = await startPromptTemplateTestAdmin(profile, data);
  return ndjsonResponse(
    (async function* () {
      for await (const event of events) {
        yield event.type === 'done' ? { ...event, templateKey, version } : event;
      }
    })()
  );
});
