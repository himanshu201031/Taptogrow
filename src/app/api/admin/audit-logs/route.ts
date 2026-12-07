import { adminRoute, json, parsePositiveInt } from '@/server/http.ts';
import { listAuditLogsPage } from '@/server/services/audit.ts';

export const GET = adminRoute(async ({ request }) => {
  const page = parsePositiveInt(request.nextUrl.searchParams.get('page')) ?? 1;
  const pageSize = parsePositiveInt(request.nextUrl.searchParams.get('pageSize')) ?? 25;
  const { items, total } = await listAuditLogsPage({ page, pageSize });
  return json({ auditLogs: items, total, page, pageSize });
});
