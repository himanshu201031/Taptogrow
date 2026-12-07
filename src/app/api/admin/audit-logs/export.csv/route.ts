import { adminRoute, fileResponse } from '@/server/http.ts';
import { exportAuditLogsCsv } from '@/server/services/audit.ts';

export const GET = adminRoute(async () => {
  const csv = await exportAuditLogsCsv();
  return fileResponse(csv, 'text/csv; charset=utf-8', { filename: 'audit-logs.csv' });
});
