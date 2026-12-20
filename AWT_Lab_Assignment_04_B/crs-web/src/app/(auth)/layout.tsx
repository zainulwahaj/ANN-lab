// route group without the sidebar (Lab 10.5). Variant B: split screen with a brand panel.
import { CheckCircle2, GraduationCap } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <section aria-label="About CRS Portal" className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-3 text-lg font-bold">
          <span className="grid size-10 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground"><GraduationCap aria-hidden /></span>
          CRS Portal
        </div>
        <div className="space-y-6">
          <p className="text-4xl font-bold leading-tight tracking-tight">Register for your Fall 2026 courses in seconds.</p>
          <ul className="space-y-3 text-sidebar-foreground/90">
            {['Live seat availability for every section', 'Instant register and drop with automatic rollback', 'Credit-hour tracking against the 21-credit limit'].map(t => (
              <li key={t} className="flex items-center gap-3"><CheckCircle2 aria-hidden className="size-5 text-sidebar-primary" />{t}</li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-sidebar-foreground/80">COMSATS University Islamabad · Course Registration Service</p>
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-sidebar-primary/15" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-sidebar-primary/10" />
      </section>
      <main id="main" className="flex items-center justify-center p-6">{children}</main>
    </div>
  );
}
