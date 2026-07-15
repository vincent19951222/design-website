import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'Knowledge-network baselines are approved on Windows Chromium.');

async function openNetwork(page, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/knowledge-library-network.html');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'NETWORK'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Knowledge'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
}

test('knowledge network default at 1440x900', async ({ page }) => {
  await openNetwork(page, { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('knowledge-network-default-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network default at 1280x720', async ({ page }) => {
  await openNetwork(page, { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('knowledge-network-default-1280x720.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network selected at 1440x900', async ({ page }) => {
  await openNetwork(page, { width: 1440, height: 900 });
  await page.locator('[data-network-node="metacognition"]').click();
  await expect(page).toHaveScreenshot('knowledge-network-selected-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network filtered at 1440x900', async ({ page }) => {
  await openNetwork(page, { width: 1440, height: 900 });
  await page.locator('[data-network-filter] input[value="practice"]').check();
  await expect(page).toHaveScreenshot('knowledge-network-filtered-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network list at 390x844', async ({ page }) => {
  await openNetwork(page, { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('knowledge-network-list-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network expanded list at 390x844', async ({ page }) => {
  await openNetwork(page, { width: 390, height: 844 });
  await page.locator('[data-network-filter] input[value="reflection"]').check();
  await page.locator('[data-network-list-toggle="metacognition"]').click();
  await expect(page).toHaveScreenshot('knowledge-network-list-expanded-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
