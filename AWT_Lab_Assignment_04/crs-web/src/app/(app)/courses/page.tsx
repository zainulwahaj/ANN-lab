// Lab 11 Task 1: catalogue in the shell. Server component; reads URL state from searchParams.
import type { Metadata } from 'next';
import { Suspense } from 'react';
import CourseCatalogue from '@/features/courses/CourseCatalogue';
import DepartmentFilter from '@/features/courses/DepartmentFilter';

export const metadata: Metadata = { title: 'Courses' };

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ department?: string; page?: string }> }) {
  const sp = await searchParams;
  const department = sp.department || null;
  const page = Math.max(1, Number(sp.page) || 1);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Course catalogue</h1>
          <p className="text-sm text-muted-foreground">Fall 2026 · live seat availability</p>
        </div>
        <Suspense><DepartmentFilter value={department} /></Suspense>
      </div>
      <Suspense><CourseCatalogue department={department} page={page} /></Suspense>
    </div>
  );
}
