'use client';
// Lab 11.3 form (react-hook-form + zod) that submits through the Lab 10 Server Action with useActionState
import { useActionState, useEffect, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { registerCourse } from './actions';
import { initialActionState, registrationSchema, type RegistrationInput } from './schema';

type FormValues = { regNo: string; courseCode: string; semester: number };

export default function RegistrationForm({ defaults }: { defaults?: Partial<FormValues> }) {
  const [state, formAction, isPending] = useActionState(registerCourse, initialActionState);
  const [, startTransition] = useTransition();
  const { register, handleSubmit, setError, formState: { errors } } =
    useForm<FormValues, unknown, RegistrationInput>({ resolver: zodResolver(registrationSchema), defaultValues: defaults });

  // map server-side errors back onto the fields (Lab 11.3)
  useEffect(() => {
    if (state.status !== 'error') return;
    for (const [field, message] of Object.entries(state.fieldErrors ?? {})) {
      setError(field as keyof FormValues, { type: 'server', message });
    }
  }, [state, setError]);

  const onSubmit = (v: RegistrationInput) => {
    const fd = new FormData();
    fd.set('regNo', v.regNo); fd.set('courseCode', v.courseCode); fd.set('semester', String(v.semester));
    startTransition(() => formAction(fd));
  };

  const field = (name: keyof FormValues, label: string, opts = {}, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : undefined} {...extra} {...register(name, opts)} />
      {errors[name] && <p id={`${name}-err`} role="alert" className="text-sm text-red-700 dark:text-red-400">{errors[name]?.message}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="max-w-sm space-y-4">
      {field('regNo', 'Registration number', {}, { placeholder: 'FA23-BAI-058' })}
      {field('courseCode', 'Course code', {}, { placeholder: 'CSC337' })}
      {field('semester', 'Semester', { valueAsNumber: true }, { type: 'number', min: 1, max: 8 })}
      {state.status === 'error' && !state.fieldErrors && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{state.message}</p>}
      {state.status === 'success' && <p role="status" className="text-sm text-green-800 dark:text-green-300">{state.message}</p>}
      <Button type="submit" disabled={isPending}>{isPending ? 'Saving…' : 'Register'}</Button>
    </form>
  );
}
