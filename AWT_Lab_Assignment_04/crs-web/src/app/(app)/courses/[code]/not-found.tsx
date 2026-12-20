import Link from 'next/link';
export default function CourseNotFound() {
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">404: course not found</h1>
      <p className="text-muted-foreground">No course has that code.</p>
      <Link href="/courses" className="underline">Back to the catalogue</Link>
    </div>
  );
}
