import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { allCourses } from '@/lib/server-api';

export const metadata = { title: 'Departments report' };

export default async function DepartmentsReport() {
  const byDept = new Map<string, { courses: number; enrolled: number; capacity: number }>();
  for (const c of await allCourses()) {
    const d = byDept.get(c.department) ?? { courses: 0, enrolled: 0, capacity: 0 };
    byDept.set(c.department, { courses: d.courses + 1, enrolled: d.enrolled + c.enrolled, capacity: d.capacity + c.capacity });
  }
  return (
    <Table>
      <TableHeader><TableRow><TableHead>Department</TableHead><TableHead>Courses</TableHead><TableHead>Seats taken</TableHead><TableHead>Occupancy</TableHead></TableRow></TableHeader>
      <TableBody>
        {[...byDept].map(([dept, d]) => (
          <TableRow key={dept}><TableCell>{dept}</TableCell><TableCell>{d.courses}</TableCell><TableCell>{d.enrolled}/{d.capacity}</TableCell><TableCell>{Math.round((d.enrolled / d.capacity) * 100)}%</TableCell></TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
