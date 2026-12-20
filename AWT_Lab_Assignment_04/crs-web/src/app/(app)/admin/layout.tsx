import AdminNav from '@/features/admin/AdminNav';
import { requireAdmin } from '@/lib/admin';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="flex min-h-[70vh] overflow-hidden rounded-lg border">
      <aside className="w-56 shrink-0 bg-slate-800 p-4 text-white"><AdminNav /></aside>
      <section className="min-w-0 flex-1 p-6">{children}</section>
    </div>
  );
}
