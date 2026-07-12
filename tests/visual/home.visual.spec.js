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

async function enterVisualZoom(page, progress = 1) {
  await page.clock.setFixedTime(new Date('2026-07-12T09:41:00+08:00'));
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await page.clock.runFor(960);
  if (progress < 1) {
    await page.evaluate((value) => window.__homeApp.seekZoom(value), progress);
  } else {
    await page.evaluate(() => window.__homeApp.finishZoom());
  }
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

test('home Zoom midpoint at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page, 0.5);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'zoomingIn',
  );
  await expect(page).toHaveScreenshot('home-zoom-midpoint-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`home desktop at ${viewport.name}`, async ({ page }) => {
    await openVisualHome(page, viewport);
    await enterVisualZoom(page);
    await expect(page.getByTestId('home-experience')).toHaveAttribute(
      'data-home-state',
      'desktop',
    );
    await expect(page).toHaveScreenshot(`home-desktop-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}

test('home desktop selected icon at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.locator('[data-desktop-icon="learning-notes"]').click();
  await expect(page).toHaveScreenshot('home-desktop-selected-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home desktop dragged icon at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  const notes = page.locator('[data-desktop-icon="learning-notes"]');
  const box = await notes.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 180, box.y + box.height / 2 + 120, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(notes).toHaveAttribute('data-position-mode', 'left');
  await expect(page).toHaveScreenshot('home-desktop-dragged-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});
