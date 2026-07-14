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
