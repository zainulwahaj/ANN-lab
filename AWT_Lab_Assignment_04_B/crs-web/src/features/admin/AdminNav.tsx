'use client';
// Lab 10 Task 2: sidebar of the /admin layout. Client only because it reads the URL.
// The notes box and the mount stamp prove the layout is NOT remounted on navigation.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [['/admin', 'Overview'], ['/admin/reports', 'Reports'], ['/admin/users', 'Users'], ['/admin/roles', 'Roles']] as const;

declare global { interface Window { __adminNavMounts?: number } }

export default function AdminNav() {
  const path = usePathname();
  const [mountedAt] = useState(() => new Date().toLocaleTimeString('en-GB', { hour12: false }) + '.' + String(Date.now() % 1000).padStart(3, '0'));
  const [mounts, setMounts] = useState(0);
  useEffect(() => {
    window.__adminNavMounts = (window.__adminNavMounts ?? 0) + 1;
    setMounts(window.__adminNavMounts);
    console.log('[AdminNav] mounted', window.__adminNavMounts);
  }, []);
  return (
    <div className="space-y-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">Admin</p>
      <nav aria-label="Admin" className="flex flex-col gap-1">
        {links.map(([href, label]) => {
          const active = href === '/admin' ? path === href : path.startsWith(href);
          return <Link key={href} href={href} aria-current={active ? 'page' : undefined}
            className={`rounded-lg px-3 py-2 text-sm ${active ? 'bg-primary font-semibold text-primary-foreground' : 'hover:bg-accent'}`}>{label}</Link>;
        })}
      </nav>
      <div className="space-y-1">
        <label htmlFor="admin-notes" className="text-xs text-muted-foreground">Scratch notes (survive navigation)</label>
        <input id="admin-notes" className="w-full rounded-lg border bg-background px-3 py-2 text-sm" placeholder="type here…" />
      </div>
      <p className="text-xs text-muted-foreground" data-testid="sidebar-mounted">Sidebar mounted at {mountedAt} · mounts: <span data-testid="mount-count">{mounts}</span></p>
    </div>
  );
}
