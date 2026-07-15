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
  await page.getByRole('link', { name: 'Components', exact: true }).click();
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

test('switches component category, theme, and size independently', async ({ page }) => {
  await page.goto('/design-system/components-preview.html');
  const stage = page.locator('[data-component-stage]');
  await expect(stage).toHaveAttribute('data-preview-category', 'actions');
  await expect(stage).toHaveAttribute('data-preview-theme', 'paper');
  await expect(stage).toHaveAttribute('data-preview-size', 'comfortable');
  await page.locator('[data-control-group="category"] [data-control-value="feedback"]').click();
  await page.locator('[data-control-group="theme"] [data-control-value="ink"]').click();
  await page.locator('[data-control-group="size"] [data-control-value="compact"]').click();
  await expect(stage).toHaveAttribute('data-preview-category', 'feedback');
  await expect(stage).toHaveAttribute('data-preview-theme', 'ink');
  await expect(stage).toHaveAttribute('data-preview-size', 'compact');
  await expect(page.locator('[data-preview-component]')).toHaveCount(4);
  await expect(page.locator('[aria-live="polite"]')).toContainText('Feedback, ink theme, compact size');
});

test('uses Arrow, Home, and End for component controls', async ({ page }) => {
  await page.goto('/design-system/components-preview.html');
  const actions = page.locator('[data-control-group="category"] [data-control-value="actions"]');
  await actions.focus(); await page.keyboard.press('ArrowLeft');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'navigation');
  await page.keyboard.press('Home');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'actions');
  await page.keyboard.press('End');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'navigation');
});

test('does not reset component settings on category changes or refresh persistence', async ({ page }) => {
  await page.goto('/design-system/components-preview.html');
  await page.locator('[data-control-group="theme"] [data-control-value="ink"]').click();
  await page.locator('[data-control-group="size"] [data-control-value="compact"]').click();
  await page.locator('[data-control-group="category"] [data-control-value="inputs"]').click();
  const stage = page.locator('[data-component-stage]');
  await expect(stage).toHaveAttribute('data-preview-theme', 'ink');
  await expect(stage).toHaveAttribute('data-preview-size', 'compact');
  await page.reload();
  await expect(stage).toHaveAttribute('data-preview-category', 'actions');
  await expect(stage).toHaveAttribute('data-preview-theme', 'paper');
  await expect(stage).toHaveAttribute('data-preview-size', 'comfortable');
});
test('filters ReadMe cards and previews default, hover, and focus states', async ({ page }) => {
  await page.goto('/design-system/readme-cards.html'); await expect(page.locator('[data-readme-card]')).toHaveCount(6);
  await page.locator('[data-control-group="category"] [data-control-value="guide"]').click(); await expect(page.locator('[data-readme-card]')).toHaveCount(2); await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-card-id','field-guide');
  await page.locator('[data-control-group="state"] [data-control-value="focus"]').click(); await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-preview-state','focus'); await expect(page.locator('[data-readme-card]').nth(1)).toHaveAttribute('data-preview-state','default'); await expect(page.locator('[aria-live="polite"]')).toContainText('2 cards, focus preview');
  await page.locator('[data-control-group="category"] [data-control-value="all"]').click(); await expect(page.locator('[data-readme-card]')).toHaveCount(6); await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-preview-state','focus');
});
test('keeps real keyboard focus visible above simulated card state', async ({ page }) => { await page.goto('/design-system/readme-cards.html'); await page.locator('[data-control-group="state"] [data-control-value="hover"]').click(); const action=page.locator('[data-readme-card]').nth(1).getByRole('link'); await action.focus(); await expect(action).toBeFocused(); expect(await action.evaluate((element)=>getComputedStyle(element).outlineStyle)).not.toBe('none'); });
test('tells the Design Skill Story in the approved four-stage order', async ({ page }) => {
  await page.goto('/design-system/design-skill-story.html');
  await expect(page.locator('[data-story-stage]')).toHaveCount(4);
  expect(await page.locator('[data-story-stage]').evaluateAll((nodes)=>nodes.map((node)=>node.getAttribute('data-story-stage')))).toEqual(['observe','name','compose','verify']);
  await expect(page.locator('[data-story-anatomy]')).toBeVisible();
  await expect(page.getByRole('heading',{name:'What stays local'})).toBeVisible();
  await expect(page.locator('[data-story-next="components-preview"]')).toHaveAttribute('href','/design-system/components-preview.html');
  await expect(page.locator('[data-story-next="readme-cards"]')).toHaveAttribute('href','/design-system/readme-cards.html');
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  for (const [, path] of routes) {
    test(`keeps ${path} usable at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const targetHeights = await page.locator('[data-back-to-works]:visible, [data-demo-link]:visible, [data-story-next]:visible, [data-showcase-group-nav] a:visible, button:visible').evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().height));
      expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(40);
    });
  }
}

test('keeps core interactions usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/design-system/components-preview.html');
  await page.locator('[data-control-value="ink"]').click();
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-theme', 'ink');
  await page.goto('/design-system/readme-cards.html');
  await page.locator('[data-control-value="focus"]').click();
  await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-preview-state', 'focus');
});

test('reports zero page and console errors across Showcase routes', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  for (const [, path] of routes) await page.goto(path);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
