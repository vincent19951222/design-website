import { expect, test } from '@playwright/test';

test('focuses a layer by centering its card and selecting it', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const expected = await page.evaluate(() => {
    const workspace = window.__canvasApp.getState();
    const card = workspace.cards.find((item) => item.id === 'card-quote');
    const rect = document
      .querySelector('[data-testid="canvas-viewport"]')
      .getBoundingClientRect();
    return {
      panX: rect.width / 2 - (card.x + card.width / 2) * workspace.viewport.zoom,
      panY: rect.height / 2 - (card.y + card.height / 2) * workspace.viewport.zoom,
    };
  });
  await page
    .locator('[data-layer-id="card-quote"] [data-layer-focus]')
    .click();
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.panX).toBeCloseTo(expected.panX, 5);
  expect(after.panY).toBeCloseTo(expected.panY, 5);
  await expect(page.locator('.canvas-card[data-card-id="card-quote"]')).toHaveClass(
    /is-selected/,
  );
});

test('renames a layer by editing its name', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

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
  await page.goto('/infinite-canvas.html');

  const minimap = page.getByTestId('minimap');
  const box = await minimap.boundingBox();
  const expected = await page.evaluate(({ offsetX, offsetY }) => {
    const workspace = window.__canvasApp.getState();
    const minimapElement = document.querySelector('[data-testid="minimap"]');
    const viewport = document.querySelector('[data-testid="canvas-viewport"]');
    const bounds = JSON.parse(minimapElement.dataset.bounds);
    const worldX =
      bounds.left +
      ((offsetX - minimapElement.clientLeft) / minimapElement.clientWidth) * bounds.width;
    const worldY =
      bounds.top +
      ((offsetY - minimapElement.clientTop) / minimapElement.clientHeight) * bounds.height;
    return {
      panX: viewport.clientWidth / 2 - worldX * workspace.viewport.zoom,
      panY: viewport.clientHeight / 2 - worldY * workspace.viewport.zoom,
    };
  }, { offsetX: 24, offsetY: 24 });
  await page.mouse.click(box.x + 24, box.y + 24);
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);

  expect(after.panX).toBeCloseTo(expected.panX, 5);
  expect(after.panY).toBeCloseTo(expected.panY, 5);
});

test('updates the minimap viewport when the canvas resizes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/infinite-canvas.html');

  const measure = () =>
    page.evaluate(() => {
      const workspace = window.__canvasApp.getState();
      const minimap = document.querySelector('[data-testid="minimap"]');
      const viewport = document.querySelector('[data-testid="canvas-viewport"]');
      const minimapViewport = document.querySelector('[data-minimap-viewport]');
      const bounds = JSON.parse(minimap.dataset.bounds);
      return {
        width: Number.parseFloat(minimapViewport.style.width),
        height: Number.parseFloat(minimapViewport.style.height),
        expectedWidth:
          ((viewport.clientWidth / workspace.viewport.zoom) / bounds.width) *
          minimap.clientWidth,
        expectedHeight:
          ((viewport.clientHeight / workspace.viewport.zoom) / bounds.height) *
          minimap.clientHeight,
      };
    });

  const before = await measure();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect
    .poll(async () => (await measure()).width)
    .not.toBeCloseTo(before.width, 5);
  const after = await measure();

  expect(after.width).toBeCloseTo(after.expectedWidth, 3);
  expect(after.height).toBeCloseTo(after.expectedHeight, 3);
});

test('does not traverse minimap cards during high-frequency panning', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await page.evaluate(() => {
    const cards = document.querySelector('[data-minimap-cards]');
    const querySelectorAll = cards.querySelectorAll.bind(cards);
    window.__minimapDotBefore = cards.querySelector('[data-card-id="card-welcome"]');
    window.__minimapTraversalCount = 0;
    cards.querySelectorAll = (...args) => {
      window.__minimapTraversalCount += 1;
      return querySelectorAll(...args);
    };
  });
  await page.waitForTimeout(50);
  await page.evaluate(() => {
    window.__minimapTraversalCount = 0;
  });

  await page.mouse.move(900, 600);
  await page.mouse.down();
  for (let step = 1; step <= 8; step += 1) {
    await page.mouse.move(900 + step * 8, 600 + step * 5);
  }
  await page.mouse.up();

  const result = await page.evaluate(() => ({
    traversalCount: window.__minimapTraversalCount,
    dotPreserved:
      window.__minimapDotBefore ===
      document.querySelector(
        '[data-minimap-cards] [data-card-id="card-welcome"]',
      ),
  }));
  expect(result.traversalCount).toBe(0);
  expect(result.dotPreserved).toBe(true);
});
