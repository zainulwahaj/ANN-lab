import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allCourses } from '@/lib/server-api';

export const metadata = { title: 'Occupancy report' };

export default async function OccupancyReport() {
  const courses = (await allCourses()).sort((a, b) => b.enrolled / b.capacity - a.enrolled / a.capacity);
  return (
    <Table>
      <TableHeader><TableRow><TableHead>Course</TableHead><TableHead>Enrolled</TableHead><TableHead className="w-1/2">Occupancy</TableHead></TableRow></TableHeader>
      <TableBody>
        {courses.map(c => {
          const pct = Math.round((c.enrolled / c.capacity) * 100);
          return (
            <TableRow key={c.code}>
              <TableCell><span className="font-mono">{c.code}</span> {c.title}</TableCell>
              <TableCell>{c.enrolled}/{c.capacity}</TableCell>
              <TableCell><div className="flex items-center gap-2"><div className="h-2 flex-1 rounded bg-muted"><div className={`h-2 rounded ${pct >= 100 ? 'bg-red-600' : pct >= 85 ? 'bg-amber-500' : 'bg-green-600'}`} style={{ width: `${Math.min(pct, 100)}%` }} /></div><span className="w-10 text-right text-sm">{pct}%</span></div></TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
