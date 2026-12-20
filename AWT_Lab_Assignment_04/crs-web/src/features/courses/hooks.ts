'use client';
// Lab 12.1: server state lives in TanStack Query, keyed by the filter
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { CoursePage } from '@/lib/api';

export const coursesKey = (department: string | null, page: number) => ['courses', { department, page }] as const;

export async function fetchCourses(department: string | null, page: number): Promise<CoursePage> {
  const qs = new URLSearchParams({ page: String(page), limit: '10', ...(department ? { department } : {}) });
  const res = await fetch(`/crs/api/v1/courses?${qs}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

export function useCourses(department: string | null, page: number) {
  return useQuery({
    queryKey: coursesKey(department, page),
    queryFn: () => fetchCourses(department, page),
    placeholderData: keepPreviousData, // keep showing the old page while the next loads
  });
}
