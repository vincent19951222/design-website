import { expect, test } from '@playwright/test';

test.skip(
  process.platform !== 'win32',
  'Visual baselines are approved only for bundled Chromium on Windows.',
);

const viewports = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1024x720', width: 1024, height: 720 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1440x900', width: 1440, height: 900 },
];

async function openCleanCanvas(page) {
  await page.goto('/infinite-canvas.html');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
  const fontStatus = await page.evaluate(async () => {
    const fonts = [
      { name: 'Caveat', spec: '500 16px "Caveat Variable"', sample: 'Note' },
      { name: 'Fira Code', spec: '500 16px "Fira Code Variable"', sample: 'FIELD' },
      { name: 'Fraunces', spec: '600 16px "Fraunces Variable"', sample: 'Layers' },
      {
        name: 'Fraunces italic',
        spec: 'italic 600 16px "Fraunces Variable"',
        sample: 'Quote',
      },
      {
        name: 'Noto Sans SC',
        spec: '500 16px "Noto Sans SC Variable"',
        sample: '新的想法',
      },
    ];
    await Promise.all(fonts.map(({ spec, sample }) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    const registeredFamilies = new Set(
      [...document.fonts].map((face) => face.family.replaceAll('"', '')),
    );
    return fonts.map(({ name, spec, sample }) => ({
      name,
      loaded: document.fonts.check(spec, sample),
      registered: registeredFamilies.has(spec.match(/"([^"]+)"/)[1]),
    }));
  });
  for (const font of fontStatus) {
    expect(font.loaded, `${font.name} should pass document.fonts.check()`).toBe(true);
    expect(font.registered, `${font.name} should be registered by Fontsource`).toBe(true);
  }
}

async function expectUsableCanvas(page, viewport) {
  const criticalControls = [
    page.locator('[data-action="add-card"]'),
    page.locator('[data-action="connect"]'),
    page.locator('[data-action="undo"]'),
    page.locator('[data-action="save"]'),
  ];
  for (const control of criticalControls) await expect(control).toBeVisible();
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
  await expect(page.locator('.layers-panel')).toBeVisible();

  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);

  if (viewport.width === 390) {
    const mobileTargets = [
      page.locator('.brand'),
      page.locator('.layers-panel'),
      page.locator('.zoom-dock'),
      ...criticalControls,
    ];
    for (const target of mobileTargets) {
      const box = await target.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
    expect((await page.locator('.brand').boundingBox()).height).toBeGreaterThanOrEqual(44);
    const seededCards = page.locator('.canvas-card');
    await expect(seededCards).toHaveCount(2);
    for (let index = 0; index < 2; index += 1) {
      const box = await seededCards.nth(index).boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
  }

  if (viewport.width === 1024) {
    for (const control of criticalControls.slice(0, 3)) {
      const box = await control.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
      expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    }
  }
}

async function expectReducedMotion(page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const durations = await page.evaluate(() => {
    const toMilliseconds = (value) =>
      Math.max(
        ...value.split(',').map((part) => {
          const duration = part.trim();
          return duration.endsWith('ms')
            ? Number.parseFloat(duration)
            : Number.parseFloat(duration) * 1000;
        }),
      );
    const samples = [
      getComputedStyle(document.querySelector('.canvas-card')),
      getComputedStyle(document.querySelector('.toolbar-button')),
      getComputedStyle(document.querySelector('.canvas-card'), '::before'),
    ];
    return samples.map((style) => ({
      animation: toMilliseconds(style.animationDuration),
      transition: toMilliseconds(style.transitionDuration),
    }));
  });
  for (const duration of durations) {
    expect(duration.animation).toBeLessThanOrEqual(0.01);
    expect(duration.transition).toBeLessThanOrEqual(0.01);
  }
}

for (const viewport of viewports) {
  test(`canvas at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await openCleanCanvas(page);
    if (viewport.width === 390) await page.locator('[data-action="zoom-fit"]').click();
    await expectUsableCanvas(page, viewport);

    await expect(page).toHaveScreenshot(`canvas-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });

    if (viewport.width === 1280) await expectReducedMotion(page);
  });
}

test('template picker at 1280x720', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openCleanCanvas(page);
  await expectUsableCanvas(page, { width: 1280, height: 720 });
  await page.locator('[data-action="add-card"]').click();
  const picker = page.locator('.template-picker');
  await expect(picker).toBeVisible();
  const pickerBox = await picker.boundingBox();
  expect(pickerBox.x).toBeGreaterThanOrEqual(0);
  expect(pickerBox.y).toBeGreaterThanOrEqual(0);
  expect(pickerBox.x + pickerBox.width).toBeLessThanOrEqual(1280);
  expect(pickerBox.y + pickerBox.height).toBeLessThanOrEqual(720);

  await expect(page).toHaveScreenshot('canvas-template-picker-1280x720.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});
