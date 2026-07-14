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
  await expect(page.locator('[data-work-item="domain-basics"]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-work-item="domain-basics"]')).toContainText('整理中');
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

test('returns to Home from the embedded and standalone mastheads', async ({ page }) => {
  await page.goto('/#works');
  await page.locator('.works-masthead__home').click();
  await expect(page).not.toHaveURL(/#works$/);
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
