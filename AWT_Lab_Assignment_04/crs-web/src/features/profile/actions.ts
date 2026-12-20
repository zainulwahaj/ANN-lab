'use server';
import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { profileSchema, type ProfileInput, type ProfileResult } from './schema';

// validated again on the server (client validation is only a courtesy), then the API validates a third time
export async function updateProfile(input: ProfileInput): Promise<ProfileResult> {
  const session = await auth();
  if (!session?.accessToken) return { ok: false, message: 'Please sign in again.' };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof ProfileInput, string>> = {};
    for (const i of parsed.error.issues) fieldErrors[i.path[0] as keyof ProfileInput] ??= i.message;
    return { ok: false, message: 'Please fix the highlighted fields.', fieldErrors };
  }
  try {
    const res = await fetch(`${process.env.API_URL}/api/v1/users/me`, {
      method: 'PATCH', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
      body: JSON.stringify(parsed.data),
    });
    if (res.ok) { revalidatePath('/profile'); return { ok: true, message: 'Profile saved.' }; }
    const body = await res.json().catch(() => null);
    const details: { field: string; message: string }[] = body?.error?.details ?? [];
    const fieldErrors: Partial<Record<keyof ProfileInput, string>> = {};
    for (const d of details) if (d.field in parsed.data) fieldErrors[d.field as keyof ProfileInput] = d.message;
    return { ok: false, message: `${body?.error?.code ?? 'ERROR'}: ${body?.error?.message ?? 'Could not save'}`, fieldErrors };
  } catch {
    return { ok: false, message: 'The CRS API is unreachable. Your changes were not saved.' };
  }
}
