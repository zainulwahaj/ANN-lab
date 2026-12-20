// Enforced three times: middleware (src/auth.ts authorized), this server check, and the API (requireRole('admin')).
import RolesManager from '@/features/admin/RolesManager';
import { requireAdmin } from '@/lib/admin';

export const metadata = { title: 'Roles' };

export default async function RolesPage() {
  await requireAdmin();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">User roles</h1>
      <p className="text-sm text-muted-foreground">Admin-only. Checked by middleware, by this page on the server, and by the CRS API.</p>
      <RolesManager />
    </div>
  );
}
