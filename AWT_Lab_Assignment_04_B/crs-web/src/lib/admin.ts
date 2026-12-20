import 'server-only';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';

// gate 2 of 3: re-check the role on the server, whatever the middleware did
export async function requireAdmin() {
  const session = await auth();
  if (session?.user.role !== 'admin') redirect('/login?callbackUrl=/admin');
  return session;
}
