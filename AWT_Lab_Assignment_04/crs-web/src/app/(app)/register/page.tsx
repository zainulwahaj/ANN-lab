import type { Metadata } from 'next';
import { auth } from '@/auth';
import RegistrationForm from '@/features/registration/RegistrationForm';

export const metadata: Metadata = { title: 'Register' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const session = await auth();
  const { course } = await searchParams;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Register for a course</h1>
      <p className="text-sm text-muted-foreground">Submitted through a Server Action (<code>registerCourse</code>) that validates, calls the CRS API and revalidates the <code>courses</code> tag.</p>
      <RegistrationForm defaults={{ regNo: session?.user.regNo ?? '', courseCode: course ?? '', semester: 7 }} />
    </div>
  );
}
