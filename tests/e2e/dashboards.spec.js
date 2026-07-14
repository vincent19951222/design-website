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
