import { expect, test } from '@playwright/test';

test('pans the canvas by the pointer drag distance', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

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
  await page.goto('/infinite-canvas.html');

  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page.mouse.move(800, 420);
  await page.mouse.wheel(0, -220);
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.zoom).toBeGreaterThan(before.zoom);
  expect(after.panX).not.toBe(before.panX);
  await expect(page.locator('[data-zoom-label]')).toHaveText(`${Math.round(after.zoom * 100)}%`);
});

test('supports zoom in and fit viewport controls', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  await page.locator('[data-action="zoom-in"][aria-label]').click();
  const zoomed = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(zoomed).toBeGreaterThan(0.85);

  await page.locator('[data-action="zoom-fit"][aria-label]').click();
  const fitted = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(fitted).toBeGreaterThanOrEqual(0.15);
  expect(fitted).toBeLessThanOrEqual(1);
});

test('keeps controller state methods out of the public API', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const publicMethods = await page.evaluate(() => Object.keys(window.__canvasApp).sort());

  expect(publicMethods).toEqual(['getSelection', 'getState', 'replaceState']);
});

test('does not pan while dragging template picker controls', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.locator('[data-action="add-card"]').click();

  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  const optionBox = await page.locator('[data-template-type]').first().boundingBox();
  await page.mouse.move(optionBox.x + optionBox.width / 2, optionBox.y + optionBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    optionBox.x + optionBox.width / 2 + 20,
    optionBox.y + optionBox.height / 2 + 10,
  );
  await page.mouse.up();

  const headingBox = await page.locator('.template-picker-heading').boundingBox();
  await page.mouse.move(headingBox.x + headingBox.width / 2, headingBox.y + headingBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    headingBox.x + headingBox.width / 2 + 20,
    headingBox.y + headingBox.height / 2 + 10,
  );
  await page.mouse.up();
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.panX).toBe(before.panX);
  expect(after.panY).toBe(before.panY);
});
