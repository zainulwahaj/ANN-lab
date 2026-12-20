// Lab 11 Task 3: dark mode must pass contrast checks in BOTH themes (axe-core, WCAG 2 AA)
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { login } from './helpers';

const pages = ['/courses', '/courses/CSC337', '/dashboard', '/register', '/profile', '/admin', '/admin/reports', '/admin/roles'];

for (const theme of ['light', 'dark'] as const) {
  test(`no contrast or a11y violations in ${theme} mode`, async ({ page }) => {
    await page.addInitScript(t => localStorage.setItem('theme', t), theme); // next-themes storage key
    await login(page, 'admin@example.com');
    for (const path of pages) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('html')).toHaveClass(new RegExp(theme === 'dark' ? 'dark' : 'light'));
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const contrast = results.violations.filter(v => v.id === 'color-contrast');
      console.log(`${theme.padEnd(5)} ${path.padEnd(16)} passes=${results.passes.length} violations=${results.violations.length} contrast=${contrast.reduce((n, v) => n + v.nodes.length, 0)}`);
      expect(results.violations, JSON.stringify(results.violations.map(v => [v.id, v.nodes.map(n => n.target)]), null, 1)).toEqual([]);
    }
  });
}
