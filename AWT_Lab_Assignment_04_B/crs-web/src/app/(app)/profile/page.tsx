import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import PageHeader from '@/components/shell/PageHeader';
import ProfileForm from '@/features/profile/ProfileForm';
import { updateProfile } from '@/features/profile/actions';

export const metadata: Metadata = { title: 'Profile' };
export const dynamic = 'force-dynamic';

type Me = { name: string; email: string; semester?: number };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.accessToken) redirect('/login?callbackUrl=/profile');
  let me: Me = { name: session.user.name ?? '', email: session.user.email ?? '' };
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/users/me`, { headers: { Authorization: `Bearer ${session.accessToken}` }, cache: 'no-store' });
    if (res.ok) me = (await res.json()).data;
  } catch { /* fall back to the session values */ }
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Account" title="Student profile"
        description="Try an email that another account uses (for example ali@example.com) to see a server error mapped onto the field." />
      <div className="max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
        <ProfileForm defaults={{ name: me.name, email: me.email, semester: me.semester ?? 1 }} onSave={updateProfile} />
      </div>
    </div>
  );
}
