import { expect, test } from '@playwright/test';

const VISITED_KEY = 'learning-rebuild.home.visited.v1';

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

test('shows returning visitors the ready terminal and auto-launches after 700ms', async ({
  page,
}) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.addInitScript((key) => window.localStorage.setItem(key, '1'), VISITED_KEY);
  await page.goto('/');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await expect(page.locator('.terminal-line')).toHaveCount(6);
  await page.clock.runFor(700);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'launching',
  );
});

test('falls back to a usable first visit when localStorage throws', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'getItem', {
      configurable: true,
      value() {
        throw new Error('blocked');
      },
    });
    Object.defineProperty(Storage.prototype, 'setItem', {
      configurable: true,
      value() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto('/');
  await page.getByTestId('macbook').click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await expect(page.getByRole('button', { name: /launch/i })).toBeVisible();
});

test('starts once from Enter and completes all twelve progress steps', async ({ page }) => {
  await page.clock.install();
  await openFreshHome(page);
  await page.getByTestId('macbook').click();
  await page.evaluate(() => {
    window.__launchCompleteCount = 0;
    document.addEventListener('home:launch-complete', () => {
      window.__launchCompleteCount += 1;
    });
  });
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'launching',
  );
  await page.clock.runFor(960);
  await expect(page.getByRole('progressbar', { name: 'Launching learning OS' })).toHaveAttribute(
    'aria-valuenow',
    '12',
  );
  await expect(
    page.locator('.terminal-line', { hasText: 'launching secure session' }),
  ).toHaveCount(1);
  await expect(page.locator('[data-launch-progress]')).toHaveCount(1);
  expect(await page.evaluate(() => window.__launchCompleteCount)).toBe(1);
});

test('starts from the CTA on the mobile path', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 844 });
  await openFreshHome(page);
  await page.getByTestId('macbook').click();
  const launch = page.getByRole('button', { name: /launch/i });
  await expect(launch).toBeVisible();
  await launch.click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'launching',
  );
  await page.clock.runFor(960);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '12');
});

test('manual launch cancels the returning visitor timer', async ({ page }) => {
  await page.clock.install();
  await page.clock.pauseAt(new Date());
  await page.addInitScript((key) => window.localStorage.setItem(key, '1'), VISITED_KEY);
  await page.goto('/');
  await page.keyboard.press('Enter');
  await page.clock.runFor(1660);
  await expect(
    page.locator('.terminal-line', { hasText: 'launching secure session' }),
  ).toHaveCount(1);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '12');
});

test('keeps the full flow reachable with reduced motion', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto('/');
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await page.keyboard.press('Enter');
  await page.clock.runFor(120);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '12');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-launch-complete',
    'true',
  );
});
