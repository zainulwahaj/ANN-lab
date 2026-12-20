// Lab 13 Task 1: two component tests (behaviour, queried by role/text, not CSS classes)
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CourseRow from './CourseRow';

const inTable = (ui: React.ReactNode) => render(<table><tbody>{ui}</tbody></table>);

test('shows seats left and disables Register when full', () => {
  inTable(<CourseRow code="CSC337" title="Advanced Web" enrolled={40} capacity={40} onRegister={jest.fn()} />);
  expect(screen.getByText('0 seats left')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /register/i })).toBeDisabled();
});

test('an open course can be registered and passes its code to onRegister', async () => {
  const onRegister = jest.fn();
  const user = userEvent.setup();
  inTable(<CourseRow code="CSC336" title="Web Technologies" enrolled={12} capacity={40} onRegister={onRegister} />);
  expect(screen.getByText('28 seats left')).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: /register for csc336/i }));
  expect(onRegister).toHaveBeenCalledWith('CSC336');
});
