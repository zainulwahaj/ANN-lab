// Lab 11 Task 1: catalogue in the shell. Server component; reads URL state from searchParams.
import type { Metadata } from 'next';
import { Suspense } from 'react';
import CourseCatalogue from '@/features/courses/CourseCatalogue';
import DepartmentFilter from '@/features/courses/DepartmentFilter';
import PageHeader from '@/components/shell/PageHeader';

export const metadata: Metadata = { title: 'Courses' };

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ department?: string; page?: string }> }) {
  const sp = await searchParams;
  const department = sp.department || null;
  const page = Math.max(1, Number(sp.page) || 1);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Fall 2026" title="Course catalogue" description="Live seat availability for every offered course. Filter by department; the filter lives in the URL so it survives reload and can be shared.">
        <Suspense><DepartmentFilter value={department} /></Suspense>
      </PageHeader>
      <Suspense><CourseCatalogue department={department} page={page} /></Suspense>
    </div>
  );
}
