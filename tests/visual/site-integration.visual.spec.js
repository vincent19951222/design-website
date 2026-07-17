import { expect, test } from '@playwright/test';

test.skip(
  process.platform !== 'win32',
  'Visual baselines are approved only for bundled Chromium on Windows.',
);

async function ready(page, route, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.clear());
  await page.goto(route);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`embedded Works with active Pill at ${viewport.name}`, async ({ page }) => {
    await ready(page, '/#works', viewport);
    await expect(page.getByTestId('works-page')).toBeVisible();
    await expect(page).toHaveScreenshot(`site-works-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}

test('System loading with active Pill at 1440x900', async ({ page }) => {
  let release;
  await page.route('**/infinite-canvas.html?embed=site', async (route) => {
    await new Promise((resolve) => { release = resolve; });
    await route.continue();
  });
  await ready(page, '/#works', { width: 1440, height: 900 });
  await page.evaluate(() => window.__siteApp.navigate('system'));
  await expect(page.locator('[data-system-loading]')).toBeVisible();
  try {
    await expect(page).toHaveScreenshot('site-system-loading-1440x900.png', {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  } finally {
    release?.();
  }
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`System Canvas with active Pill at ${viewport.name}`, async ({ page }) => {
    await ready(page, '/#system', viewport);
    await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
    await page.frameLocator('[data-system-frame]').locator('[data-zoom-label]').evaluate(async () => {
      await document.fonts.ready;
    });
    await expect(page).toHaveScreenshot(`site-system-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}
