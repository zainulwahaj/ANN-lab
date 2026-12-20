import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import MyRegistrations from '@/features/dashboard/MyRegistrations';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const session = await auth();          // server re-check (middleware is only the first gate)
  if (!session) redirect('/login?callbackUrl=/dashboard');
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-primary to-sidebar p-6 text-primary-foreground shadow-sm md:p-8 dark:from-sidebar-accent dark:to-sidebar dark:text-sidebar-foreground">
        <p className="text-sm font-medium opacity-90">{greet}</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Welcome, {session.user.name}</h1>
        <p className="mt-2 text-sm opacity-90">{session.user.regNo ?? session.user.email} · {session.user.role} · Fall 2026</p>
      </section>
      <MyRegistrations />
    </div>
  );
}
