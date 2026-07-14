import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'Dashboard baselines are approved on Windows Chromium.');

async function openDashboard(page, routeId, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/' + (routeId === 'local-tool-builder' ? 'tools' : 'dashboards') + '/' + (
    routeId === 'personal-learning-dashboard' ? 'personal-learning' : routeId
  ) + '/');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'APP'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Learning'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, font.name + ' should load').toBe(true));
  await page.locator('img').evaluateAll((images) => Promise.all(images.map(async (img) => {
    try { await img.decode(); } catch { /* E2E exposes actual image failures. */ }
  })));
}

test('Learning System default at 1440x900', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('learning-system-default-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System workflow at 1440x900', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 1440, height: 900 });
  await page.locator('[data-workflow-continue]').click();
  await page.locator('[data-workflow-continue]').click();
  await expect(page).toHaveScreenshot('learning-system-workflow-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System default at 1280x720', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('learning-system-default-1280x720.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System default at 390x844', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('learning-system-default-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System workflow at 390x844', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 390, height: 844 });
  await page.locator('[data-workflow-step="practice"]').click();
  await expect(page).toHaveScreenshot('learning-system-workflow-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
