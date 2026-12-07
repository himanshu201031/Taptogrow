import { adminRoute, json } from '@/server/http.ts';
import { listAuditLogs } from '@/server/services/audit.ts';

export const GET = adminRoute(async () => json({ auditLogs: await listAuditLogs(100) }));
