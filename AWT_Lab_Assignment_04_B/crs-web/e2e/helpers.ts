import { expect, type APIRequestContext, type Page } from '@playwright/test';

export const API = process.env.API_URL ?? 'http://localhost:3000';

export async function login(page: Page, email: string, password = 'password123') {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/dashboard/);
}

// reset state first so the journey can run again (otherwise: ALREADY_REGISTERED)
export async function adminToken(request: APIRequestContext): Promise<string> {
  const r = await request.post(`${API}/api/auth/login`, { data: { email: 'admin@example.com', password: 'password123' } });
  return (await r.json()).accessToken;
}

export async function dropIfRegistered(request: APIRequestContext, regNo: string, courseCode: string) {
  const accessToken = await adminToken(request);
  await request.delete(`${API}/api/v1/students/${regNo}/registrations/${courseCode}`, {
    headers: { Authorization: `Bearer ${accessToken}` } }); // 204 or 404, both fine
}
