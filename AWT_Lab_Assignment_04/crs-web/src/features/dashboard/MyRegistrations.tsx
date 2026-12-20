'use client';
// Lab 12 Task 1: the signed-in student's registrations, credit total, loading/empty/error, optimistic drop
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useDrop, useMyRegistrations } from '@/features/registration/useRegistrations';

export default function MyRegistrations() {
  const { data: session } = useSession();
  const { data, isPending, isError, error, refetch, isFetching } = useMyRegistrations();
  const drop = useDrop();
  const regNo = session?.user.regNo;

  if (!regNo) return <p role="status">This account is not a student, so it has no registrations.</p>;
  if (isPending) return <div aria-busy="true" aria-label="Loading registrations" className="space-y-2">{[0, 1, 2].map(i => <div key={i} className="h-10 animate-pulse rounded bg-muted" />)}</div>;
  if (isError) {
    return (
      <div role="alert" className="rounded-md border border-red-300 p-4 text-red-800 dark:border-red-800 dark:text-red-300">
        <p>Could not load your registrations ({error.message}).</p>
        <Button variant="outline" className="mt-2" onClick={() => refetch()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardHeader><CardTitle>Registered courses</CardTitle></CardHeader><CardContent className="text-3xl font-semibold" data-testid="course-count">{data.meta.count}</CardContent></Card>
        <Card><CardHeader><CardTitle>Credit hours</CardTitle></CardHeader><CardContent className="text-3xl font-semibold" data-testid="credit-total">{data.meta.totalCredits}</CardContent></Card>
        <Card><CardHeader><CardTitle>Status</CardTitle></CardHeader><CardContent className="text-sm">{data.meta.totalCredits > 21 ? 'Over the 21-credit limit' : 'Within the credit limit'}{isFetching ? ' · syncing…' : ''}</CardContent></Card>
      </div>
      {drop.isError && <p role="alert" className="rounded bg-red-100 px-3 py-2 text-sm text-red-900 dark:bg-red-950 dark:text-red-200">Drop failed: {drop.error.message} (rolled back)</p>}
      {data.data.length === 0 ? (
        <p role="status" className="rounded-md border p-6 text-center text-muted-foreground">You have no registrations yet. <Link href="/courses" className="underline">Browse the catalogue</Link>.</p>
      ) : (
        <Table>
          <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Title</TableHead><TableHead>Credits</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>
            {data.data.map(r => (
              <TableRow key={r.courseCode}>
                <TableCell className="font-mono">{r.courseCode}</TableCell>
                <TableCell>{r.title}</TableCell>
                <TableCell>{r.creditHours}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="outline" aria-label={`Drop ${r.courseCode}`}
                    onClick={() => drop.mutate({ regNo, courseCode: r.courseCode })}>Drop</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
