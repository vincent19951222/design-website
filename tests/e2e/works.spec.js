import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function openDesktop(page) {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 60000);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await page.clock.runFor(2760);
}

test('renders the complete standalone Works index from data', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Make, observe');
  await expect(page.locator('[data-workflow-column]')).toHaveCount(3);
  await expect(page.locator('[data-works-dimension]')).toHaveCount(4);
  await expect(page.locator('[data-work-item]')).toHaveCount(14);
  await expect(page.locator('[data-work-item-kind="placeholder"]').first()).toContainText('整理中');
});

test('uses honest internal, external, and placeholder link semantics', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page.locator('[data-work-item="infinite-canvas"]'))
    .toHaveAttribute('href', '/infinite-canvas.html');
  await expect(page.locator('[data-work-item="learning-reference"]'))
    .toHaveAttribute('target', '_blank');
  await expect(page.locator('[data-work-item="learning-reference"]'))
    .toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('[data-work-item="domain-basics"]'))
    .toHaveAttribute('href', '/tutorials/domain-basics/');
  await expect(page.locator('[data-work-item="deployment"]'))
    .toHaveAttribute('href', '/tutorials/deployment-notes/');
  await expect(page.locator('[data-work-item="architecture-ai"]'))
    .toHaveAttribute('href', '/tutorials/architecture-to-ai/');
  await expect(page.locator('[data-work-item="learning-system"]'))
    .toHaveAttribute('href', '/dashboards/learning-system/');
  await expect(page.locator('[data-work-item="tool-builder"]'))
    .toHaveAttribute('href', '/tools/local-tool-builder/');
  await expect(page.locator('[data-work-item="learning-dashboard"]'))
    .toHaveAttribute('href', '/dashboards/personal-learning/');
  await expect(page.locator('[data-work-item="knowledge-network"]'))
    .toHaveAttribute('href', '/knowledge-library-network.html');
  await expect(page.locator('[data-work-item="future-notes"]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-work-item="future-notes"]')).toContainText('整理中');
  await page.locator('[data-work-item="domain-basics"]').click();
  await expect(page).toHaveURL(/\/tutorials\/domain-basics\/$/);
  await expect(page.getByTestId('content-page')).toBeVisible();
});

test('opens the implemented knowledge network from Works and returns', async ({ page }) => {
  await page.goto('/works.html');
  await page.locator('[data-work-item="knowledge-network"]').click();
  await expect(page).toHaveURL(/\/knowledge-library-network\.html$/);
  await expect(page.locator('[data-network-experience]')).toBeVisible();
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
});

test('opens the Learning Design System from Works', async ({ page }) => {
  await page.goto('/works.html');
  const item = page.locator('[data-work-item="design-system"]');
  await expect(item).toContainText('Learning Design System');
  await expect(item).toHaveAttribute('href', '/design-system/');
  await expect(page.locator('[data-work-item="components"]')).toHaveCount(0);
  await item.click();
  await expect(page).toHaveURL(/\/design-system\/$/);
  await expect(page.getByTestId('design-showcase-page')).toBeVisible();
});

test('mounts the same Works module at /#works', async ({ page }) => {
  await page.goto('/#works');
  await expect(page.getByTestId('works-page')).toBeVisible();
  expect(await page.evaluate(() => window.__worksApp.getSnapshot()))
    .toMatchObject({ mode: 'embedded', workflowCount: 3, dimensionCount: 4 });
});

test('navigates from the OS Project Library and browser Back returns Home', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="project-library"]').dblclick();
  await page.locator('[data-window-resource="project-library"] [data-goto="works"]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('home-experience')).toBeVisible();
});

test('returns to the persistent Home from embedded Works and to / from standalone Works', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.locator('[data-site-route="works"]').click();
  await page.locator('.works-masthead__home').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('home-experience')).toBeVisible();

  await page.goto('/works.html');
  await expect(page.locator('.works-masthead__home')).toHaveAttribute('href', '/');
});

test('ignores repeated #works synchronization without remounting', async ({ page }) => {
  await page.goto('/#works');
  const sameController = await page.evaluate(() => {
    const before = window.__worksApp;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return window.__worksApp === before;
  });
  expect(sameController).toBe(true);
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`keeps the complete Works index usable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/works.html');
    await expect(page.locator('[data-workflow-column]')).toHaveCount(3);
    await expect(page.locator('[data-works-dimension]')).toHaveCount(4);
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
}

test('uses one workflow column and one card column on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/works.html');
  const workflowColumns = await page.locator('[data-workflow-column]').evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().left)));
  expect(new Set(workflowColumns).size).toBe(1);
  const dimensionColumns = await page.locator('[data-works-dimension]').evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().left)));
  expect(new Set(dimensionColumns).size).toBe(1);
  const smallestTarget = await page.locator('a[data-work-item]').evaluateAll((elements) =>
    Math.min(...elements.map((element) => element.getBoundingClientRect().height)));
  expect(smallestTarget).toBeGreaterThanOrEqual(44);
});

test('reports zero page and console errors on standalone and embedded Works', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.goto('/works.html');
  await page.goto('/#works');
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
