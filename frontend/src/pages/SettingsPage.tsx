import type { Role } from '@mba/shared';
import { useAuth } from '../auth/AuthContext';
import { Async, ErrorBanner, PageHeader, TableCard } from '../components/ui';
import { formatDateTime } from '../lib/format';
import { useAuditLogs, useUpdateUserRole, useUsers } from '../lib/hooks';

export default function SettingsPage() {
  const { user: me } = useAuth();
  const users = useUsers();
  const logs = useAuditLogs();
  const setRole = useUpdateUserRole();
  const nameOf = new Map((users.data ?? []).map((u) => [u.id, u.name]));

  return (
    <div className="space-y-8">
      <PageHeader title="Settings" />

      <section>
        <h2 className="mb-3 font-semibold">Users</h2>
        <ErrorBanner error={setRole.error} />
        <Async query={users} isEmpty={(u) => u.length === 0} emptyTitle="No users">
          {(list) => (
            <TableCard>
              <thead>
                <tr>
                  <th className="th">Name</th>
                  <th className="th">Email</th>
                  <th className="th">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((u) => (
                  <tr key={u.id}>
                    <td className="td font-medium">
                      {u.name}
                      {u.id === me?.id && <span className="ml-2 text-xs text-slate-400">(you)</span>}
                    </td>
                    <td className="td">{u.email}</td>
                    <td className="td">
                      <select
                        className="input w-auto"
                        aria-label={`Role for ${u.name}`}
                        value={u.role}
                        disabled={setRole.isPending}
                        onChange={(e) => setRole.mutate({ id: u.id, role: e.target.value as Role })}
                      >
                        <option value="admin">Admin</option>
                        <option value="staff">Staff</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Async>
      </section>

      <section>
        <h2 className="mb-3 font-semibold">Audit log</h2>
        <Async
          query={logs}
          isEmpty={(l) => l.length === 0}
          emptyTitle="No activity recorded yet"
          emptyHint="Creating, updating or deleting records adds entries here."
        >
          {(list) => (
            <TableCard>
              <thead>
                <tr>
                  <th className="th">When</th>
                  <th className="th">User</th>
                  <th className="th">Action</th>
                  <th className="th">Entity</th>
                  <th className="th">Entity ID</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((l) => (
                  <tr key={l.id}>
                    <td className="td whitespace-nowrap">{formatDateTime(l.timestamp)}</td>
                    <td className="td">{nameOf.get(l.userId) ?? l.userId}</td>
                    <td className="td capitalize">{l.action}</td>
                    <td className="td capitalize">{l.entity}</td>
                    <td className="td font-mono text-xs">{l.entityId.slice(0, 8)}</td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          )}
        </Async>
      </section>
    </div>
  );
}
