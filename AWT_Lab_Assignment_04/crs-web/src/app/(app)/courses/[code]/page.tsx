// Lab 10 Task 1: /courses/[code] with generateStaticParams, notFound(), loading.tsx and error.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { getCourse, getCourses, seatsLeft } from '@/lib/api';
import SeatsBadge from '@/features/courses/SeatsBadge';

export const revalidate = 60;
export const dynamicParams = true; // codes added after the build are rendered on first request

export async function generateStaticParams() {
  try {
    return (await getCourses({ next: { tags: ['courses'], revalidate: 3600 } })).map(c => ({ code: c.code }));
  } catch {
    return []; // build without an API: pages are generated on demand instead
  }
}

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  return { title: code.toUpperCase() };
}

async function Occupancy({ code }: { code: string }) {
  // streamed: fresh numbers, never cached, rendered after the static header (Activity 10.3)
  const c = await getCourse(code, { cache: 'no-store' });
  if (!c) return null;
  const pct = Math.round((c.enrolled / c.capacity) * 100);
  return (
    <div className="space-y-2">
      <p>Occupancy: <strong>{pct}%</strong> ({c.enrolled}/{c.capacity}) <SeatsBadge left={seatsLeft(c)} /></p>
      <div className="h-3 w-full max-w-md overflow-hidden rounded bg-muted" role="progressbar" aria-label="Seats taken"
        aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full ${pct >= 100 ? 'bg-red-600' : pct >= 85 ? 'bg-amber-500' : 'bg-green-600'}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}

export default async function CoursePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[A-Za-z]{3}\d{3}$/.test(code)) notFound();
  const course = await getCourse(code.toUpperCase(), { next: { tags: ['courses'], revalidate: 60 } });
  if (!course) notFound();
  return (
    <article className="space-y-4">
      <Link href="/courses" className="text-sm underline">← All courses</Link>
      <h1 className="text-2xl font-semibold">{course.code}: {course.title}</h1>
      <dl className="grid max-w-md grid-cols-2 gap-y-1 text-sm">
        <dt className="text-muted-foreground">Department</dt><dd>{course.department}</dd>
        <dt className="text-muted-foreground">Credit hours</dt><dd>{course.creditHours}</dd>
        <dt className="text-muted-foreground">Instructor</dt><dd>{course.instructor ?? 'TBA'}</dd>
      </dl>
      <Suspense fallback={<p className="animate-pulse">Loading occupancy…</p>}>
        <Occupancy code={course.code} />
      </Suspense>
      <Link href={`/register?course=${course.code}`} className="inline-block rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Register for {course.code}</Link>
    </article>
  );
}
