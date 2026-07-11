import { expect, test } from '@playwright/test';

test('focuses a layer by centering its card and selecting it', async ({ page }) => {
  await page.goto('/');

  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page
    .locator('[data-layer-id="card-quote"] [data-layer-focus]')
    .click();
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.panX).not.toBe(before.panX);
  expect(after.panY).not.toBe(before.panY);
  await expect(page.locator('.canvas-card[data-card-id="card-quote"]')).toHaveClass(
    /is-selected/,
  );
});

test('renames a layer by editing its name', async ({ page }) => {
  await page.goto('/');

  const name = page.locator(
    '[data-layer-id="card-welcome"] [data-layer-name]',
  );
  await name.dblclick();
  await name.fill('学习入口');
  await name.press('Enter');

  const card = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'),
  );
  expect(card.layerName).toBe('学习入口');
});

test('navigates by clicking the minimap', async ({ page }) => {
  await page.goto('/');

  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  const minimap = page.getByTestId('minimap');
  const box = await minimap.boundingBox();
  await page.mouse.click(box.x + 24, box.y + 24);
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.panX).not.toBe(before.panX);
  expect(after.panY).not.toBe(before.panY);
});
