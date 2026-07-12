import { expect, test } from '@playwright/test';

test.skip(
  process.platform !== 'win32',
  'Visual baselines are approved only for bundled Chromium on Windows.',
);

async function openVisualHome(page, viewport) {
  await page.clock.install();
  await page.setViewportSize(viewport);
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto('/');
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);

  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'terminal'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Learning'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({
      name,
      loaded: document.fonts.check(spec, sample),
    }));
  });
  for (const font of fonts) expect(font.loaded, `${font.name} should load`).toBe(true);

  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
}

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`home MacBook at ${viewport.name}`, async ({ page }) => {
    await openVisualHome(page, viewport);
    await expect(page).toHaveScreenshot(`home-macbook-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}

test('home terminal ready at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.finishIntro());
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await expect(page).toHaveScreenshot('home-terminal-ready-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home progress midpoint at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await page.clock.runFor(480);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '6');
  await expect(page).toHaveScreenshot('home-progress-midpoint-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});
