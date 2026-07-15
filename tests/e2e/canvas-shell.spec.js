import { expect, test } from '@playwright/test';

test('renders the seeded infinite canvas shell', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  await expect(page.getByRole('button', { name: '新建卡片' })).toBeVisible();
  await expect(page.getByRole('button', { name: '连线模式' })).toBeVisible();
  await expect(page.getByRole('button', { name: '撤销' })).toBeVisible();
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
  await expect(page.getByTestId('layer-list')).toBeVisible();
  await expect(page.getByTestId('minimap')).toBeVisible();
  await expect(page.locator('[data-connections-svg]')).toBeVisible();
  await expect(page.locator('[data-zoom-label]')).toHaveText('85%');
  await expect(page.locator('[data-action="zoom-fit"]')).toBeVisible();
  await expect(page.locator('.canvas-card')).toHaveCount(2);
  const backToWorks = page.locator('[data-back-to-works]');
  await expect(backToWorks).toHaveAttribute('href', '/#works');
  await expect(backToWorks).toHaveAttribute('aria-label', '返回 Works');
});

test('opens all six card templates from the add card button', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const templates = page.locator('[data-template-type]');
  await expect(templates).toHaveCount(6);
  await expect(templates.first()).toBeHidden();

  await page.getByRole('button', { name: '新建卡片' }).click();

  for (let index = 0; index < 6; index += 1) {
    await expect(templates.nth(index)).toBeVisible();
  }
});

test('keeps render element names stable and isolates app state', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const result = await page.evaluate(async () => {
    const { renderShell } = await import('/src/canvas/render.js');
    const detachedRoot = document.createElement('div');
    const elements = renderShell(detachedRoot);

    const replacement = window.__canvasApp.getState();
    replacement.cards[0].content.title = '隔离后的标题';
    window.__canvasApp.replaceState(replacement);
    replacement.cards[0].content.title = '外部再次修改';

    const firstRead = window.__canvasApp.getState();
    firstRead.cards[0].content.title = '读取结果被修改';

    return {
      hasConnectionsSvg: elements.connectionsSvg instanceof SVGElement,
      hasZoomLabel: elements.zoomLabel instanceof HTMLElement,
      storedTitle: window.__canvasApp.getState().cards[0].content.title,
      selection: window.__canvasApp.getSelection(),
    };
  });

  expect(result).toEqual({
    hasConnectionsSvg: true,
    hasZoomLabel: true,
    storedTitle: '隔离后的标题',
    selection: null,
  });
});

test('normalizes replacement geometry before rendering card styles', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const hasInjectedAttribute = await page.evaluate(() => {
    const replacement = window.__canvasApp.getState();
    replacement.cards[0].x = '0px" data-injected="yes';
    window.__canvasApp.replaceState(replacement);
    return document
      .querySelector('.canvas-card[data-card-id="card-welcome"]')
      .hasAttribute('data-injected');
  });

  expect(hasInjectedAttribute).toBe(false);
});

test('rejects replacement workspaces with an unsupported schema', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const errorMessage = await page.evaluate(() => {
    const replacement = window.__canvasApp.getState();
    replacement.schemaVersion = 999;
    try {
      window.__canvasApp.replaceState(replacement);
      return null;
    } catch (error) {
      return error.message;
    }
  });

  expect(errorMessage).toBe('Unsupported workspace schema');
});

test('renders images only from safe sources', async ({ page }) => {
  await page.goto('/infinite-canvas.html');

  const result = await page.evaluate(() => {
    const replacement = window.__canvasApp.getState();
    const card = replacement.cards[0];
    card.type = 'image';
    card.content = {
      title: '图片来源测试',
      imageDataUrl: 'javascript:alert(document.domain)',
      alt: '测试图片',
    };
    window.__canvasApp.replaceState(replacement);

    const unsafeImageCount = document.querySelectorAll(
      '[data-card-id="card-welcome"] [data-image-zone] img',
    ).length;
    const unsafePlaceholderVisible = Boolean(
      document.querySelector('[data-card-id="card-welcome"] .image-placeholder'),
    );

    const safeReplacement = window.__canvasApp.getState();
    safeReplacement.cards[0].content.imageDataUrl =
      'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
    window.__canvasApp.replaceState(safeReplacement);

    return {
      unsafeImageCount,
      unsafePlaceholderVisible,
      safeImageCount: document.querySelectorAll(
        '[data-card-id="card-welcome"] [data-image-zone] img',
      ).length,
    };
  });

  expect(result).toEqual({
    unsafeImageCount: 0,
    unsafePlaceholderVisible: true,
    safeImageCount: 1,
  });
});
