import { expect, test } from '@playwright/test';

const viewports = [
  { name: '1024x720', width: 1024, height: 720 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1440x900', width: 1440, height: 900 },
];

async function openCleanCanvas(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
}

for (const viewport of viewports) {
  test(`canvas at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await openCleanCanvas(page);

    await expect(page).toHaveScreenshot(`canvas-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: 0.005,
    });
  });
}

test('template picker at 1280x720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openCleanCanvas(page);
  await page.locator('[data-action="add-card"]').click();

  await expect(page).toHaveScreenshot('canvas-template-picker-1280x720.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.005,
  });
});
