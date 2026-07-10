import { expect, test } from '@playwright/test';

test('pans the canvas by the pointer drag distance', async ({ page }) => {
  await page.goto('/');

  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page.mouse.move(900, 600);
  await page.mouse.down();
  await page.mouse.move(960, 640);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.panX - before.panX).toBeCloseTo(60, 0);
  expect(after.panY - before.panY).toBeCloseTo(40, 0);
});

test('zooms toward the pointer with the mouse wheel', async ({ page }) => {
  await page.goto('/');

  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page.mouse.move(800, 420);
  await page.mouse.wheel(0, -220);
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.zoom).toBeGreaterThan(before.zoom);
  expect(after.panX).not.toBe(before.panX);
  await expect(page.locator('[data-zoom-label]')).toHaveText(`${Math.round(after.zoom * 100)}%`);
});

test('supports zoom in and fit viewport controls', async ({ page }) => {
  await page.goto('/');

  await page.locator('[data-action="zoom-in"][aria-label]').click();
  const zoomed = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(zoomed).toBeGreaterThan(0.85);

  await page.locator('[data-action="zoom-fit"][aria-label]').click();
  const fitted = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(fitted).toBeGreaterThanOrEqual(0.15);
  expect(fitted).toBeLessThanOrEqual(1);
});
