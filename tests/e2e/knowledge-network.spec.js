import { expect, test } from '@playwright/test';

test('opens the standalone knowledge-network shell with approved metadata', async ({ page }) => {
  await page.goto('/knowledge-library-network.html');
  await expect(page).toHaveTitle('Knowledge Library Network — Learning Portfolio');
  await expect(page.getByRole('heading', { level: 1, name: 'Knowledge Library Network' })).toBeVisible();
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  await expect(page.locator('[data-network-filter] input[type="radio"]')).toHaveCount(5);
  await expect(page.locator('[data-network-experience]')).toBeVisible();
});

test('keeps the shell readable when route data is unavailable', async ({ page }) => {
  await page.goto('/knowledge-library-network.html');
  await page.evaluate(async () => {
    window.__knowledgeNetworkApp.destroy();
    const { createNetworkErrorPage } = await import('/src/knowledge-network/network-page.js');
    window.__knowledgeNetworkApp = createNetworkErrorPage(
      document.querySelector('#app'),
      'The knowledge-network data is unavailable.',
    );
  });
  await expect(page.getByRole('heading', { level: 1, name: 'Knowledge network unavailable' })).toBeVisible();
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});

test('renders sixteen deterministic desktop nodes and twenty edges', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-node]')).toHaveCount(16);
  await expect(page.locator('[data-network-edge]')).toHaveCount(20);
  await expect(page.locator('[data-network-inspector]')).toContainText('How to read this map');
});

test('filters a category and selects one concept into the inspector', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  await page.locator('[data-network-filter] input[value="practice"]').check();
  await expect(page.locator('[data-network-node]:visible')).toHaveCount(4);
  await expect(page.locator('[data-network-edge]:visible')).toHaveCount(4);
  await page.locator('[data-network-node="retrieval"]').click();
  await expect(page.locator('[data-network-inspector]')).toContainText('Retrieval');
  await expect(page.locator('[data-network-node="retrieval"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-network-edge].is-related')).toHaveCount(2);
});

test('uses a filtered single-expand list on mobile instead of a graph', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-stage]')).toHaveCount(0);
  await expect(page.locator('[data-network-list-item]')).toHaveCount(16);
  await page.locator('[data-network-filter] input[value="reflection"]').check();
  await expect(page.locator('[data-network-list-item]')).toHaveCount(4);
  const trigger = page.locator('[data-network-list-toggle="metacognition"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[data-network-list-detail="metacognition"]')).toContainText('Weekly Reflection');
  await page.locator('[data-network-list-toggle="synthesis"]').click();
  await expect(page.locator('[data-network-list-detail="metacognition"]')).toHaveCount(0);
});

test('pans only from graph background and Reset view restores the approved offset', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  const stage = page.locator('[data-network-stage]');
  const world = page.locator('[data-network-world]');
  const nodes = page.locator('[data-network-node]');
  const beforeCount = await nodes.count();
  const box = await stage.boundingBox();
  await page.mouse.move(box.x + 40, box.y + box.height - 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + box.height - 120, { steps: 6 });
  await page.mouse.up();
  await expect(world).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  expect(await nodes.count()).toBe(beforeCount);
  await page.locator('[data-network-reset]').click();
  await expect.poll(() => page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan)).toEqual({ x: 0, y: 0 });
});

test('node pointer input selects without starting pan and Escape restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  const node = page.locator('[data-network-node="metacognition"]');
  await node.focus();
  await page.keyboard.press('Enter');
  await expect(node).toHaveAttribute('aria-pressed', 'true');
  const panBefore = await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan);
  await node.click();
  expect(await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan)).toEqual(panBefore);
  await page.keyboard.press('Escape');
  await expect(node).toBeFocused();
  await expect(node).toHaveAttribute('aria-pressed', 'false');
});

test('switches renderers across the mobile threshold without duplicate handlers', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  await page.locator('[data-network-node="attention"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-network-list-detail="attention"]')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('[data-network-node="attention"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-network-stage]')).toHaveCount(1);
});

test('cancels an active pan when the window loses focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  const stage = page.locator('[data-network-stage]');
  const box = await stage.boundingBox();
  await page.mouse.move(box.x + 42, box.y + box.height - 42);
  await page.mouse.down();
  await page.mouse.move(box.x + 92, box.y + box.height - 72);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const cancelledAt = await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan);
  await page.mouse.move(box.x + 220, box.y + box.height - 180);
  await page.mouse.up();
  expect(await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan)).toEqual(cancelledAt);
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`has no horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/knowledge-library-network.html');
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
}

test('reports zero page and console errors in desktop, mobile, and fallback states', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await page.goto('/knowledge-library-network.html');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(async () => {
    window.__knowledgeNetworkApp.destroy();
    const { createNetworkErrorPage } = await import('/src/knowledge-network/network-page.js');
    window.__knowledgeNetworkApp = createNetworkErrorPage(
      document.querySelector('#app'),
      'The knowledge-network data is unavailable.',
    );
  });
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('falls back to the semantic list when SVG initialization is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Document.prototype.createElementNS;
    Document.prototype.createElementNS = function createElementNS(namespace, name, ...rest) {
      if (namespace === 'http://www.w3.org/2000/svg' && name === 'svg') {
        throw new Error('SVG unavailable for test');
      }
      return original.call(this, namespace, name, ...rest);
    };
  });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-experience]')).toHaveAttribute('data-network-renderer', 'list-fallback');
  await expect(page.locator('[data-network-list-item]')).toHaveCount(16);
  await expect(page.locator('[data-network-stage]')).toHaveCount(0);
});

test('removes nonessential transitions for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-world]')).toHaveCSS('transition-duration', '0s');
});
