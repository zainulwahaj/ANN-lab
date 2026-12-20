import Link from 'next/link';
export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-lg p-10 text-center">
      <h1 className="text-2xl font-semibold">404: nothing here</h1>
      <p className="mt-2 text-muted-foreground">The page or course you asked for does not exist.</p>
      <Link href="/courses" className="mt-4 inline-block underline">Back to the catalogue</Link>
    </main>
  );
}
