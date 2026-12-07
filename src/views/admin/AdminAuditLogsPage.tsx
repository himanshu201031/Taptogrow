'use client';

import { Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import type { AuditLogDto } from '../../types/domain.ts';

interface AuditLogsResponse {
  auditLogs: AuditLogDto[];
}

export function AdminAuditLogsPage() {
  const [data, setData] = useState<AuditLogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<AuditLogsResponse>('/api/admin/audit-logs')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load audit logs.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Audit History">
      <div className="space-y-5">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
          {loading ? (
            <div className="p-10 flex items-center justify-center gap-2 text-sm text-white/60">
              <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
              <span>Loading audit trail…</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.08] text-xs">
                  {(data?.auditLogs ?? []).map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.04]">
                      <td className="py-3 px-4 font-mono text-white/50 tabular-nums whitespace-nowrap">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-white/75">
                        {log.actorEmail ?? log.actorUid}
                      </td>
                      <td className="py-3 px-4 font-mono font-medium text-white">
                        {log.action}
                      </td>
                      <td className="py-3 px-4 font-mono text-white/75">
                        {log.targetType}: {log.targetId}
                      </td>
                      <td className="py-3 px-4 font-mono text-white/50 max-w-sm truncate">
                        {JSON.stringify(log.metadata)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
