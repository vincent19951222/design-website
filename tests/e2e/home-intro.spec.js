import { expect, test } from '@playwright/test';

export async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

test('renders the centered MacBook shell', async ({ page }) => {
  await openFreshHome(page);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introTyping',
  );
  await expect(page.getByTestId('macbook')).toBeVisible();
  await expect(page.getByTestId('terminal')).toBeVisible();
});

test('keeps the home operable without horizontal overflow at 390x844', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFreshHome(page);
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
  await expect(page.getByTestId('macbook')).toBeVisible();
});

test('reveals the first visit and reaches ready', async ({ page }) => {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.runFor(5000);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await expect(page.locator('.terminal-line')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /launch/i })).toBeVisible();
});

test('skips the intro once from click', async ({ page }) => {
  await openFreshHome(page);
  await page.getByTestId('macbook').click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await expect(page.locator('.terminal-line')).toHaveCount(6);
});

test('skips the intro from a non-Enter key but not Enter', async ({ page }) => {
  await openFreshHome(page);
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introTyping',
  );
  await page.keyboard.press('Space');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
});
