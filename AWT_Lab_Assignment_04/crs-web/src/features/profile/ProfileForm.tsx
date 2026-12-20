'use client';
// Lab 11 Task 2: profile form with zod, field-level errors and server-error mapping
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { profileSchema, type ProfileInput, type ProfileResult } from './schema';

type Values = { name: string; email: string; semester: number };

export default function ProfileForm({ defaults, onSave }: {
  defaults: Partial<Values>;
  onSave: (v: ProfileInput) => Promise<ProfileResult>;
}) {
  const { register, handleSubmit, setError, clearErrors, formState: { errors, isSubmitting, isSubmitSuccessful } } =
    useForm<Values, unknown, ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: defaults });

  const onSubmit = async (v: ProfileInput) => {
    clearErrors('root');
    const r = await onSave(v);
    if (r.ok) return;
    for (const [field, message] of Object.entries(r.fieldErrors ?? {})) setError(field as keyof Values, { type: 'server', message });
    setError('root', { type: 'server', message: r.message });
    throw new Error(r.message); // keeps isSubmitSuccessful false
  };

  const field = (name: keyof Values, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, opts = {}) => (
    <div className="space-y-1">
      <Label htmlFor={`p-${name}`}>{label}</Label>
      <Input id={`p-${name}`} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `p-${name}-err` : undefined} {...extra} {...register(name, opts)} />
      {errors[name] && <p id={`p-${name}-err`} role="alert" className="text-sm text-red-700 dark:text-red-400">{errors[name]?.message}</p>}
    </div>
  );

  return (
    <form onSubmit={e => handleSubmit(onSubmit)(e).catch(() => {})} noValidate className="max-w-sm space-y-4">
      {field('name', 'Full name', { autoComplete: 'name' })}
      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
      {field('semester', 'Semester', { type: 'number', min: 1, max: 8 }, { valueAsNumber: true })}
      {errors.root && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{errors.root.message}</p>}
      {isSubmitSuccessful && !errors.root && <p role="status" className="text-sm text-green-800 dark:text-green-300">Profile saved.</p>}
      <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Save profile'}</Button>
    </form>
  );
}
