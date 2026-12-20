import type { Metadata } from 'next';
import { auth } from '@/auth';
import PageHeader from '@/components/shell/PageHeader';
import RegistrationForm from '@/features/registration/RegistrationForm';

export const metadata: Metadata = { title: 'Register' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const session = await auth();
  const { course } = await searchParams;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Registration" title="Register for a course"
        description={<>Submitted through a Server Action (<code>registerCourse</code>) that validates, calls the CRS API and revalidates the <code>courses</code> tag.</>} />
      <div className="max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
        <RegistrationForm defaults={{ regNo: session?.user.regNo ?? '', courseCode: course ?? '', semester: 7 }} />
      </div>
    </div>
  );
}
