import { expect, test } from '@playwright/test';

test.skip(
  process.platform !== 'win32',
  'Visual baselines are approved only for bundled Chromium on Windows.',
);

async function openVisualHome(page, viewport) {
  const visualTime = new Date();
  await page.clock.install({ time: visualTime });
  await page.clock.pauseAt(visualTime.getTime() + 60000);
  await page.clock.setSystemTime(visualTime);
  await page.setViewportSize(viewport);
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto('/');
  await page.clock.fastForward(100);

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

async function enterVisualDesktop(page, viewport) {
  await openVisualHome(page, viewport);
  await enterVisualZoom(page);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
}

async function openVisualWindow(page, resourceId) {
  await page.locator(`[data-desktop-icon="${resourceId}"]`).dblclick();
  const window = page.locator(`[data-window-resource="${resourceId}"]`);
  await expect(window).toBeVisible();
  await window.evaluate((element) => element.getAnimations().forEach((animation) => animation.finish()));
  return window;
}

async function dragVisualSticker(page, sticker, dx, dy) {
  const box = await sticker.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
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

for (const resource of [
  { id: 'learning-notes', name: 'normal' },
  { id: 'canvas-lab', name: 'iframe' },
  { id: 'project-library', name: 'folder' },
]) {
  test(`home ${resource.name} window at 440x900`, async ({ page }) => {
    await enterVisualDesktop(page, { width: 440, height: 900 });
    const window = await openVisualWindow(page, resource.id);
    if (resource.id === 'canvas-lab') {
      await expect(
        page.frameLocator('[data-window-resource="canvas-lab"] iframe').getByTestId('canvas-viewport'),
      ).toBeVisible();
      await expect(window.locator('[data-iframe-status]')).toBeHidden();
    }
    await expect(page).toHaveScreenshot(`home-window-${resource.name}-440x900.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}

test('home layered active windows at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  const notes = await openVisualWindow(page, 'learning-notes');
  await openVisualWindow(page, 'canvas-lab');
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await expect(notes).toHaveClass(/is-active/);
  await expect(page.locator('[data-desktop-window]')).toHaveCount(2);
  await expect(page).toHaveScreenshot('home-window-layered-active-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home dragged window at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  const window = await openVisualWindow(page, 'learning-notes');
  const before = await window.boundingBox();
  const titlebar = await window.locator('[data-window-titlebar]').boundingBox();
  await page.mouse.move(titlebar.x + titlebar.width / 2, titlebar.y + titlebar.height / 2);
  await page.mouse.down();
  await page.mouse.move(titlebar.x + titlebar.width / 2 - 160, titlebar.y + titlebar.height / 2 + 110, {
    steps: 8,
  });
  await page.mouse.up();
  const after = await window.boundingBox();
  expect(after.x).toBeLessThan(before.x - 140);
  expect(after.y).toBeGreaterThan(before.y + 90);
  await expect(page).toHaveScreenshot('home-window-dragged-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home resized window at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  const window = await openVisualWindow(page, 'learning-notes');
  const before = await window.boundingBox();
  const handle = await window.locator('[data-window-resize]').boundingBox();
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + 120, handle.y + 90, { steps: 8 });
  await page.mouse.up();
  const after = await window.boundingBox();
  expect(after.width).toBeGreaterThan(before.width + 90);
  expect(after.height).toBeGreaterThan(before.height + 60);
  await expect(page).toHaveScreenshot('home-window-resized-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home moved mobile window at 390x844', async ({ page }) => {
  await enterVisualDesktop(page, { width: 390, height: 844 });
  const window = await openVisualWindow(page, 'learning-notes');
  const before = await window.boundingBox();
  const titlebar = await window.locator('[data-window-titlebar]').boundingBox();
  await page.mouse.move(titlebar.x + titlebar.width / 2, titlebar.y + titlebar.height / 2);
  await page.mouse.down();
  await page.mouse.move(titlebar.x + titlebar.width / 2, titlebar.y + titlebar.height / 2 + 90, {
    steps: 8,
  });
  await page.mouse.up();
  const after = await window.boundingBox();
  expect(after.y).toBeGreaterThan(before.y + 70);
  await expect(page).toHaveScreenshot('home-window-mobile-390x844.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home desktop star phase at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.seekDesktopStars(2400));
  await expect(page).toHaveScreenshot('home-desktop-stars-phase-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home desktop repelled stars at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  const surface = await page.getByTestId('desktop-surface').boundingBox();
  await page.evaluate(({ x, y }) => {
    window.__homeApp.setDesktopStarPointerForTest({
      x,
      y,
      active: true,
      pointerType: 'mouse',
    });
    window.__homeApp.seekDesktopStars(2400);
  }, { x: surface.width * 0.07 + 10, y: surface.height * 0.12 });
  await expect(page).toHaveScreenshot('home-desktop-stars-repelled-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home desktop transient star at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.seekDesktopStars(2400));
  await page.getByTestId('desktop-surface').click({ position: { x: 560, y: 430 } });
  const transient = page.locator('[data-transient-star]');
  await expect(transient).toHaveCount(1);
  await transient.evaluate((element) => {
    element.style.animationPlayState = 'paused';
    element.style.animationDelay = '-350ms';
  });
  await expect(page).toHaveScreenshot('home-desktop-transient-star-1440x900.png', {
    animations: 'allow',
    maxDiffPixels: 100,
  });
});

test('home desktop dragged note sticker at 1440x900', async ({ page }) => {
  await enterVisualDesktop(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.seekDesktopStars(2400));
  const note = page.locator('[data-desktop-sticker="note"]');
  await dragVisualSticker(page, note, 280, 170);
  await expect(page).toHaveScreenshot('home-desktop-note-dragged-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home desktop mobile stickers at 390x844', async ({ page }) => {
  await enterVisualDesktop(page, { width: 390, height: 844 });
  await page.evaluate(() => window.__homeApp.seekDesktopStars(2400));
  const grid = page.locator('[data-desktop-sticker="grid"]');
  await expect(page.locator('[data-desktop-sticker="note"]')).toBeVisible();
  await expect(grid).toBeVisible();
  await dragVisualSticker(page, grid, 150, -100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page).toHaveScreenshot('home-desktop-stickers-mobile-390x844.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home exit at 25 percent on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await expect.poll(() => page.evaluate(() => Boolean(window.__homeApp))).toBe(true);
  await enterVisualZoom(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.evaluate(() => window.__homeApp.seekExit(0.25));
  await page.waitForTimeout(100);
  await expect(page).toHaveScreenshot('home-exit-25-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home exit at 50 percent on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.evaluate(() => window.__homeApp.seekExit(0.5));
  await expect(page).toHaveScreenshot('home-exit-50-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home Goodbye on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page).toHaveScreenshot('home-goodbye-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home loop terminal ready on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await expect(page).toHaveScreenshot('home-loop-ready-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home Goodbye on 1280x720', async ({ page }) => {
  await openVisualHome(page, { width: 1280, height: 720 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page).toHaveScreenshot('home-goodbye-1280x720.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home Goodbye on 390x844', async ({ page }) => {
  await openVisualHome(page, { width: 390, height: 844 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page).toHaveScreenshot('home-goodbye-390x844.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

async function openVisualWorks(page, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/works.html');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Caveat', '500 16px "Caveat Variable"', 'Practice'],
      ['Fira Code', '500 16px "Fira Code Variable"', 'PORTFOLIO'],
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
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
}

test('Works portfolio at 1440x900', async ({ page }) => {
  await openVisualWorks(page, { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('works-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('Works portfolio at 1280x720', async ({ page }) => {
  await openVisualWorks(page, { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('works-1280x720.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('Works portfolio at 390x844', async ({ page }) => {
  await openVisualWorks(page, { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('works-390x844.png', {
    animations: 'disabled', fullPage: true, maxDiffPixels: 100,
  });
});

test('Works implemented item focus state at 1440x900', async ({ page }) => {
  await openVisualWorks(page, { width: 1440, height: 900 });
  await page.locator('[data-work-item="infinite-canvas"]').focus();
  await expect(page).toHaveScreenshot('works-item-focus-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});
