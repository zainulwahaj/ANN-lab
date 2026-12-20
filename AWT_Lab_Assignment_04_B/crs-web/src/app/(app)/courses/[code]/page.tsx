// Lab 10 Task 1: /courses/[code] with generateStaticParams, notFound(), loading.tsx and error.tsx
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Building2, Clock, UserRound } from 'lucide-react';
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
    <div className="space-y-4">
      <div className="flex items-baseline justify-between">
        <p className="text-4xl font-bold tracking-tight">{pct}%</p>
        <SeatsBadge left={seatsLeft(c)} />
      </div>
      <p className="text-sm text-muted-foreground">Occupancy: {c.enrolled} of {c.capacity} seats taken</p>
      <div className="h-3 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Seats taken"
        aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className={`h-full rounded-full ${pct >= 100 ? 'bg-red-600' : pct >= 85 ? 'bg-amber-500' : 'bg-primary'}`} style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
    </div>
  );
}

export default async function CoursePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!/^[A-Za-z]{3}\d{3}$/.test(code)) notFound();
  const course = await getCourse(code.toUpperCase(), { next: { tags: ['courses'], revalidate: 60 } });
  if (!course) notFound();
  const facts = [
    { icon: Building2, label: 'Department', value: course.department },
    { icon: Clock, label: 'Credit hours', value: course.creditHours },
    { icon: UserRound, label: 'Instructor', value: course.instructor ?? 'TBA' },
  ];
  return (
    <article className="space-y-6">
      <Link href="/courses" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"><ArrowLeft aria-hidden className="size-4" />All courses</Link>
      <header className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground"><BookOpen aria-hidden /></span>
        <div>
          <p className="font-mono text-sm font-semibold text-primary">{course.code}</p>
          <h1 className="text-3xl font-bold tracking-tight">{course.code}: {course.title}</h1>
        </div>
      </header>
      <div className="grid items-start gap-6 md:grid-cols-[1fr_320px]">
        <section aria-label="Course facts" className="rounded-2xl border bg-card p-6 shadow-sm">
          <dl className="grid gap-5 sm:grid-cols-3">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="space-y-1">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><Icon aria-hidden className="size-4" />{label}</dt>
                <dd className="text-lg font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-label="Seat availability" className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <Suspense fallback={<p className="animate-pulse">Loading occupancy…</p>}>
            <Occupancy code={course.code} />
          </Suspense>
          <Link href={`/register?course=${course.code}`} className="block rounded-xl bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground hover:opacity-90">Register for {course.code}</Link>
        </section>
      </div>
    </article>
  );
}
