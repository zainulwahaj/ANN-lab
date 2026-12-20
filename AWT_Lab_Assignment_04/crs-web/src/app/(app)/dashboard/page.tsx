import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import MyRegistrations from '@/features/dashboard/MyRegistrations';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const session = await auth();          // server re-check (middleware is only the first gate)
  if (!session) redirect('/login?callbackUrl=/dashboard');
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Welcome, {session.user.name}</h1>
      <p className="text-sm text-muted-foreground">{session.user.regNo ?? session.user.email} · {session.user.role}</p>
      <MyRegistrations />
    </div>
  );
}
