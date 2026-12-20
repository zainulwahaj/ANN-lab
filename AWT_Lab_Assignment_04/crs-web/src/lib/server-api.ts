import 'server-only';
import { auth } from '@/auth';
import type { Course } from './api';

export async function adminFetch<T>(path: string): Promise<T> {
  const session = await auth();
  const res = await fetch(`${process.env.API_URL}${path}`, {
    headers: { Authorization: `Bearer ${session?.accessToken}` }, cache: 'no-store' });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json() as Promise<T>;
}

export async function allCourses(): Promise<Course[]> {
  const res = await fetch(`${process.env.API_URL}/api/v1/courses?limit=100`, { next: { tags: ['courses'], revalidate: 30 } });
  if (!res.ok) throw new Error(`API ${res.status}`);
  return (await res.json()).data;
}
