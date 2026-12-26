import { json, publicRoute } from '@/server/http.ts';
import { listTemplates } from '@/server/services/templates.ts';

// Public Published Templates Catalog
export const GET = publicRoute(async () => {
  const templates = await listTemplates({ publishedOnly: true });
  return json({ templates });
});
