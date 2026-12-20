// Lab 13 Task 1: two form-validation tests (the Server Action is mocked: no network, no Auth.js)
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegistrationForm from './RegistrationForm';
import { registerCourse } from './actions';

jest.mock('./actions', () => ({ registerCourse: jest.fn() }));
const action = registerCourse as jest.Mock;

beforeEach(() => action.mockReset());

test('rejects a bad registration number', async () => {
  const user = userEvent.setup();
  render(<RegistrationForm />);
  await user.type(screen.getByLabelText(/registration number/i), 'bad');
  await user.click(screen.getByRole('button', { name: /register/i }));
  expect(await screen.findByText(/format: fa23-bcs-045/i)).toBeInTheDocument();
  expect(action).not.toHaveBeenCalled();
});

test('rejects an empty semester and a malformed course code', async () => {
  const user = userEvent.setup();
  render(<RegistrationForm />);
  await user.type(screen.getByLabelText(/registration number/i), 'FA23-BAI-058');
  await user.type(screen.getByLabelText(/course code/i), 'CS-337');
  await user.click(screen.getByRole('button', { name: /register/i }));
  expect(await screen.findByText(/semester 1–8/i)).toBeInTheDocument();
  expect(screen.getByText(/format: csc337/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/semester/i)).toHaveAttribute('aria-invalid', 'true');
  expect(action).not.toHaveBeenCalled();
});
