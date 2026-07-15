import { expect, test } from '@playwright/test';

test('opens Interface Archive V1 with shared history navigation', async ({ page }) => {
  await page.goto('/interface-archive-v1.html');
  await expect(page).toHaveTitle('Interface Archive V1 — Learning Portfolio');
  await expect(page.getByTestId('history-page')).toHaveClass(/history-page--archive-v1/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A practice before the system.');
  await expect(page.locator('[data-history-version="01"]')).toBeVisible();
  await expect(page.locator('[data-history-practice]')).toHaveCount(3);
  await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText('Archive 01');
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  await expect(page.locator('button, input, select, textarea')).toHaveCount(0);
});

test('opens Interface Archive V2 as a distinct static system composition', async ({ page }) => {
  await page.goto('/interface-archive-v2.html');
  await expect(page).toHaveTitle('Interface Archive V2 — Learning Portfolio');
  await expect(page.getByTestId('history-page')).toHaveClass(/history-page--archive-v2/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A clearer system for unfinished work.');
  await expect(page.locator('[data-history-version="02"]')).toBeVisible();
  await expect(page.locator('[data-system-rail]')).toHaveCount(3);
  await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText('Archive 02');
  await expect(page.locator('button, input, select, textarea')).toHaveCount(0);
});
