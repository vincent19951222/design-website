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
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
}

test('opens one trusted normal window and reuses it', async ({ page }) => {
  await openDesktop(page);
  const notes = page.locator('[data-desktop-icon="learning-notes"]');
  await notes.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  const window = page.locator('[data-window-resource="learning-notes"]');
  await expect(window).toBeVisible();
  await expect(window.getByRole('heading', { name: 'Learning Notes' })).toBeVisible();
  const firstZ = Number(await window.evaluate((element) => getComputedStyle(element).zIndex));
  await notes.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  const secondZ = Number(await window.evaluate((element) => getComputedStyle(element).zIndex));
  expect(secondZ).toBeGreaterThan(firstZ);
});

test('focuses a lower window above the active window', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.locator('[data-desktop-icon="reading-list"]').dblclick();
  const notes = page.locator('[data-window-resource="learning-notes"]');
  const reading = page.locator('[data-window-resource="reading-list"]');
  await notes.click({ position: { x: 20, y: 80 } });
  expect(Number(await notes.evaluate((element) => getComputedStyle(element).zIndex)))
    .toBeGreaterThan(Number(await reading.evaluate((element) => getComputedStyle(element).zIndex)));
});
