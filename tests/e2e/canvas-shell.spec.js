import { expect, test } from '@playwright/test';

test('renders the seeded infinite canvas shell', async ({ page }) => {
  await page.goto('/');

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
});

test('opens all six card templates from the add card button', async ({ page }) => {
  await page.goto('/');

  const templates = page.locator('[data-template-type]');
  await expect(templates).toHaveCount(6);
  await expect(templates.first()).toBeHidden();

  await page.getByRole('button', { name: '新建卡片' }).click();

  for (let index = 0; index < 6; index += 1) {
    await expect(templates.nth(index)).toBeVisible();
  }
});

test('keeps render element names stable and isolates app state', async ({ page }) => {
  await page.goto('/');

  const result = await page.evaluate(async () => {
    const { renderShell } = await import('/src/canvas/render.js');
    const detachedRoot = document.createElement('div');
    const elements = renderShell(detachedRoot);

    const replacement = window.__canvasApp.getState();
    replacement.cards[0].content.title = '隔离后的标题';
    window.__canvasApp.replaceState(replacement, { type: 'card', id: 'card-welcome' });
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
