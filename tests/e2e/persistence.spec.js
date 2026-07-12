import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
});

test('undo restores a deleted card and its related connection', async ({ page }) => {
  page.once('dialog', (dialog) => dialog.accept());
  await page.locator('[data-card-id="card-welcome"] .card-toolbar').click();
  await page.keyboard.press('Delete');

  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toHaveCount(0);
  await expect(page.locator('[data-connection-id="connection-welcome"]')).toHaveCount(0);

  await page.locator('[data-action="undo"]').click();

  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toHaveCount(1);
  await expect(page.locator('[data-connection-id="connection-welcome"]')).toHaveCount(1);
});

test('undo restores movement resize edit and visibility fields', async ({ page }) => {
  const original = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );

  const toolbar = page.locator('[data-card-id="card-welcome"] .card-toolbar');
  let box = await toolbar.boundingBox();
  await page.mouse.move(box.x + 40, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 100, box.y + 55);
  await page.mouse.up();
  await page.keyboard.press('Control+z');

  let restored = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(restored).toMatchObject({ x: original.x, y: original.y, zIndex: original.zIndex });

  const handle = page.locator('[data-card-id="card-welcome"] [data-resize-handle]');
  box = await handle.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 70, box.y + box.height / 2 + 45);
  await page.mouse.up();
  await page.keyboard.press('Control+z');

  restored = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(restored).toMatchObject({ width: original.width, height: original.height });

  const title = page.locator('[data-card-id="card-welcome"] [data-field="title"]');
  await title.dblclick();
  await title.fill('撤销后的标题');
  await title.press('Escape');
  await page.keyboard.press('Control+z');

  restored = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(restored.content.title).toBe(original.content.title);

  await page
    .locator('[data-layer-id="card-welcome"] [data-layer-action="visibility"]')
    .click();
  await page.keyboard.press('Control+z');

  restored = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome'),
  );
  expect(restored.hidden).toBe(original.hidden);
  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toBeVisible();
});

test('undo removes a replacement image and restores a deleted connection', async ({ page }) => {
  const path = page.locator('[data-connection-id="connection-welcome"]');
  const point = await path.evaluate((element) => {
    const local = element.getPointAtLength(element.getTotalLength() / 2);
    const screen = new DOMPoint(local.x, local.y).matrixTransform(element.getScreenCTM());
    return { x: screen.x, y: screen.y };
  });
  await page.mouse.click(point.x, point.y);
  await page.keyboard.press('Delete');
  await expect(path).toHaveCount(0);

  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-connection-id="connection-welcome"]')).toHaveCount(1);

  await page.locator('[data-action="add-card"]').click();
  await page.locator('[data-template-type="image"]').click();
  const cardId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  const card = page.locator(`.canvas-card[data-card-id="${cardId}"]`);

  await card.locator('[data-image-zone]').evaluate((zone) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#2255ff"/></svg>';
    const file = new File([svg], 'undo-image.svg', { type: 'image/svg+xml' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    zone.dispatchEvent(
      new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }),
    );
  });
  await expect(card.locator('[data-image-zone] img')).toBeVisible();

  await page.keyboard.press('Control+z');
  await expect(card).toHaveCount(1);
  await expect(card.locator('[data-image-zone] img')).toHaveCount(0);
  expect(
    await page.evaluate((id) =>
      window.__canvasApp.getState().cards.find((item) => item.id === id).content.imageDataUrl,
    cardId),
  ).toBe('');
});

test('manual save persists viewport cards and connections across reload', async ({ page }) => {
  const path = page.locator('[data-connection-id="connection-welcome"]');
  const point = await path.evaluate((element) => {
    const local = element.getPointAtLength(element.getTotalLength() / 2);
    const screen = new DOMPoint(local.x, local.y).matrixTransform(element.getScreenCTM());
    return { x: screen.x, y: screen.y };
  });
  await page.mouse.click(point.x, point.y);
  await page.keyboard.press('Delete');
  await expect(path).toHaveCount(0);

  await page
    .locator('[data-layer-id="card-quote"] [data-layer-action="visibility"]')
    .click();
  await page.mouse.move(1000, 650);
  await page.mouse.down();
  await page.mouse.move(1060, 690);
  await page.mouse.up();

  const before = await page.evaluate(() => {
    const { updatedAt, ...workspace } = window.__canvasApp.getState();
    return workspace;
  });
  await page.locator('[data-action="save"]').click();
  await expect(page.locator('.save-status')).toContainText('已保存');
  await page.reload();

  const after = await page.evaluate(() => {
    const { updatedAt, ...workspace } = window.__canvasApp.getState();
    return workspace;
  });
  expect(after).toEqual(before);
  expect(after.connections).toEqual([]);
  await expect(page.locator('.canvas-card[data-card-id="card-quote"]')).toBeHidden();
});

