// extra: Lab 11 Task 2 server-error mapping onto a field
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ProfileForm from './ProfileForm';

test('maps a server EMAIL_TAKEN error onto the email field', async () => {
  const onSave = jest.fn().mockResolvedValue({ ok: false, message: 'EMAIL_TAKEN: Email is already used by another account',
    fieldErrors: { email: 'This email is already in use' } });
  const user = userEvent.setup();
  render(<ProfileForm defaults={{ name: 'Zain Ul Wahaj', email: 'zain@example.com', semester: 7 }} onSave={onSave} />);
  await user.clear(screen.getByLabelText(/email/i));
  await user.type(screen.getByLabelText(/email/i), 'ali@example.com');
  await user.click(screen.getByRole('button', { name: /save profile/i }));
  expect(await screen.findByText('This email is already in use')).toBeInTheDocument();
  expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('client-side zod errors block the request', async () => {
  const onSave = jest.fn();
  const user = userEvent.setup();
  render(<ProfileForm defaults={{ name: '', email: 'not-an-email', semester: 9 }} onSave={onSave} />);
  await user.click(screen.getByRole('button', { name: /save profile/i }));
  expect(await screen.findByText(/at least 2 characters/i)).toBeInTheDocument();
  expect(screen.getByText(/valid email/i)).toBeInTheDocument();
  expect(screen.getByText(/semester 1–8/i)).toBeInTheDocument();
  expect(onSave).not.toHaveBeenCalled();
});
