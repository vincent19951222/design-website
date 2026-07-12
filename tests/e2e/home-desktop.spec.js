import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function launchHome(page) {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
}

test('starts one Zoom only after all twelve progress cells complete', async ({ page }) => {
  await launchHome(page);
  await page.evaluate(() => {
    document.querySelector('[data-testid="home-experience"]').dispatchEvent(
      new CustomEvent('home:launch-complete', { bubbles: true }),
    );
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'launching',
  );
  await page.clock.runFor(959);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'launching',
  );
  await page.clock.runFor(1);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'zoomingIn',
  );
  await page.evaluate(() => {
    const app = document.querySelector('[data-testid="home-experience"]');
    app.dispatchEvent(new CustomEvent('home:launch-complete', { bubbles: true }));
    app.dispatchEvent(new CustomEvent('home:launch-complete', { bubbles: true }));
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'zoomingIn',
  );
  await expect(page.locator('[data-zoom-overlay]')).toHaveCount(1);
});

test('reaches desktop after the Zoom completes', async ({ page }) => {
  await launchHome(page);
  await page.clock.runFor(2760);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
  await expect(page.locator('[data-home-hero]')).toBeHidden();
  await expect(page.locator('[data-desktop-host]')).toBeVisible();
});

test('renders the complete static desktop shell', async ({ page }) => {
  await launchHome(page);
  await page.clock.runFor(2760);
  await expect(page.getByRole('banner', { name: 'Learning OS menu bar' })).toBeVisible();
  await expect(page.getByTestId('desktop-surface')).toBeVisible();
  await expect(page.getByTestId('desktop-clock')).not.toHaveText('');
  await expect(page.locator('[data-desktop-icon]')).toHaveCount(4);
  await expect(page.locator('[data-desktop-star]')).toHaveCount(18);
  await expect(page.locator('[data-desktop-sticker]')).toHaveCount(2);
  await expect(page.locator('[data-window-layer]')).toBeEmpty();
});
