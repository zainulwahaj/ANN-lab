import AdminNav from '@/features/admin/AdminNav';
import { requireAdmin } from '@/lib/admin';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex min-h-[70vh] overflow-hidden rounded-2xl border bg-card shadow-sm">
      <aside className="w-60 shrink-0 border-r bg-muted/50 p-5"><AdminNav /></aside>
      <section className="min-w-0 flex-1 p-6">{children}</section>
    </div>
  );
}
