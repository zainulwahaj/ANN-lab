'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const tabs = [['/admin/reports', 'Occupancy'], ['/admin/reports/departments', 'By department']] as const;

export default function ReportsNav() {
  const path = usePathname();
  return (
    <nav aria-label="Reports" className="flex gap-2 border-b pb-2">
      {tabs.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}
          className={`rounded px-3 py-1 text-sm ${path === href ? 'bg-muted font-semibold' : 'hover:bg-muted'}`}>{label}</Link>
      ))}
    </nav>
  );
}
