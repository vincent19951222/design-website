import { expect, test } from '@playwright/test';

test('opens Learning System with its default view and real navigation', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learning System');
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toHaveText('Today');
  await expect(page.locator('[data-workflow-step][aria-current="step"]')).toHaveAttribute('data-workflow-step', 'capture');
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});

test('switches Learning System views with click and keyboard', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  await page.getByRole('tab', { name: 'Projects' }).click();
  await expect(page.locator('[role="tabpanel"]')).toContainText('Interface study');
  await page.getByRole('tab', { name: 'Projects' }).press('End');
  await expect(page.getByRole('tab', { name: 'Review' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Review' })).toBeFocused();
});

test('completes and restarts the Learning System workflow once', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  for (let index = 0; index < 4; index += 1) {
    await page.locator('[data-workflow-continue]').click();
  }
  await expect(page.locator('[data-workflow-status]')).toHaveText('Cycle complete');
  await expect(page.locator('[data-workflow-continue]')).toBeDisabled();
  await page.locator('[data-workflow-restart]').click();
  await expect(page.locator('[data-workflow-step][aria-current="step"]')).toHaveAttribute('data-workflow-step', 'capture');
  await expect(page.locator('[data-workflow-status]')).toHaveText('Step 1 of 4');
});

test('opens Local Tool Builder with tabs and all tools', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Local Tool Builder');
  await expect(page.getByRole('tab', { name: 'Explore' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-tool-row]')).toHaveCount(4);
  await expect(page.locator('[data-tool-result-count]')).toHaveText('4 tools');
});

test('filters and expands one Local Tool Builder row', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  await page.getByRole('button', { name: 'Research' }).click();
  await expect(page.locator('[data-tool-row]')).toHaveCount(1);
  await expect(page.locator('[data-tool-result-count]')).toHaveText('1 tool');
  const row = page.locator('[data-tool-row="reading-synthesizer"]');
  await row.locator('[data-accordion-id]').click();
  await expect(row.locator('[data-tool-details]')).toBeVisible();
  await row.locator('[data-accordion-id]').click();
  await expect(row.locator('[data-tool-details]')).toHaveCount(0);
});

test('selects, configures, and previews a local tool deterministically', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  const row = page.locator('[data-tool-row="decision-log"]');
  await row.locator('[data-accordion-id]').click();
  await row.locator('[data-select-tool]').click();
  await expect(page.getByRole('tab', { name: 'Configure' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Guided' }).click();
  await page.getByRole('tab', { name: 'Preview' }).click();
  await expect(page.locator('[data-preview-title]')).toHaveText('Decision Log · Guided');
  await expect(page.locator('[data-preview-step]')).toHaveCount(5);
  await page.getByRole('tab', { name: 'Explore' }).click();
  await expect(page.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
});

test('opens Personal Learning Dashboard with six project cards', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal Learning Dashboard');
  await expect(page.getByRole('tab', { name: 'Projects' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-project-item]')).toHaveCount(6);
  await expect(page.locator('[data-project-count]')).toHaveText('6 projects');
});

test('combines Personal Dashboard filters and preserves them in list view', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await page.getByRole('button', { name: 'Active', exact: true }).click();
  await page.getByRole('button', { name: 'Writing', exact: true }).click();
  await expect(page.locator('[data-project-item]')).toHaveCount(1);
  await page.getByRole('button', { name: 'List' }).click();
  await expect(page.locator('[data-project-list][data-view-mode="list"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Active', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Writing', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('shows and clears a recoverable empty state', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await page.getByRole('button', { name: 'Paused', exact: true }).click();
  await page.getByRole('button', { name: 'Engineering', exact: true }).click();
  await expect(page.locator('[data-project-empty]')).toBeVisible();
  await page.locator('[data-clear-project-filters]').click();
  await expect(page.locator('[data-project-item]')).toHaveCount(6);
  await page.getByRole('tab', { name: 'Notes' }).click();
  await expect(page.locator('[role="tabpanel"]')).toContainText('Design notes');
  await page.getByRole('tab', { name: 'Projects' }).click();
  await expect(page.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'true');
});

test('opens every Dashboard from Works and preserves browser Back', async ({ page }) => {
  for (const item of [
    ['learning-system', /\/dashboards\/learning-system\/$/],
    ['tool-builder', /\/tools\/local-tool-builder\/$/],
    ['learning-dashboard', /\/dashboards\/personal-learning\/$/],
  ]) {
    await page.goto('/works.html');
    await page.locator('[data-work-item="' + item[0] + '"]').click();
    await expect(page).toHaveURL(item[1]);
    await page.goBack();
    await expect(page).toHaveURL(/\/works\.html$/);
    await expect(page.getByTestId('works-page')).toBeVisible();
  }
});

test('keeps every Dashboard tablist keyboard operable', async ({ page }) => {
  for (const entry of [
    ['/dashboards/learning-system/', 'Review'],
    ['/tools/local-tool-builder/', 'Preview'],
    ['/dashboards/personal-learning/', 'Review'],
  ]) {
    await page.goto(entry[0]);
    const active = page.locator('[role="tab"][aria-selected="true"]');
    await active.press('End');
    await expect(page.getByRole('tab', { name: entry[1] })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: entry[1] })).toBeFocused();
  }
});

const DASHBOARD_RESPONSIVE_CASES = [
  { id: 'learning-system', path: '/dashboards/learning-system/', control: '[data-tab-id="projects"]' },
  { id: 'local-tool-builder', path: '/tools/local-tool-builder/', control: '[data-filter-id="research"]' },
  { id: 'personal-learning-dashboard', path: '/dashboards/personal-learning/', control: '[data-view-mode="list"]' },
];

for (const dashboard of DASHBOARD_RESPONSIVE_CASES) {
  for (const viewport of [
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
    { name: '390x844', width: 390, height: 844 },
  ]) {
    test('keeps ' + dashboard.id + ' usable at ' + viewport.name, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
      await page.setViewportSize(viewport);
      if (viewport.name === '1280x720') await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(dashboard.path);
      await page.locator(dashboard.control).click();
      await expect(page.getByTestId('dashboard-page')).toBeVisible();
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const targetHeights = await page.locator(
        '[data-back-to-works], [role="tab"], .dashboard-filter, .dashboard-view-toggle button, .dashboard-accordion__button, .learning-system__actions button, [data-select-tool], [data-clear-project-filters]',
      ).evaluateAll((elements) => elements
        .filter((element) => element.offsetParent !== null)
        .map((element) => element.getBoundingClientRect().height));
      expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(44);
      expect(errors).toEqual([]);
    });
  }
}
