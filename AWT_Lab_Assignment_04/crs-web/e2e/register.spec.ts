// Lab 13 Task 2: the end-to-end journey plus the wrong-password test
import { test, expect } from '@playwright/test';
import { dropIfRegistered, login } from './helpers';

test.beforeEach(async ({ request }) => { await dropIfRegistered(request, 'FA23-BAI-058', 'CSC336'); });

test('student signs in and registers for a course', async ({ page }) => {
  await login(page, 'zain@example.com');
  await page.goto('/courses');
  await page.getByRole('row', { name: /CSC336/ }).getByRole('button', { name: /register/i }).click();
  await expect(page.getByRole('status')).toContainText(/registered/i);
  await page.goto('/dashboard');
  await expect(page.getByRole('row', { name: /CSC336/ })).toBeVisible();
});

test('login with a wrong password shows an error and stays on /login', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('zain@example.com');
  await page.getByLabel('Password').fill('wrong-password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('#main').getByRole('alert')).toHaveText('Invalid email or password');
  await expect(page).toHaveURL(/\/login/);
});
