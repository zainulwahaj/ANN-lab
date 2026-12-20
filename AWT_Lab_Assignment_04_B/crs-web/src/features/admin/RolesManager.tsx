'use client';
// Lab 12 Task 3: admin-only role management (useQuery + useMutation)
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

type Role = 'student' | 'teacher' | 'admin';
type User = { id: string; name: string; email: string; role: Role };

export default function RolesManager() {
  const { data: session } = useSession();
  const qc = useQueryClient();
  const token = session?.accessToken;
  const users = useQuery({
    queryKey: ['users'],
    enabled: !!token,
    queryFn: async (): Promise<User[]> => {
      const res = await fetch('/crs/api/v1/users', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error?.code ?? `HTTP_${res.status}`);
      return (await res.json()).data;
    },
  });
  const change = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: Role }) => {
      const res = await fetch(`/crs/api/v1/users/${id}/role`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ role }) });
      if (!res.ok) throw new Error((await res.json().catch(() => null))?.error?.code ?? `HTTP_${res.status}`);
      return (await res.json()).data as User;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  if (users.isPending) return <p aria-busy="true">Loading users…</p>;
  if (users.isError) return <div role="alert">Could not load users ({users.error.message}). <Button variant="outline" onClick={() => users.refetch()}>Retry</Button></div>;
  return (
    <div className="space-y-3">
      {change.isError && <p role="alert" className="rounded bg-red-100 px-3 py-2 text-sm text-red-900 dark:bg-red-950 dark:text-red-200">Role change failed: {change.error.message}</p>}
      {change.isSuccess && <p role="status" className="rounded bg-green-100 px-3 py-2 text-sm text-green-900 dark:bg-green-950 dark:text-green-200">{change.data.name} is now {change.data.role}.</p>}
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead></TableRow></TableHeader>
        <TableBody>
          {users.data.map(u => (
            <TableRow key={u.id}>
              <TableCell>{u.name}</TableCell><TableCell>{u.email}</TableCell>
              <TableCell>
                <label className="sr-only" htmlFor={`role-${u.id}`}>Role for {u.name}</label>
                <select id={`role-${u.id}`} value={u.role} disabled={change.isPending}
                  className="h-8 rounded border bg-background px-2 text-sm"
                  onChange={e => change.mutate({ id: u.id, role: e.target.value as Role })}>
                  <option value="student">student</option><option value="teacher">teacher</option><option value="admin">admin</option>
                </select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
