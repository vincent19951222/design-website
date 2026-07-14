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

test('tracks sections and uses the mobile expandable TOC', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tutorials/domain-basics/');
  const toc = page.locator('[data-content-toc]');
  await expect(toc).not.toHaveAttribute('open', '');
  await toc.locator('summary').click();
  await expect(toc).toHaveAttribute('open', '');
  await toc.locator('[data-toc-link="connect-the-records"]').click();
  await expect(page).toHaveURL(/#connect-the-records$/);
  await expect(toc).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-toc-link="connect-the-records"]'))
    .toHaveAttribute('aria-current', 'location');
});

test('copies a code block once and announces success', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-copy-code]').click();
  await expect(page.locator('[data-copy-code]')).toHaveText('Copied');
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Code copied to clipboard.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('192.0.2.24');
});

test('opens an article image and restores focus after Escape', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  const trigger = page.locator('[data-content-image]').first();
  await trigger.click();
  const viewer = page.locator('[data-content-viewer]');
  await expect(viewer).toHaveAttribute('open', '');
  await expect(viewer.locator('img')).toHaveAttribute('alt', /Domain/);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();
});

test('falls back without page errors when clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-copy-code]').click();
  await expect(page.locator('[data-copy-code]')).toHaveText('Copy unavailable');
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Copy is unavailable in this browser.');
});

test('keeps the reading flow usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tutorials/domain-basics/');
  expect(await page.evaluate(() => getComputedStyle(document.body).scrollBehavior)).toBe('auto');
  await page.locator('[data-toc-link="connect-the-records"]').click();
  await expect(page).toHaveURL(/#connect-the-records$/);
});
