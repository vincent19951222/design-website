import { expect, test } from '@playwright/test';

test('connects two cards and updates the path when a card moves', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="basic"]').click();

  const newCardId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  const newCard = page.locator(`[data-card-id="${newCardId}"]`);
  const source = page.locator('[data-card-id="card-quote"]');
  const sourceBox = await source.boundingBox();
  const targetBox = await newCard.boundingBox();

  await page.locator('[data-action="connect"]').click();
  await expect(page.locator('[data-action="connect"]')).toHaveClass(/is-active/);
  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
  );
  await page.mouse.up();

  await expect(page.locator('[data-connection-id]')).toHaveCount(2);
  const created = await page.evaluate(() => {
    const connection = window.__canvasApp
      .getState()
      .connections.find((item) => item.id !== 'connection-welcome');
    return {
      connection,
      path: document
        .querySelector(`[data-connection-id="${connection.id}"]`)
        .getAttribute('d'),
    };
  });
  expect(created.connection).toMatchObject({
    from: 'card-quote',
    to: newCardId,
    color: 'blue',
  });

  await page.locator('[data-action="connect"]').click();
  await expect(page.locator('[data-action="connect"]')).not.toHaveClass(/is-active/);
  const toolbar = newCard.locator('.card-toolbar');
  const toolbarBox = await toolbar.boundingBox();
  await page.mouse.move(toolbarBox.x + 40, toolbarBox.y + 15);
  await page.mouse.down();
  await page.mouse.move(toolbarBox.x + 110, toolbarBox.y + 55);
  await page.mouse.up();

  const movedPath = await page
    .locator(`[data-connection-id="${created.connection.id}"]`)
    .getAttribute('d');
  expect(movedPath).not.toBe(created.path);
});

test('selects and deletes a connection', async ({ page }) => {
  await page.goto('/');

  const path = page.locator('[data-connection-id="connection-welcome"]');
  const point = await path.evaluate((element) => {
    const local = element.getPointAtLength(4);
    const screen = new DOMPoint(local.x, local.y).matrixTransform(element.getScreenCTM());
    return { x: screen.x, y: screen.y };
  });
  await page.mouse.click(point.x, point.y);
  await expect(path).toHaveClass(/is-selected/);
  expect(await page.evaluate(() => window.__canvasApp.getSelection())).toEqual({
    type: 'connection',
    id: 'connection-welcome',
  });

  await page.keyboard.press('Delete');

  await expect(path).toHaveCount(0);
  expect(
    await page.evaluate(() =>
      window.__canvasApp
        .getState()
        .connections.some((connection) => connection.id === 'connection-welcome'),
    ),
  ).toBe(false);
  expect(await page.evaluate(() => window.__canvasApp.getSelection())).toBeNull();
});
