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
