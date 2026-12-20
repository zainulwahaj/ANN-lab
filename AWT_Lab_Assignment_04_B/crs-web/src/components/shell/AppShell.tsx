'use client';
// Lab 11.2 (variant B): branded sidebar that collapses to an icon rail instead of disappearing.
// Still the only client boundary of the (app) layout; every page below stays a server component.
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { BookOpen, ClipboardPen, GraduationCap, LayoutDashboard, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck, UserRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import ThemeToggle from './ThemeToggle';
import UserMenu from './UserMenu';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/courses', label: 'Courses', icon: BookOpen },
  { href: '/register', label: 'Register', icon: ClipboardPen },
  { href: '/profile', label: 'Profile', icon: UserRound },
] as const;
const ADMIN = { href: '/admin', label: 'Admin', icon: ShieldCheck } as const;

function useLinks() {
  const { data: session } = useSession();
  // hiding the admin link is cosmetics, not security (middleware, page and API all re-check)
  return session?.user.role === 'admin' ? [...NAV, ADMIN] : [...NAV];
}

function NavLinks({ rail = false, onNavigate }: { rail?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const links = useLinks();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {links.map(({ href, label, icon: Icon }) => {
        const active = path === href || path.startsWith(href + '/');
        return (
          <Link key={href} href={href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
            aria-label={rail ? label : undefined} title={rail ? label : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${rail ? 'justify-center' : ''} ${
              active ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm' : 'text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'}`}>
            <Icon aria-hidden className="size-4 shrink-0" />
            {!rail && <span>{label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ rail = false }: { rail?: boolean }) {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 px-1 font-bold tracking-tight">
      <span className="grid size-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><GraduationCap aria-hidden className="size-5" /></span>
      {!rail && <span className="leading-tight">CRS Portal<span className="block text-[11px] font-medium text-sidebar-foreground/80">COMSATS · Fall 2026</span></span>}
      {rail && <span className="sr-only">CRS Portal</span>}
    </Link>
  );
}

function pageTitle(path: string) {
  const seg = path.split('/').filter(Boolean);
  if (!seg.length) return 'Home';
  return seg.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' / ');
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [rail, setRail] = useState(false); // UI state: stays local
  const [mobileOpen, setMobileOpen] = useState(false);
  const path = usePathname();
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside id="sidebar" aria-label="Sidebar"
        className={`sticky top-0 hidden h-screen shrink-0 flex-col gap-6 bg-sidebar p-4 text-sidebar-foreground transition-[width] md:flex ${rail ? 'w-[76px]' : 'w-64'}`}>
        <Brand rail={rail} />
        <NavLinks rail={rail} />
        <Button variant="ghost" onClick={() => setRail(r => !r)} aria-expanded={!rail} aria-controls="sidebar"
          className="mt-auto justify-center gap-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-expanded:bg-transparent aria-expanded:text-sidebar-foreground">
          {rail ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
          <span className={rail ? 'sr-only' : ''}>{rail ? 'Expand menu' : 'Collapse menu'}</span>
        </Button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-8">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}>
              <Menu aria-hidden />
            </SheetTrigger>
            <SheetContent side="left" className="gap-6 bg-sidebar p-4 text-sidebar-foreground">
              <SheetTitle className="text-sidebar-foreground">CRS Portal</SheetTitle>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>
          <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">CRS</span> / {pageTitle(path)}</p>
          <div className="ml-auto flex items-center gap-2"><UserMenu /><ThemeToggle /></div>
        </header>
        <main id="main" className="mx-auto w-full max-w-6xl min-w-0 flex-1 p-4 md:p-8">{children}</main>
        <footer className="border-t px-8 py-4 text-xs text-muted-foreground">CUI Course Registration Service · crs-web + crs-api</footer>
      </div>
    </div>
  );
}
