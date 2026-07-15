import { expect, test } from '@playwright/test';

test('serves the OS home at the root entry', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Learning OS Home');
  await expect(page.getByTestId('home-experience')).toBeVisible();
});

test('keeps the infinite canvas available at its standalone entry', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await expect(page).toHaveTitle('Infinite Canvas Learning Lab');
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
});

test('keeps the Works portfolio available at its standalone entry', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page).toHaveTitle('Learning Portfolio');
  await expect(page.getByTestId('works-page')).toBeVisible();
});

test('keeps Learning System available at its nested entry', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  await expect(page).toHaveTitle('Learning System — Learning Portfolio');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});

test('keeps Local Tool Builder available at its nested entry', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  await expect(page).toHaveTitle('Local Tool Builder — Learning Portfolio');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});

test('keeps Personal Learning Dashboard available at its nested entry', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await expect(page).toHaveTitle('Personal Learning Dashboard — Learning Portfolio');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});

test('keeps the knowledge network available at its standalone entry', async ({ page }) => {
  await page.goto('/knowledge-library-network.html');
  await expect(page).toHaveTitle('Knowledge Library Network — Learning Portfolio');
  await expect(page.locator('[data-network-experience]')).toBeVisible();
});

for (const [title, path] of [
  ['Learning Design System — Learning Portfolio', '/design-system/'],
  ['Components Preview — Learning Portfolio', '/design-system/components-preview.html'],
  ['ReadMe Cards — Learning Portfolio', '/design-system/readme-cards.html'],
  ['Design Skill Story — Learning Portfolio', '/design-system/design-skill-story.html'],
]) {
  test(`keeps ${title} available at its static entry`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.getByTestId('design-showcase-page')).toBeVisible();
  });
}

for (const entry of [
  { path: '/interface-archive-v1.html', title: 'Interface Archive V1 — Learning Portfolio' },
  { path: '/interface-archive-v2.html', title: 'Interface Archive V2 — Learning Portfolio' },
  { path: '/hero-type-playground.html', title: 'Hero Type Playground — Learning Portfolio' },
]) {
  test(`serves ${entry.path} as a standalone history entry`, async ({ page }) => {
    await page.goto(entry.path);
    await expect(page).toHaveTitle(entry.title);
    await expect(page.getByTestId('history-page')).toBeVisible();
  });
}
