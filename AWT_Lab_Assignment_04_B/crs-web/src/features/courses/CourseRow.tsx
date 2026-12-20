'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { TableCell, TableRow } from '@/components/ui/table';
import SeatsBadge from './SeatsBadge';

type Props = {
  code: string; title: string; enrolled: number; capacity: number;
  department?: string; creditHours?: number;
  onRegister: (code: string) => void;
  registering?: boolean;
  canRegister?: boolean;
};

export default function CourseRow({ code, title, enrolled, capacity, department, creditHours, onRegister,
  registering = false, canRegister = true }: Props) {
  const left = Math.max(0, capacity - enrolled);
  return (
    <TableRow>
      <TableCell><Link href={`/courses/${code}`} className="rounded-md bg-accent px-2 py-1 font-mono text-xs font-semibold text-accent-foreground hover:underline">{code}</Link></TableCell>
      <TableCell className="font-medium">{title}</TableCell>
      {department !== undefined && <TableCell>{department}</TableCell>}
      {creditHours !== undefined && <TableCell>{creditHours}</TableCell>}
      <TableCell className="tabular-nums">{enrolled}/{capacity}</TableCell>
      <TableCell><SeatsBadge left={left} /></TableCell>
      <TableCell className="text-right">
        <Button size="sm" disabled={left === 0 || registering || !canRegister} onClick={() => onRegister(code)}
          aria-label={`Register for ${code}`}>
          {registering ? 'Registering…' : 'Register'}
        </Button>
      </TableCell>
    </TableRow>
  );
}
