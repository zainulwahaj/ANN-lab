'use client';
// Lab 11.4: the filter is URL state (shareable, survives reload and Back)
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const DEPARTMENTS = ['', 'CS', 'AI', 'SE', 'MTH', 'HUM'];

export default function DepartmentFilter({ value }: { value: string | null }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm font-medium">
      Department
      <select className="h-10 rounded-xl border bg-card px-3 shadow-sm" value={value ?? ''}
        onChange={e => {
          const next = new URLSearchParams(params.toString());
          if (e.target.value) next.set('department', e.target.value); else next.delete('department');
          next.delete('page'); // a new filter starts at page 1
          router.replace(`${pathname}${next.size ? `?${next}` : ''}`, { scroll: false });
        }}>
        {DEPARTMENTS.map(d => <option key={d} value={d}>{d || 'All departments'}</option>)}
      </select>
    </label>
  );
}
