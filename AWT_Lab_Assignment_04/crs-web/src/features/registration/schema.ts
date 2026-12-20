import { z } from 'zod';

export const registrationSchema = z.object({
  regNo: z.string().trim().regex(/^(FA|SP)\d{2}-(BCS|BSE|BAI|BDS)-\d{3}$/, 'Format: FA23-BCS-045'),
  courseCode: z.string().trim().toUpperCase().regex(/^[A-Z]{3}\d{3}$/, 'Format: CSC337'),
  semester: z.number({ message: 'Semester 1–8' }).int().min(1, 'Semester 1–8').max(8, 'Semester 1–8'),
});
export type RegistrationInput = z.infer<typeof registrationSchema>;

export type ActionState = {
  status: 'idle' | 'success' | 'error';
  message: string;
  fieldErrors?: Partial<Record<keyof RegistrationInput, string>>;
  at?: number;
};
export const initialActionState: ActionState = { status: 'idle', message: '' };
