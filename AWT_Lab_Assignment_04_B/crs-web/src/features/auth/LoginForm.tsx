'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginForm() {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const params = useSearchParams();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const f = new FormData(e.currentTarget);
    const r = await signIn('credentials', { email: f.get('email'), password: f.get('password'), redirect: false });
    setPending(false);
    if (r?.error) { setError('Invalid email or password'); return; }
    const next = params.get('callbackUrl');
    router.push(next && next.startsWith('/') ? next : '/dashboard');
    router.refresh();
  }

  return (
    <div className="w-full max-w-sm space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in with your university account to continue.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-5">
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="h-11" /></div>
        <div className="space-y-1.5"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete="current-password" required className="h-11" /></div>
        {error && <p role="alert" className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-950 dark:text-red-200">{error}</p>}
        <Button type="submit" className="h-11 w-full text-base" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</Button>
      </form>
      <div className="rounded-xl border bg-muted/60 p-4 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">Demo accounts</p>
        <p>zain@example.com (student) · admin@example.com (admin)</p>
        <p>Password: password123</p>
      </div>
    </div>
  );
}
