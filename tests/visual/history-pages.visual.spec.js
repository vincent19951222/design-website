import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'History baselines are approved on Windows Chromium.');

async function openHistory(page, path, viewport) {
  await page.setViewportSize(viewport);
  await page.goto(path);
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Caveat', '500 16px "Caveat Variable"', 'note'],
      ['Fira Code', '500 16px "Fira Code Variable"', 'HISTORY'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Archive'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
}

for (const pageCase of [
  { name: 'interface-archive-v1-1440x900.png', path: '/interface-archive-v1.html', viewport: { width: 1440, height: 900 } },
  { name: 'interface-archive-v1-390x844.png', path: '/interface-archive-v1.html', viewport: { width: 390, height: 844 } },
  { name: 'interface-archive-v2-1440x900.png', path: '/interface-archive-v2.html', viewport: { width: 1440, height: 900 } },
  { name: 'interface-archive-v2-390x844.png', path: '/interface-archive-v2.html', viewport: { width: 390, height: 844 } },
  { name: 'hero-playground-editorial-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Editorial' },
  { name: 'hero-playground-index-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Index' },
  { name: 'hero-playground-signal-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Signal' },
  { name: 'hero-playground-quiet-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Quiet' },
  { name: 'hero-playground-editorial-390x844.png', path: '/hero-type-playground.html', viewport: { width: 390, height: 844 }, variant: 'Editorial' },
]) {
  test(pageCase.name, async ({ page }) => {
    await openHistory(page, pageCase.path, pageCase.viewport);
    if (pageCase.variant) await page.getByRole('button', { name: pageCase.variant }).click();
    await expect(page).toHaveScreenshot(pageCase.name, { animations: 'disabled', maxDiffPixels: 100 });
  });
}
