import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { adminFetch } from '@/lib/server-api';

export const metadata = { title: 'Users' };
type User = { id: string; name: string; email: string; role: string; regNo?: string };

export default async function UsersPage() {
  const { data } = await adminFetch<{ data: User[] }>('/api/v1/users');
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Users</h1>
      <Table>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Role</TableHead><TableHead>Reg. no.</TableHead></TableRow></TableHeader>
        <TableBody>{data.map(u => <TableRow key={u.id}><TableCell>{u.name}</TableCell><TableCell>{u.email}</TableCell><TableCell>{u.role}</TableCell><TableCell>{u.regNo ?? '—'}</TableCell></TableRow>)}</TableBody>
      </Table>
    </div>
  );
}
