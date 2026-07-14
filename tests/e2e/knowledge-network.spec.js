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
