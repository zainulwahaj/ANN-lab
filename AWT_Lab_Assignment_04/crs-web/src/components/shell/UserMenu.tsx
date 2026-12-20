'use client';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';

export default function UserMenu() {
  const { data: session, status } = useSession();
  if (status === 'loading') return null;
  if (!session) return <Link href="/login" className="text-sm underline">Sign in</Link>;
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="hidden sm:inline" data-testid="user-badge">{session.user.name} ({session.user.role})</span>
      <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}>Sign out</Button>
    </div>
  );
}
