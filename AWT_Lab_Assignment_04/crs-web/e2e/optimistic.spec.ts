// Lab 12 Task 2: optimistic register/drop with rollback, proven with a full course and a duplicate
import { test, expect, type Page } from '@playwright/test';
import { API, adminToken, dropIfRegistered, login } from './helpers';

// hold the registration request for 1.5 s so the optimistic state is observable
async function slowRegistrations(page: Page) {
  await page.route('**/crs/api/v1/students/**', async route => {
    if (route.request().method() !== 'GET') await new Promise(r => setTimeout(r, 1500));
    await route.continue();
  });
}
const enrolment = (page: Page, code: string) => page.getByRole('row', { name: new RegExp(code) }).getByRole('cell').nth(4);

test('a full course: seat count jumps up, then snaps back with COURSE_FULL', async ({ page, request }) => {
  // a 1-seat course; the page sees it open, then another student takes the last seat (a real race)
  const admin = { Authorization: `Bearer ${await adminToken(request)}` };
  await request.delete(`${API}/api/v1/courses/RCE101`, { headers: admin });
  await request.post(`${API}/api/v1/courses`, { headers: admin,
    data: { code: 'RCE101', title: 'Race Condition Lab', department: 'CS', creditHours: 1, capacity: 1 } });
  try {
    await login(page, 'zain@example.com');
    await page.goto('/courses?department=CS');
    await expect(enrolment(page, 'RCE101')).toHaveText('0/1');
    await request.post(`${API}/api/v1/students/FA23-BCS-045/registrations`, { headers: admin, data: { courseCode: 'RCE101' } });

    await slowRegistrations(page);
    await page.route('**/crs/api/v1/courses?**', async route => { await new Promise(r => setTimeout(r, 1500)); await route.continue(); });
    await page.getByRole('row', { name: /RCE101/ }).getByRole('button', { name: /register/i }).click();
    await expect(enrolment(page, 'RCE101')).toHaveText('1/1');                 // optimistic +1
    await expect(page.locator('#main').getByRole('alert')).toContainText('COURSE_FULL');
    await expect(enrolment(page, 'RCE101')).toHaveText('0/1');                 // rolled back to the snapshot
    await expect(enrolment(page, 'RCE101')).toHaveText('1/1', { timeout: 10_000 }); // refetched server truth
    await expect(page.getByRole('row', { name: /RCE101/ }).getByRole('button')).toBeDisabled();
  } finally {
    await request.delete(`${API}/api/v1/students/FA23-BCS-045/registrations/RCE101`, { headers: admin });
    await request.delete(`${API}/api/v1/courses/RCE101`, { headers: admin });
  }
});

test('a duplicate registration: optimistic +1, then rollback with ALREADY_REGISTERED', async ({ page }) => {
  await login(page, 'zain@example.com');
  await page.goto('/courses?department=AI');
  const before = await enrolment(page, 'AIC365').textContent();
  const [n, cap] = before!.split('/').map(Number);
  await slowRegistrations(page);
  await page.getByRole('row', { name: /AIC365/ }).getByRole('button', { name: /register/i }).click();
  await expect(enrolment(page, 'AIC365')).toHaveText(`${n + 1}/${cap}`);
  await expect(page.locator('#main').getByRole('alert')).toContainText('ALREADY_REGISTERED');
  await expect(enrolment(page, 'AIC365')).toHaveText(before!);
});

test('drop is optimistic and the credit total updates', async ({ page, request }) => {
  await dropIfRegistered(request, 'FA23-BAI-058', 'CSC336');
  await login(page, 'zain@example.com');
  await page.goto('/courses');
  await page.getByRole('row', { name: /CSC336/ }).getByRole('button', { name: /register/i }).click();
  await expect(page.getByRole('status')).toContainText(/registered/i);
  await page.goto('/dashboard');
  const credits = Number(await page.getByTestId('credit-total').textContent());
  await slowRegistrations(page);
  await page.getByRole('button', { name: 'Drop CSC336' }).click();
  await expect(page.getByRole('row', { name: /CSC336/ })).toHaveCount(0);   // gone before the server answers
  await expect(page.getByTestId('credit-total')).toHaveText(String(credits - 3));
});
