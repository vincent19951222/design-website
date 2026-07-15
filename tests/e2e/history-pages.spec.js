import { expect, test } from '@playwright/test';

test('opens Interface Archive V1 with shared history navigation', async ({ page }) => {
  await page.goto('/interface-archive-v1.html');
  await expect(page).toHaveTitle('Interface Archive V1 — Learning Portfolio');
  await expect(page.getByTestId('history-page')).toHaveClass(/history-page--archive-v1/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A practice before the system.');
  await expect(page.locator('[data-history-version="01"]')).toBeVisible();
  await expect(page.locator('[data-history-practice]')).toHaveCount(3);
  await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText('Archive 01');
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  await expect(page.locator('button, input, select, textarea')).toHaveCount(0);
});

test('opens Interface Archive V2 as a distinct static system composition', async ({ page }) => {
  await page.goto('/interface-archive-v2.html');
  await expect(page).toHaveTitle('Interface Archive V2 — Learning Portfolio');
  await expect(page.getByTestId('history-page')).toHaveClass(/history-page--archive-v2/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A clearer system for unfinished work.');
  await expect(page.locator('[data-history-version="02"]')).toBeVisible();
  await expect(page.locator('[data-system-rail]')).toHaveCount(3);
  await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText('Archive 02');
  await expect(page.locator('button, input, select, textarea')).toHaveCount(0);
});

test('switches all four Hero variants without persistence', async ({ page }) => {
  await page.goto('/hero-type-playground.html');
  const stage = page.locator('[data-hero-stage]');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('One idea, four typographic voices.');
  await expect(page.getByRole('button', { name: 'Editorial' })).toHaveAttribute('aria-pressed', 'true');
  await expect(stage).toHaveAttribute('data-hero-variant', 'editorial');
  for (const [label, id] of [['Index', 'index'], ['Signal', 'signal'], ['Quiet', 'quiet'], ['Editorial', 'editorial']]) {
    await page.getByRole('button', { name: label }).click();
    await expect(stage).toHaveAttribute('data-hero-variant', id);
    await expect(page.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Signal' }).click();
  await page.reload();
  await expect(stage).toHaveAttribute('data-hero-variant', 'editorial');
});

test('supports looping Hero keyboard navigation and focus', async ({ page }) => {
  await page.goto('/hero-type-playground.html');
  const editorial = page.getByRole('button', { name: 'Editorial' });
  await editorial.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: 'Quiet' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(editorial).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('button', { name: 'Quiet' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(editorial).toBeFocused();
});

const historyEntries = [
  ['/interface-archive-v1.html', 'Archive 01'],
  ['/interface-archive-v2.html', 'Archive 02'],
  ['/hero-type-playground.html', 'Hero Lab'],
];

for (const [path, currentLabel] of historyEntries) {
  test(`${path} keeps navigation and runtime errors clean`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(path);
    await expect(page.locator('[data-history-nav] a')).toHaveCount(3);
    await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText(currentLabel);
    await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
    expect(errors).toEqual([]);
  });
}

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  for (const [path] of historyEntries) {
    test(`${path} is operable at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const heights = await page.locator('a, button').evaluateAll((elements) => elements
        .filter((element) => element.offsetParent !== null)
        .map((element) => element.getBoundingClientRect().height));
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    });
  }
}

test('returns from a history page to the Works mount', async ({ page }) => {
  await page.goto('/interface-archive-v1.html');
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
});

test('keeps Hero switching complete with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/hero-type-playground.html');
  await page.getByRole('button', { name: 'Signal' }).click();
  await expect(page.locator('[data-hero-stage]')).toHaveAttribute('data-hero-variant', 'signal');
  const duration = await page.locator('[data-hero-stage]').evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(duration).toBe('0s');
});

test('keeps Infinite Canvas available after the special page group', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
});

test('renders the owned unavailable state for an unknown history route', async ({ page }) => {
  await page.route('**/missing-history.html', (route) => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><html><body data-route-id="missing-history"><div id="app"></div><script type="module" src="/src/history-pages/main.js"></script></body></html>',
  }));
  await page.goto('/missing-history.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This history page is unavailable.');
  await expect(page.getByRole('link', { name: 'Back to Works' })).toHaveAttribute('href', '/#works');
});
