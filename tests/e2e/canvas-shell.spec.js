import { expect, test } from '@playwright/test';

test('renders the seeded infinite canvas shell', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('button', { name: '新建卡片' })).toBeVisible();
  await expect(page.getByRole('button', { name: '连线模式' })).toBeVisible();
  await expect(page.getByRole('button', { name: '撤销' })).toBeVisible();
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
  await expect(page.getByTestId('layer-list')).toBeVisible();
  await expect(page.getByTestId('minimap')).toBeVisible();
  await expect(page.locator('.canvas-card')).toHaveCount(2);
});

test('opens all six card templates from the add card button', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: '新建卡片' }).click();

  await expect(page.locator('[data-template-type]')).toHaveCount(6);
});
