// Lab 10 Task 2 (sidebar never remounts) and Lab 12 Task 3 (admin-only roles, three gates)
import { test, expect } from '@playwright/test';
import { API, login } from './helpers';

test('the admin sidebar keeps its state across nested navigation (no remount)', async ({ page }) => {
  await login(page, 'admin@example.com');
  await page.goto('/admin');
  await page.getByLabel(/scratch notes/i).fill('do not lose me');
  await expect(page.getByTestId('mount-count')).toHaveText('1');
  const stamp = await page.getByTestId('sidebar-mounted').textContent();
  const admin = page.getByRole('navigation', { name: 'Admin' });
  for (const link of ['Reports', 'Users', 'Roles', 'Overview']) {
    await admin.getByRole('link', { name: link }).click();
    if (link === 'Reports') {
      await page.getByRole('navigation', { name: 'Reports' }).getByRole('link', { name: 'By department' }).click();
      await expect(page).toHaveURL(/\/admin\/reports\/departments$/);
    }
  }
  await expect(page.getByLabel(/scratch notes/i)).toHaveValue('do not lose me');
  await expect(page.getByTestId('mount-count')).toHaveText('1');
  await expect(page.getByTestId('sidebar-mounted')).toHaveText(stamp!);
});

test('admin changes a role; a student is refused at every gate', async ({ page, browser, request }) => {
  await login(page, 'admin@example.com');
  await page.goto('/admin/roles');
  const select = page.getByLabel('Role for Ali Hassan');
  await select.selectOption('teacher');
  await expect(page.getByRole('status')).toContainText('Ali Hassan is now teacher');
  await select.selectOption('student');
  await expect(page.getByRole('status')).toContainText('Ali Hassan is now student');

  // gate 1 (middleware) and gate 2 (server check): a student is sent to /login
  const student = await (await browser.newContext()).newPage();
  await login(student, 'zain@example.com');
  await student.goto('/admin/roles');
  await expect(student).toHaveURL(/\/login/);

  // gate 3 (API): the student's own token is rejected
  const r = await request.post(`${API}/api/auth/login`, { data: { email: 'zain@example.com', password: 'password123' } });
  const { accessToken } = await r.json();
  const users = await request.get(`${API}/api/v1/users`, { headers: { Authorization: `Bearer ${accessToken}` } });
  expect(users.status()).toBe(403);
});

test('logged out, /dashboard redirects to /login', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?callbackUrl=/);
});
