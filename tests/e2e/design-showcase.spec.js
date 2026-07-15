import { expect, test } from '@playwright/test';

const routes = [
  ['Learning Design System', '/design-system/', 'learning-design-system'],
  ['Components Preview', '/design-system/components-preview.html', 'components-preview'],
  ['ReadMe Cards', '/design-system/readme-cards.html', 'readme-cards'],
  ['Design Skill Story', '/design-system/design-skill-story.html', 'design-skill-story'],
];

for (const [title, path, routeId] of routes) {
  test(`opens ${title} with the shared Showcase shell`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByTestId('design-showcase-page')).toBeVisible();
    await expect(page.locator('body')).toHaveAttribute('data-route-id', routeId);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('[data-showcase-group-nav] a')).toHaveCount(4);
    await expect(page.locator(`[data-showcase-group-nav] a[href="${path}"]`)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  });
}

test('keeps child navigation and browser Back as real page navigation', async ({ page }) => {
  await page.goto('/design-system/');
  await page.getByRole('link', { name: 'Components' }).click();
  await expect(page).toHaveURL(/\/design-system\/components-preview\.html$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/design-system\/$/);
});

test('renders a local error shell without console errors for an invalid route id', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/design-system/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace('data-route-id="learning-design-system"', 'data-route-id="missing"');
    await route.fulfill({ response, body });
  });
  await page.goto('/design-system/');
  await expect(page.getByRole('heading', { name: 'Design showcase unavailable' })).toBeVisible();
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  expect(errors).toEqual([]);
});

test('presents the Design System overview as a field guide', async ({ page }) => {
  await page.goto('/design-system/');
  await expect(page.locator('[data-design-principle]')).toHaveCount(4);
  await expect(page.locator('[data-token-swatch]')).toHaveCount(9);
  await expect(page.locator('[data-type-specimen]')).toHaveCount(4);
  await expect(page.locator('[data-demo-link]')).toHaveCount(3);
  await expect(page.locator('[data-demo-link="components-preview"]')).toHaveAttribute('href', '/design-system/components-preview.html');
  await expect(page.locator('[data-demo-link="readme-cards"]')).toHaveAttribute('href', '/design-system/readme-cards.html');
  await expect(page.locator('[data-demo-link="design-skill-story"]')).toHaveAttribute('href', '/design-system/design-skill-story.html');
  await expect(page.getByText('Verified in behavior, layout, and focus states.')).toBeVisible();
});
