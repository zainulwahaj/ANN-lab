'use server';
// Lab 10 Task 3: registerCourse Server Action. Validates input, re-checks the user, calls the CRS API,
// and revalidates by tag. A Server Action is a public POST endpoint, so nothing from the client is trusted.
import { revalidatePath, revalidateTag } from 'next/cache';
import { auth } from '@/auth';
import { registrationSchema, type ActionState } from './schema';

export async function registerCourse(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.accessToken) return { status: 'error', message: 'Please sign in first.', at: Date.now() };

  const parsed = registrationSchema.safeParse({
    regNo: String(formData.get('regNo') ?? ''),
    courseCode: String(formData.get('courseCode') ?? ''),
    semester: Number(formData.get('semester')),
  });
  if (!parsed.success) {
    const fieldErrors: ActionState['fieldErrors'] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as keyof NonNullable<ActionState['fieldErrors']>;
      fieldErrors[k] ??= issue.message;
    }
    return { status: 'error', message: 'Please fix the highlighted fields.', fieldErrors, at: Date.now() };
  }
  const { regNo, courseCode } = parsed.data;

  // a student may only register themself (the API enforces this too)
  if (session.user.role === 'student' && session.user.regNo !== regNo) {
    return { status: 'error', message: 'You can only register yourself.', fieldErrors: { regNo: `Signed in as ${session.user.regNo}` }, at: Date.now() };
  }

  let res: Response;
  try {
    res = await fetch(`${process.env.API_URL}/api/v1/students/${regNo}/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
      body: JSON.stringify({ courseCode }),
      cache: 'no-store',
    });
  } catch {
    return { status: 'error', message: 'The CRS API is unreachable. Try again later.', at: Date.now() };
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const code: string = body?.error?.code ?? `HTTP_${res.status}`;
    const map: Record<string, ActionState> = {
      COURSE_FULL: { status: 'error', message: `COURSE_FULL: ${courseCode} has no seats left.` },
      ALREADY_REGISTERED: { status: 'error', message: `ALREADY_REGISTERED: you already have ${courseCode}.` },
      NOT_FOUND: { status: 'error', message: 'NOT_FOUND', fieldErrors: { courseCode: `No course ${courseCode}` } },
      FORBIDDEN: { status: 'error', message: 'FORBIDDEN', fieldErrors: { regNo: 'Not allowed for this student' } },
      TOKEN_EXPIRED: { status: 'error', message: 'Your session expired. Sign in again.' },
    };
    return { ...(map[code] ?? { status: 'error', message: `Registration failed (${code}).` }), at: Date.now() };
  }

  revalidateTag('courses');        // every page that fetched with tags: ['courses'] (catalogue, /courses/[code])
  revalidatePath('/dashboard');
  return { status: 'success', message: `Registered ${regNo} for ${courseCode}.`, at: Date.now() };
}
