import { count, desc, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { auditLogs, destinationChangeLogs } from '../../db/schema.ts';
import { csvCell } from '../csv.ts';

type AuditLogRow = typeof auditLogs.$inferSelect;

const MAX_EXPORT_ROWS = 5000;

const FORBIDDEN_METADATA_KEYS = new Set([
  'password',
  'secret',
  'secretHash',
  'activationCode',
  'activationSecret',
  'token',
  'idToken',
  'authorization',
]);

function sanitizeMetadata(input: Record<string, unknown>): Record<string, unknown> {
  const safe: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (FORBIDDEN_METADATA_KEYS.has(key)) {
      continue;
    }
    safe[key] = value;
  }
  return safe;
}

export async function recordAuditLog(params: {
  actorUid: string;
  actorEmail?: string | null;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      actorUid: params.actorUid,
      actorEmail: params.actorEmail ?? null,
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId,
      metadata: sanitizeMetadata(params.metadata ?? {}),
    });
  } catch (error) {
    console.error('Failed to record audit log:', error);
  }
}

export async function listAuditLogs(limit = 100) {
  try {
    return await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(Math.min(limit, 250));
  } catch (error) {
    console.error('Database query failed in listAuditLogs:', error);
    throw new Error('Failed to load audit logs.', { cause: error });
  }
}

export async function listAuditLogsPage(params: { page: number; pageSize: number }) {
  const page = Math.max(1, params.page);
  const pageSize = Math.min(250, Math.max(1, params.pageSize));
  try {
    const [items, totalRows] = await Promise.all([
      db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(pageSize)
        .offset((page - 1) * pageSize),
      db.select({ value: count() }).from(auditLogs),
    ]);
    return { items, total: totalRows[0]?.value ?? 0, page, pageSize };
  } catch (error) {
    console.error('Database query failed in listAuditLogsPage:', error);
    throw new Error('Failed to load audit logs.', { cause: error });
  }
}

export function generateAuditLogsCsv(logs: AuditLogRow[]): string {
  const header = [
    'timestamp',
    'actor_uid',
    'actor_email',
    'action',
    'target_type',
    'target_id',
    'metadata',
  ].join(',');

  const lines = logs.map((log) =>
    [
      csvCell(log.createdAt.toISOString()),
      csvCell(log.actorUid),
      csvCell(log.actorEmail),
      csvCell(log.action),
      csvCell(log.targetType),
      csvCell(log.targetId),
      csvCell(JSON.stringify(log.metadata)),
    ].join(',')
  );

  return [header, ...lines].join('\n');
}

export async function exportAuditLogsCsv(): Promise<string> {
  try {
    const logs = await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(MAX_EXPORT_ROWS);
    return generateAuditLogsCsv(logs);
  } catch (error) {
    console.error('Database query failed in exportAuditLogsCsv:', error);
    throw new Error('Failed to export audit logs.', { cause: error });
  }
}
