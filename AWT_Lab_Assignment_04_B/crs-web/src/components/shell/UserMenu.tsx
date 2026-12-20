'use client';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function UserMenu() {
  const { data: session, status } = useSession();
  if (status === 'loading') return null;
  if (!session) return <Link href="/login" className="text-sm font-medium underline">Sign in</Link>;
  const initials = (session.user.name ?? '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div className="flex items-center gap-3 text-sm">
      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{initials}</span>
      <span className="hidden leading-tight sm:block" data-testid="user-badge">{session.user.name} ({session.user.role})</span>
      <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}><LogOut aria-hidden className="size-4" />Sign out</Button>
    </div>
  );
}
