'use client';

import { ChevronLeft, ChevronRight, Download, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch, downloadAuthorizedFile } from '../../lib/api.ts';
import type { AuditLogDto } from '../../types/domain.ts';

interface AuditLogsResponse {
  auditLogs: AuditLogDto[];
  total: number;
  page: number;
  pageSize: number;
}

const PAGE_SIZE = 25;

export function AdminAuditLogsPage() {
  const [data, setData] = useState<AuditLogsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    apiFetch<AuditLogsResponse>(`/api/admin/audit-logs?page=${page}&pageSize=${PAGE_SIZE}`)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load audit logs.'))
      .finally(() => setLoading(false));
  }, [page]);

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(total, page * PAGE_SIZE);

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      await downloadAuthorizedFile('/api/admin/audit-logs/export.csv', 'audit-logs.csv');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Audit History">
      <div className="space-y-5">
        {error && (
          <div className="text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-white/50">
            {loading && !data ? 'Loading…' : `${total.toLocaleString()} event${total === 1 ? '' : 's'} recorded`}
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-white/45 tabular-nums">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
                aria-label="Previous page"
                className="inline-flex p-1.5 text-white/75 bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] disabled:opacity-40 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
                aria-label="Next page"
                className="inline-flex p-1.5 text-white/75 bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] disabled:opacity-40 rounded-lg transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleExport}
              disabled={exporting || loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B0B0C] bg-[#68EF3F] hover:bg-[#56DC2E] disabled:opacity-50 rounded-xl transition-colors"
            >
              {exporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              Export CSV
            </button>
          </div>
        </div>

        <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
          {loading && !data ? (
            <div className="p-10 flex items-center justify-center gap-2 text-sm text-white/60">
              <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
              <span>Loading audit trail…</span>
            </div>
          ) : (
            <>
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
                  <tbody className={`divide-y divide-white/[0.08] text-xs ${loading ? 'opacity-50' : ''}`}>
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
                    {total === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-sm text-white/45">
                          No audit events recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-white/[0.10]">
                <p className="text-xs text-white/45 tabular-nums">
                  Showing {from}–{to} of {total.toLocaleString()}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-white/45 tabular-nums">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1 || loading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white/75 bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] disabled:opacity-40 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages || loading}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white/75 bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] disabled:opacity-40 rounded-lg transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
