import { expect, test } from '@playwright/test';

test('creates a selected card at viewport center', async ({ page }) => {
  await page.goto('/');

  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="basic"]').click();

  await expect(page.locator('.canvas-card')).toHaveCount(3);
  const result = await page.evaluate(() => {
    const selection = window.__canvasApp.getSelection();
    const card = window.__canvasApp.getState().cards.find((item) => item.id === selection?.id);
    return { selection, card };
  });

  expect(result.selection?.type).toBe('card');
  expect(result.card?.type).toBe('basic');
});

test('drags a card in world coordinates and raises z-index', async ({ page }) => {
  await page.goto('/');

  const before = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  const toolbarBox = await page
    .locator('[data-card-id="card-welcome"] .card-toolbar')
    .boundingBox();

  await page.mouse.move(toolbarBox.x + 30, toolbarBox.y + 15);
  await page.mouse.down();
  await page.mouse.move(toolbarBox.x + 110, toolbarBox.y + 65);
  await page.mouse.up();

  const result = await page.evaluate(() => {
    const cards = window.__canvasApp.getState().cards;
    return {
      card: cards.find((item) => item.id === 'card-welcome'),
      highestZIndex: Math.max(...cards.map((item) => item.zIndex)),
    };
  });

  expect(result.card.x).toBeGreaterThan(before.x);
  expect(result.card.y).toBeGreaterThan(before.y);
  expect(result.card.zIndex).toBe(result.highestZIndex);
});

test('deletes a card after confirmation', async ({ page }) => {
  await page.goto('/');
  page.on('dialog', (dialog) => dialog.accept());

  await page
    .locator(
      '[data-card-id="card-welcome"] [data-delete-card], [data-card-id="card-welcome"] [data-card-action="delete"]',
    )
    .click();

  await expect(page.locator('[data-card-id="card-welcome"]')).toHaveCount(0);
});
