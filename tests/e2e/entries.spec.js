import { expect, test } from '@playwright/test';

test('serves the OS home at the root entry', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Learning OS Home');
  await expect(page.getByTestId('home-experience')).toBeVisible();
});

test('keeps the infinite canvas available at its standalone entry', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await expect(page).toHaveTitle('Infinite Canvas Learning Lab');
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
});

test('keeps the Works portfolio available at its standalone entry', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page).toHaveTitle('Learning Portfolio');
  await expect(page.getByTestId('works-page')).toBeVisible();
});
