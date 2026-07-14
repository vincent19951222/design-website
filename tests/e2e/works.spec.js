import { expect, test } from '@playwright/test';

test('renders the complete standalone Works index from data', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Make, observe');
  await expect(page.locator('[data-workflow-column]')).toHaveCount(3);
  await expect(page.locator('[data-works-dimension]')).toHaveCount(4);
  await expect(page.locator('[data-work-item]')).toHaveCount(14);
  await expect(page.locator('[data-work-item-kind="placeholder"]').first()).toContainText('整理中');
});

test('uses honest internal, external, and placeholder link semantics', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page.locator('[data-work-item="infinite-canvas"]'))
    .toHaveAttribute('href', '/infinite-canvas.html');
  await expect(page.locator('[data-work-item="learning-reference"]'))
    .toHaveAttribute('target', '_blank');
  await expect(page.locator('[data-work-item="learning-reference"]'))
    .toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('[data-work-item="domain-basics"]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-work-item="domain-basics"]')).toContainText('整理中');
});
