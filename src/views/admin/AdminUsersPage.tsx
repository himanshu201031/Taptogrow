'use client';

import { Ban, CheckCircle2, Loader2, LogIn } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useConfirm } from '../../components/ConfirmDialog.tsx';
import { WorkspaceShell } from '../../components/WorkspaceShell.tsx';
import { apiFetch } from '../../lib/api.ts';
import type { UserProfileDto } from '../../types/domain.ts';

export function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfileDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [impersonatingUid, setImpersonatingUid] = useState<string | null>(null);
  const [statusBusyUid, setStatusBusyUid] = useState<string | null>(null);
  const confirm = useConfirm();

  useEffect(() => {
    setLoading(true);
    apiFetch<{ users: UserProfileDto[] }>('/api/admin/users')
      .then((res) => setUsers(res.users))
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load users.'))
      .finally(() => setLoading(false));
  }, []);

  const viewAsUser = async (uid: string) => {
    setImpersonatingUid(uid);
    setError(null);
    try {
      await apiFetch(`/api/admin/users/${encodeURIComponent(uid)}/impersonate`, { method: 'POST' });
      window.location.assign('/dashboard');
    } catch (err) {
      setImpersonatingUid(null);
      setError(err instanceof Error ? err.message : 'Unable to open that account.');
    }
  };

  const toggleStatus = async (u: UserProfileDto) => {
    const disabling = u.status !== 'disabled';
    if (disabling) {
      const ok = await confirm({
        title: `Disable ${u.email}?`,
        message: 'They will be signed out on every device and cannot log back in until you enable the account again. Their shops and QR stands are not deleted.',
        confirmLabel: 'Disable account',
        cancelLabel: 'Keep it active',
        tone: 'danger',
      });
      if (!ok) return;
    }
    setStatusBusyUid(u.uid);
    setError(null);
    try {
      const res = await apiFetch<{ user: UserProfileDto }>(
        `/api/admin/users/${encodeURIComponent(u.uid)}`,
        { method: 'PATCH', body: JSON.stringify({ status: disabling ? 'disabled' : 'active' }) }
      );
      setUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, status: res.user.status } : x)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update that account.');
    } finally {
      setStatusBusyUid(null);
    }
  };

  return (
    <WorkspaceShell mode="admin" breadcrumb="Admin / Registered Users">
      <div className="bg-[#0D0D10] border border-white/[0.12] rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.10] flex items-center justify-between">
          <div>
            <h1 className="text-base font-semibold text-white">Customers & Administrators</h1>
            <p className="text-xs text-white/60 mt-0.5">
              Roles are strictly controlled on the server. Public registration creates customer accounts only.
            </p>
          </div>
          <span className="text-xs font-mono text-white/55 tabular-nums">
            {users.length} accounts
          </span>
        </div>

        {error && (
          <div className="m-4 text-sm text-[#FF77B4] bg-[#230E18] border border-[#FF77B4]/35 rounded-2xl px-4 py-2.5">
            {error}
          </div>
        )}

        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-white/60">
            <Loader2 className="w-4 h-4 animate-spin text-[#68EF3F]" />
            <span>Loading users…</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.10] bg-white/[0.04] text-xs font-medium text-white/55">
                  <th className="py-3 px-4"></th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Display Name</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">UID</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.08] text-xs">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.04]">
                    <td className="py-3 pl-4 pr-0 w-10">
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt=""
                          className="size-8 rounded-full object-cover"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="grid size-8 place-items-center rounded-full bg-white/[0.10] text-xs font-semibold text-white"
                        >
                          {(u.displayName || u.email).trim().charAt(0).toUpperCase() || '?'}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-white">{u.email}</td>
                    <td className="py-3 px-4 text-white/75">{u.displayName ?? '—'}</td>
                    <td className="py-3 px-4 font-medium">
                      <span
                        className={
                          u.role === 'admin'
                            ? 'text-[#68EF3F]'
                            : 'text-white/80'
                        }
                      >
                        {u.role === 'admin' ? 'Super Admin' : 'Customer'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {u.status === 'disabled' ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-[#FF77B4] bg-[#FF77B4]/10 border border-[#FF77B4]/30">
                          Disabled
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-[#68EF3F] bg-[#68EF3F]/10 border border-[#68EF3F]/30">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-white/50">{u.uid}</td>
                    <td className="py-3 px-4 font-mono text-white/50 tabular-nums">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        {u.status !== 'disabled' && (
                          <button
                            type="button"
                            onClick={() => viewAsUser(u.uid)}
                            disabled={impersonatingUid !== null}
                            title={`Open the dashboard as ${u.email}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white/80 bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] hover:text-white disabled:opacity-50 rounded-lg transition-colors"
                          >
                            {impersonatingUid === u.uid ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <LogIn className="w-3.5 h-3.5 text-[#68EF3F]" aria-hidden="true" />
                            )}
                            View as user
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleStatus(u)}
                          disabled={statusBusyUid !== null}
                          title={u.status === 'disabled' ? 'Enable this account' : 'Disable this account'}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border rounded-lg transition-colors disabled:opacity-50 ${
                            u.status === 'disabled'
                              ? 'text-[#68EF3F] bg-[#68EF3F]/10 border-[#68EF3F]/30 hover:bg-[#68EF3F]/20'
                              : 'text-[#FF77B4] bg-[#FF77B4]/10 border-[#FF77B4]/30 hover:bg-[#FF77B4]/20'
                          }`}
                        >
                          {statusBusyUid === u.uid ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : u.status === 'disabled' ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {u.status === 'disabled' ? 'Enable' : 'Disable'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
