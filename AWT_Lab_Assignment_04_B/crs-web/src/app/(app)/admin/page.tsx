import type { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { allCourses } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Admin' };

export default async function AdminOverview() {
  const courses = await allCourses();
  const seats = courses.reduce((s, c) => s + c.capacity, 0);
  const taken = courses.reduce((s, c) => s + c.enrolled, 0);
  const full = courses.filter(c => c.enrolled >= c.capacity).length;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Admin overview</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader><CardTitle>Courses</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{courses.length}</CardContent></Card>
        <Card><CardHeader><CardTitle>Seats taken</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{taken}/{seats}</CardContent></Card>
        <Card><CardHeader><CardTitle>Full courses</CardTitle></CardHeader><CardContent className="text-3xl font-semibold">{full}</CardContent></Card>
      </div>
    </div>
  );
}
