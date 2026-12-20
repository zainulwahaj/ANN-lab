'use client';
// Lab 11.2: the only client boundary of the (app) layout. Pages stay server components.
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';

const NAV = [['/courses', 'Courses'], ['/dashboard', 'Dashboard'], ['/register', 'Register'], ['/profile', 'Profile']] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { data: session } = useSession();
  // hiding the admin link is cosmetics, not security (middleware, page and API all re-check)
  const links = session?.user.role === 'admin' ? [...NAV, ['/admin', 'Admin'] as const] : NAV;
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {links.map(([href, label]) => {
        const active = path === href || path.startsWith(href + '/');
        return (
          <Link key={href} href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
            className={`rounded px-3 py-2 text-sm hover:bg-muted ${active ? 'bg-muted font-semibold' : ''}`}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false); // UI state: stays local
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex h-14 items-center gap-2 border-b px-4">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}>
            <Menu aria-hidden />
          </SheetTrigger>
          <SheetContent side="left" className="p-4">
            <SheetTitle>CRS</SheetTitle>
            <NavLinks onNavigate={() => setMobileOpen(false)} />
          </SheetContent>
        </Sheet>
        <Button variant="ghost" className="hidden md:inline-flex" onClick={() => setCollapsed(c => !c)}
          aria-expanded={!collapsed} aria-controls="sidebar">Menu</Button>
        <span className="font-semibold">CUI Registration</span>
        <div className="ml-auto flex items-center gap-2"><UserMenu /><ThemeToggle /></div>
      </header>
      <div className="flex">
        {!collapsed && <aside id="sidebar" aria-label="Sidebar" className="hidden w-56 shrink-0 border-r p-3 md:block"><NavLinks /></aside>}
        <main id="main" className="min-w-0 flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
