'use client';
// Lab 12 Tasks 1 & 2: registrations query + optimistic register/drop with rollback
import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import type { CoursePage } from '@/lib/api';

export type Registration = { regNo: string; courseCode: string; title: string; creditHours: number; registeredAt: string };
export type RegistrationList = { data: Registration[]; meta: { totalCredits: number; count: number } };
type Vars = { regNo: string; courseCode: string };
type Snapshot = [QueryKey, unknown][];

export const registrationsKey = (regNo: string | undefined) => ['registrations', regNo] as const;

async function apiError(res: Response) {
  const body = await res.json().catch(() => null);
  return new Error(body?.error?.code ?? `HTTP_${res.status}`); // e.g. COURSE_FULL, ALREADY_REGISTERED
}

export function useMyRegistrations() {
  const { data: session, status } = useSession();
  const regNo = session?.user.regNo;
  return useQuery({
    queryKey: registrationsKey(regNo),
    enabled: status === 'authenticated' && !!regNo,
    queryFn: async (): Promise<RegistrationList> => {
      const res = await fetch(`/crs/api/v1/students/${regNo}/registrations`, {
        headers: { Authorization: `Bearer ${session?.accessToken}` },
      });
      if (!res.ok) throw await apiError(res);
      return res.json();
    },
  });
}

function bumpCourses(qc: ReturnType<typeof useQueryClient>, courseCode: string, delta: number) {
  qc.setQueriesData<CoursePage>({ queryKey: ['courses'] }, old => old && {
    ...old, data: old.data.map(c => (c.code === courseCode ? { ...c, enrolled: c.enrolled + delta } : c)) });
}

function snapshot(qc: ReturnType<typeof useQueryClient>, regNo: string): Snapshot {
  return [...qc.getQueriesData({ queryKey: ['courses'] }), ...qc.getQueriesData({ queryKey: registrationsKey(regNo) })];
}

export function useRegister() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async ({ regNo, courseCode }: Vars): Promise<Vars> => {
      const res = await fetch(`/crs/api/v1/students/${regNo}/registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.accessToken}` },
        body: JSON.stringify({ courseCode }),
      });
      if (!res.ok) throw await apiError(res);
      return { regNo, courseCode };
    },
    onMutate: async ({ regNo, courseCode }) => {
      await qc.cancelQueries({ queryKey: ['courses'] });           // stop a refetch overwriting the optimistic value
      await qc.cancelQueries({ queryKey: registrationsKey(regNo) });
      const snap = snapshot(qc, regNo);
      bumpCourses(qc, courseCode, +1);                              // seat count rises instantly
      return { snap };
    },
    onError: (_e, _v, ctx) => ctx?.snap.forEach(([key, data]) => qc.setQueryData(key, data)), // rollback
    onSettled: (_d, _e, { regNo }) => {                             // the server is the source of truth
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: registrationsKey(regNo) });
    },
  });
}

export function useDrop() {
  const qc = useQueryClient();
  const { data: session } = useSession();
  return useMutation({
    mutationFn: async ({ regNo, courseCode }: Vars) => {
      const res = await fetch(`/crs/api/v1/students/${regNo}/registrations/${courseCode}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${session?.accessToken}` },
      });
      if (!res.ok) throw await apiError(res);
    },
    onMutate: async ({ regNo, courseCode }) => {
      await qc.cancelQueries({ queryKey: registrationsKey(regNo) });
      await qc.cancelQueries({ queryKey: ['courses'] });
      const snap = snapshot(qc, regNo);
      qc.setQueryData<RegistrationList>(registrationsKey(regNo), old => {
        if (!old) return old;
        const data = old.data.filter(r => r.courseCode !== courseCode);
        return { data, meta: { count: data.length, totalCredits: data.reduce((s, r) => s + r.creditHours, 0) } };
      });
      bumpCourses(qc, courseCode, -1);
      return { snap };
    },
    onError: (_e, _v, ctx) => ctx?.snap.forEach(([key, data]) => qc.setQueryData(key, data)),
    onSettled: (_d, _e, { regNo }) => {
      qc.invalidateQueries({ queryKey: ['courses'] });
      qc.invalidateQueries({ queryKey: registrationsKey(regNo) });
    },
  });
}
