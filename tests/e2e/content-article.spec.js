import { expect, test } from '@playwright/test';

test('opens Domain Basics as a real static article', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Domain Basics');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block]')).toHaveCount(11);
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});

test('keeps unfinished previous and next article boundaries honest', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.locator('[data-article-previous]')).toContainText('Start of series');
  await expect(page.locator('[data-article-previous]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-article-next]')).toContainText('Deployment Notes');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('aria-disabled', 'true');
});

test('keeps article internal and external link semantics explicit', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  const external = page.locator('.content-link-list a[href^="https://"]');
  await expect(external).toHaveAttribute('target', '_blank');
  await expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('.content-demo__link')).toHaveAttribute('href', '/infinite-canvas.html');
});
