import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60, 'Name is too long'),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  semester: z.number({ message: 'Semester 1–8' }).int('Semester 1–8').min(1, 'Semester 1–8').max(8, 'Semester 1–8'),
});
export type ProfileInput = z.infer<typeof profileSchema>;
export type ProfileResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Partial<Record<keyof ProfileInput, string>> };
