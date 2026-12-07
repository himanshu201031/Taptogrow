const fs = require('fs');
const f = 'src/views/admin/AdminUsersPage.tsx';
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('missing: ' + a.slice(0, 70)); s = s.replace(a, b); };

rep(
`import { Loader2 } from 'lucide-react';`,
`import { Loader2, LogIn } from 'lucide-react';`
);

rep(
`  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);`,
`  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [impersonatingUid, setImpersonatingUid] = useState<string | null>(null);`
);

rep(
`      .finally(() => setLoading(false));
  }, []);`,
`      .finally(() => setLoading(false));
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
  };`
);

rep(
`                  <th className="py-3 px-4 text-right">Joined</th>`,
`                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Actions</th>`
);

rep(
`                    <td className="py-3 px-4 text-right font-mono text-white/50 tabular-nums">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>`,
`                    <td className="py-3 px-4 font-mono text-white/50 tabular-nums">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => viewAsUser(u.uid)}
                        disabled={impersonatingUid !== null}
                        title={\`Open the dashboard as \${u.email}\`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white/80 bg-white/[0.06] border border-white/[0.12] hover:bg-white/[0.12] hover:text-white disabled:opacity-50 rounded-lg transition-colors"
                      >
                        {impersonatingUid === u.uid ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <LogIn className="w-3.5 h-3.5 text-[#68EF3F]" aria-hidden="true" />
                        )}
                        View as user
                      </button>
                    </td>`
);

fs.writeFileSync(f, s);
console.log('AdminUsersPage patched');
