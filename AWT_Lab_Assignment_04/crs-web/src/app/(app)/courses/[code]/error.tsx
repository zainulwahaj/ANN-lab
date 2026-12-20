'use client'; // error boundaries must be client components: they use state (reset) and catch on the client
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function CourseError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div role="alert" className="space-y-3 rounded-md border border-red-300 p-4 dark:border-red-800">
      <p className="font-medium">Could not load the course.</p>
      <p className="text-sm text-muted-foreground">The CRS API did not answer. {error.digest && <>Reference: <code>{error.digest}</code></>}</p>
      <Button variant="outline" onClick={reset}>Try again</Button>
    </div>
  );
}
