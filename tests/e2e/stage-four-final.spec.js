import { expect, test } from '@playwright/test';
import { STAGE_FOUR_ENTRIES } from '../../scripts/stage-four-entry-manifest.mjs';

async function expectMetadata(page, entry) {
  await expect(page).toHaveTitle(entry.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', entry.description);
  await expect(page.locator('link[rel~="icon"]')).toHaveAttribute('href', entry.favicon);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', entry.title);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', entry.description);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', entry.ogImage);
}

async function expectNoOverflow(page) {
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
}

for (const entry of STAGE_FOUR_ENTRIES) {
  test('final entry contract: ' + entry.id, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      const response = await page.goto(entry.localRoute);
      expect(response?.ok()).toBe(true);
      await expect(page.locator(entry.readySelector)).toBeVisible();
      await expectMetadata(page, entry);
      await expectNoOverflow(page);
    }
    if (entry.requiresBackToWorks) {
      const back = page.locator('[data-back-to-works]').first();
      await expect(back).toBeVisible();
      await expect(back).toHaveAttribute('href', '/#works');
      expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await back.click();
      await expect(page).toHaveURL(/\/#works$/);
      await expect(page.getByTestId('works-page')).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(entry.localRoute.replaceAll('/', '\\/') + '$'));
      await expect(page.locator(entry.readySelector)).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}
