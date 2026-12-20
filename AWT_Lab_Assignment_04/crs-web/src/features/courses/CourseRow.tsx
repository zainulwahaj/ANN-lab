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
      <TableCell className="font-mono"><Link href={`/courses/${code}`} className="underline-offset-2 hover:underline">{code}</Link></TableCell>
      <TableCell>{title}</TableCell>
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
