'use client';
// Lab 11 Task 1 + Lab 12.2/12.3: table, URL filter, pagination, loading/empty/error, optimistic register
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useRegister } from '@/features/registration/useRegistrations';
import CourseRow from './CourseRow';
import { useCourses } from './hooks';

export default function CourseCatalogue({ department, page }: { department: string | null; page: number }) {
  const { data, isPending, isError, error, refetch, isPlaceholderData, isFetching } = useCourses(department, page);
  const { data: session } = useSession();
  const register = useRegister();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const regNo = session?.user.regNo;

  const goTo = (p: number) => {
    const next = new URLSearchParams(params.toString());
    next.set('page', String(p));
    router.push(`${pathname}?${next}`, { scroll: false });
  };

  if (isPending) {
    return (
      <div aria-busy="true" aria-label="Loading courses" className="space-y-2">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-10 animate-pulse rounded bg-muted" />)}
      </div>
    );
  }
  if (isError) {
    return (
      <div role="alert" className="rounded-md border border-red-300 p-4 text-red-800 dark:border-red-800 dark:text-red-300">
        <p className="font-medium">Could not load courses ({error.message}).</p>
        <p className="text-sm">The CRS API may be down.</p>
        <Button className="mt-3" variant="outline" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }
  if (data.data.length === 0) {
    return <p role="status" className="rounded-md border p-6 text-center text-muted-foreground">No courses match{department ? ` department ${department}` : ''}.</p>;
  }

  return (
    <div className="space-y-4">
      {!regNo && <p className="text-sm text-muted-foreground"><Link href="/login?callbackUrl=/courses" className="underline">Sign in as a student</Link> to register.</p>}
      {register.isSuccess && <p role="status" className="rounded bg-green-100 px-3 py-2 text-sm text-green-900 dark:bg-green-950 dark:text-green-200">Registered for {register.data.courseCode}.</p>}
      {register.isError && <p role="alert" className="rounded bg-red-100 px-3 py-2 text-sm text-red-900 dark:bg-red-950 dark:text-red-200">Registration failed: {register.error.message}</p>}
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm"><Table>
        <TableHeader className="bg-muted/60">
          <TableRow>
            <TableHead>Code</TableHead><TableHead>Title</TableHead><TableHead>Dept</TableHead><TableHead>Credits</TableHead>
            <TableHead>Enrolment</TableHead><TableHead>Seats</TableHead><TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.data.map(c => (
            <CourseRow key={c.code} {...c} canRegister={!!regNo}
              registering={register.isPending && register.variables?.courseCode === c.code}
              onRegister={code => regNo && register.mutate({ regNo, courseCode: code })} />
          ))}
        </TableBody>
      </Table></div>
      <div className="flex items-center justify-end gap-3 text-sm">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</Button>
        <span>Page {data.meta.page} of {data.meta.totalPages}{isFetching ? ' · updating…' : ''}</span>
        <Button variant="outline" size="sm" disabled={isPlaceholderData || page >= data.meta.totalPages} onClick={() => goTo(page + 1)}>Next</Button>
      </div>
    </div>
  );
}
