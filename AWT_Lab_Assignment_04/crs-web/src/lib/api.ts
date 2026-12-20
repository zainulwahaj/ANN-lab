// Typed access to the CRS API from server code (Labs 9-10)
export type Course = {
  code: string;
  title: string;
  department: string;
  creditHours: number;
  capacity: number;
  enrolled: number;
  instructor?: string;
};
export type CoursePage = { data: Course[]; meta: { page: number; limit: number; total: number; totalPages: number } };
export type ApiError = { error: { status: number; code: string; message: string; details?: { field: string; message: string }[] } };

type FetchInit = RequestInit & { next?: { revalidate?: number | false; tags?: string[] } };

const isBuild = () => process.env.NEXT_PHASE === 'phase-production-build';

export async function getCourses(init?: FetchInit): Promise<Course[]> {
  // Lab 13.4: let CI build without an API
  if (isBuild() && !process.env.API_URL) return [];
  const res = await fetch(`${process.env.API_URL}/api/v1/courses?limit=100`, init);
  if (!res.ok) throw new Error(`API responded ${res.status}`);
  return ((await res.json()) as CoursePage).data;
}

export async function getCourse(code: string, init?: FetchInit): Promise<Course | null> {
  const res = await fetch(`${process.env.API_URL}/api/v1/courses/${encodeURIComponent(code)}`, init);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API responded ${res.status}`);
  return ((await res.json()) as { data: Course }).data;
}

export const seatsLeft = (c: Pick<Course, 'capacity' | 'enrolled'>) => Math.max(0, c.capacity - c.enrolled);