test('recovers seed cards and reports a corrupt archive', async ({ page }) => {
  await page.evaluate(() =>
    window.localStorage.setItem('infinite-canvas-workspace-v1', '{broken-json'),
  );
  await page.reload();

  await expect(page.locator('[data-toast]')).toContainText('存档损坏');
  await expect(page.locator('.save-status')).toContainText('尚未保存');
  await expect(page.locator('.canvas-card[data-card-id]')).toHaveCount(2);
  expect(
    await page.evaluate(() => window.__canvasApp.getState().cards.map((card) => card.id)),
  ).toEqual(['card-welcome', 'card-quote']);
  expect(
    await page.evaluate(() =>
      Object.keys(window.localStorage).filter((key) =>
        key.startsWith('infinite-canvas-workspace-v1-corrupt-'),
      ).length,
    ),
  ).toBe(1);

  await page.reload();
  await expect
    .poll(() =>
      page.evaluate(() => {
        try {
          return JSON.parse(
            window.localStorage.getItem('infinite-canvas-workspace-v1'),
          ).schemaVersion;
        } catch {
          return null;
        }
      }),
    )
    .toBe(1);
  expect(
    await page.evaluate(() =>
      Object.keys(window.localStorage).filter((key) =>
        key.startsWith('infinite-canvas-workspace-v1-corrupt-'),
      ).length,
    ),
  ).toBe(1);
});

test('flushes a pending change when the page reloads before the debounce', async ({ page }) => {
  await page
    .locator('[data-layer-id="card-welcome"] [data-layer-action="visibility"]')
    .click();
  await expect(page.locator('.save-status')).toContainText('保存中');
  await page.reload();

  const hidden = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome').hidden,
  );
  expect(hidden).toBe(true);
  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toBeHidden();
});

test('does not overwrite an unsupported archive when its backup fails', async ({ page }) => {
  await page.addInitScript(() => {
    const nativeGetItem = Storage.prototype.getItem;
    const nativeSetItem = Storage.prototype.setItem;
    window.__nativeStorageGetItem = (key) => nativeGetItem.call(localStorage, key);
    Storage.prototype.setItem = function setItem(key, value) {
      if (String(key).startsWith('infinite-canvas-workspace-v1-unsupported-')) {
        throw new DOMException('full', 'QuotaExceededError');
      }
      return nativeSetItem.call(this, key, value);
    };
  });
  const raw = JSON.stringify({ schemaVersion: 99, future: 'preserve-me' });
  await page.evaluate(
    ({ key, value }) => window.localStorage.setItem(key, value),
    { key: 'infinite-canvas-workspace-v1', value: raw },
  );
  await page.reload();

  await expect(page.locator('[data-toast]')).toContainText('存档版本不受支持');
  await expect(page.locator('.save-status')).toContainText('尚未保存');
  await expect(page.locator('.canvas-card[data-card-id]')).toHaveCount(2);
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')));

  expect(
    await page.evaluate(
      (key) => window.__nativeStorageGetItem(key),
      'infinite-canvas-workspace-v1',
    ),
  ).toBe(raw);
});

test('automatically saves a card change after the debounce', async ({ page }) => {
  await page
    .locator('[data-layer-id="card-welcome"] [data-layer-action="visibility"]')
    .click();
  await expect(page.locator('.save-status')).toContainText('保存中');
  await expect(page.locator('.save-status')).toContainText('已保存');
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(
          window.localStorage.getItem('infinite-canvas-workspace-v1'),
        ).cards.find((card) => card.id === 'card-welcome').hidden,
      ),
    )
    .toBe(true);
  await page.reload();

  const hidden = await page.evaluate(() =>
    window.__canvasApp.getState().cards.find((card) => card.id === 'card-welcome').hidden,
  );
  expect(hidden).toBe(true);
  await expect(page.locator('.canvas-card[data-card-id="card-welcome"]')).toBeHidden();
});
