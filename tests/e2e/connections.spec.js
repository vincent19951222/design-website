import { expect, test } from '@playwright/test';

test('connects two cards and updates the path when a card moves', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="basic"]').click();

  const newCardId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  const newCard = page.locator(`.canvas-card[data-card-id="${newCardId}"]`);
  const source = page.locator('.canvas-card[data-card-id="card-quote"]');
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
  await page.goto('/infinite-canvas.html');

  const path = page.locator('[data-connection-id="connection-welcome"]');
  const point = await path.evaluate((element) => {
    const local = element.getPointAtLength(element.getTotalLength() / 2);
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

test('consumes card clicks while connecting', async ({ page }) => {
  const dialogs = [];
  page.on('dialog', async (dialog) => {
    dialogs.push(dialog.message());
    await dialog.dismiss();
  });
  await page.goto('/infinite-canvas.html');
  await page.locator('[data-action="connect"]').click();

  await page
    .locator('[data-card-id="card-welcome"] [data-card-action="delete"]')
    .click();

  expect(dialogs).toEqual([]);
  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toHaveCount(1);
  await expect(page.locator('[data-connection-id="connection-welcome"]')).toHaveCount(1);
  expect(
    await page.evaluate(() => ({
      hasCard: window.__canvasApp
        .getState()
        .cards.some((card) => card.id === 'card-welcome'),
      hasConnection: window.__canvasApp
        .getState()
        .connections.some((connection) => connection.id === 'connection-welcome'),
    })),
  ).toEqual({ hasCard: true, hasConnection: true });
});

test('keeps the active connection gesture isolated to its pointer', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="basic"]').click();
  const newCardId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  const sourceBox = await page
    .locator('.canvas-card[data-card-id="card-quote"]')
    .boundingBox();
  const targetBox = await page
    .locator(`.canvas-card[data-card-id="${newCardId}"]`)
    .boundingBox();
  const otherBox = await page
    .locator('.canvas-card[data-card-id="card-welcome"]')
    .boundingBox();

  await page.locator('[data-action="connect"]').click();
  await page.mouse.move(
    sourceBox.x + sourceBox.width / 2,
    sourceBox.y + sourceBox.height / 2,
  );
  await page.mouse.down();
  await expect(page.locator('.connection.temporary')).toHaveCount(1);

  await page.evaluate(() => {
    window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 999 }));
  });
  await expect(page.locator('.connection.temporary')).toHaveCount(1);

  await page.evaluate(({ x, y }) => {
    document
      .elementFromPoint(x, y)
      .dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          cancelable: true,
          pointerId: 999,
          button: 0,
          clientX: x,
          clientY: y,
        }),
      );
  }, {
    x: otherBox.x + otherBox.width / 2,
    y: otherBox.y + otherBox.height / 2,
  });

  await page.mouse.move(
    targetBox.x + targetBox.width / 2,
    targetBox.y + targetBox.height / 2,
  );
  await page.mouse.up();

  await expect(page.locator('.connection.temporary')).toHaveCount(0);
  await expect(page.locator('[data-connection-id]')).toHaveCount(2);
  expect(
    await page.evaluate((targetId) =>
      window.__canvasApp.getState().connections.some(
        (connection) => connection.from === 'card-quote' && connection.to === targetId,
      ),
    newCardId),
  ).toBe(true);
});

test('selects a connection through its wide hit target', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const clickPoint = await page
    .locator('[data-connection-id="connection-welcome"]')
    .evaluate((path) => {
      const length = path.getTotalLength();
      const point = path.getPointAtLength(length / 2);
      const before = path.getPointAtLength(length / 2 - 1);
      const after = path.getPointAtLength(length / 2 + 1);
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      const magnitude = Math.hypot(dx, dy);
      const offset = new DOMPoint(
        point.x + (-dy / magnitude) * 5,
        point.y + (dx / magnitude) * 5,
      ).matrixTransform(path.getScreenCTM());
      return { x: offset.x, y: offset.y };
    });
  expect(
    await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.getAttribute('data-connection-hit-id'),
      clickPoint,
    ),
  ).toBe('connection-welcome');
  await page.mouse.click(clickPoint.x, clickPoint.y);

  expect(await page.evaluate(() => window.__canvasApp.getSelection())).toEqual({
    type: 'connection',
    id: 'connection-welcome',
  });
});
