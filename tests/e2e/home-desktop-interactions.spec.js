import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function launchHome(page) {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 60000);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
}

async function openDesktop(page) {
  await launchHome(page);
  await page.clock.runFor(2760);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
}

async function seekStars(page, timeMs) {
  await page.evaluate((value) => window.__homeApp.seekDesktopStars(value), timeMs);
}

async function setStarPointer(page, pointer) {
  await page.evaluate(
    (value) => window.__homeApp.setDesktopStarPointerForTest(value),
    pointer,
  );
}

async function dragBy(page, locator, dx, dy) {
  const box = await locator.boundingBox();
  const start = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + dx, start.y + dy);
  await page.mouse.up();
}

test('activates one deterministic star loop only after desktop', async ({ page }) => {
  await launchHome(page);
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot())).toMatchObject({
    active: false,
    running: false,
  });
  await page.clock.runFor(960);
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot())).toMatchObject({
    active: false,
    running: false,
  });
  await page.clock.runFor(1800);
  const snapshot = await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot());
  expect(snapshot).toMatchObject({ active: true, running: true, transientCount: 0 });
  await seekStars(page, 2400);
  const transforms = await page.locator('[data-desktop-star]').evaluateAll((stars) =>
    stars.map((star) => star.style.transform));
  await seekStars(page, 2400);
  expect(await page.locator('[data-desktop-star]').evaluateAll((stars) =>
    stars.map((star) => star.style.transform))).toEqual(transforms);
});

test('repels a nearby star and restores sway after pointer leave', async ({ page }) => {
  await openDesktop(page);
  await seekStars(page, 2400);
  const before = await page.locator('[data-desktop-star]').first().evaluate((star) => star.style.transform);
  const surface = await page.getByTestId('desktop-surface').boundingBox();
  await setStarPointer(page, {
    x: surface.width * 0.07 + 8,
    y: surface.height * 0.12,
    active: true,
    pointerType: 'mouse',
  });
  await seekStars(page, 2400);
  const repelled = await page.locator('[data-desktop-star]').first().evaluate((star) => star.style.transform);
  expect(repelled).not.toBe(before);
  await page.getByTestId('desktop-surface').dispatchEvent('pointerleave');
  await seekStars(page, 2400);
  expect(await page.locator('[data-desktop-star]').first().evaluate((star) => star.style.transform))
    .toBe(before);
});

test('creates bounded transient stars only from blank desktop clicks', async ({ page }) => {
  await openDesktop(page);
  const surface = page.getByTestId('desktop-surface');
  await surface.click({ position: { x: 520, y: 420 } });
  await expect(page.locator('[data-transient-star]')).toHaveCount(1);
  await page.locator('[data-transient-star]').evaluate((element) => {
    element.style.animationPlayState = 'paused';
  });
  await page.locator('[data-desktop-icon="learning-notes"]').click();
  await page.locator('[data-desktop-sticker="note"]').click();
  await expect(page.locator('[data-transient-star]')).toHaveCount(1);
  const surfaceBox = await surface.boundingBox();
  await surface.evaluate((element, box) => {
    for (let index = 0; index < 12; index += 1) {
      element.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          clientX: box.x + 440 + index,
          clientY: box.y + 500,
        }),
      );
    }
  }, surfaceBox);
  await page.locator('[data-transient-star]').evaluateAll((stars) => {
    stars.forEach((star) => {
      star.style.animationPlayState = 'paused';
    });
  });
  await expect(page.locator('[data-transient-star]')).toHaveCount(12);
  await page.clock.runFor(901);
  await expect(page.locator('[data-transient-star]')).toHaveCount(0);
});

test('disables dynamic and transient stars under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDesktop(page);
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot())).toMatchObject({
    active: true,
    running: false,
  });
  await page.getByTestId('desktop-surface').click({ position: { x: 500, y: 400 } });
  await expect(page.locator('[data-transient-star]')).toHaveCount(0);
  await expect(page.locator('[data-desktop-star]').first()).toHaveCSS('transform', 'none');
});

test('starts sticker dragging at 4px, keeps bounds, and suppresses blank clicks', async ({ page }) => {
  await openDesktop(page);
  const note = page.locator('[data-desktop-sticker="note"]');
  await dragBy(page, note, 3, 0);
  await expect(note).not.toHaveAttribute('data-position-mode', 'left');
  await dragBy(page, note, 4, 0);
  await expect(note).toHaveAttribute('data-position-mode', 'left');
  await dragBy(page, note, -1000, 1000);
  const noteBox = await note.boundingBox();
  const surfaceBox = await page.getByTestId('desktop-surface').boundingBox();
  expect(noteBox.x).toBeGreaterThanOrEqual(surfaceBox.x + 7);
  expect(noteBox.y + noteBox.height).toBeLessThanOrEqual(surfaceBox.y + surfaceBox.height - 7);
  await expect(page.locator('[data-transient-star]')).toHaveCount(0);
});

test('drags both stickers, reclamps on Resize, and stays below windows', async ({ page }) => {
  await openDesktop(page);
  const note = page.locator('[data-desktop-sticker="note"]');
  const grid = page.locator('[data-desktop-sticker="grid"]');
  await dragBy(page, note, 220, 140);
  await dragBy(page, grid, -120, -90);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  const layerZ = Number(await page.locator('[data-window-layer]').evaluate((element) =>
    getComputedStyle(element).zIndex));
  const windowZ = Number(await page.locator('[data-desktop-window]').evaluate((element) =>
    getComputedStyle(element).zIndex));
  expect(layerZ).toBe(40);
  expect(windowZ).toBeGreaterThanOrEqual(100);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.runFor(16);
  for (const sticker of [note, grid]) {
    const box = await sticker.boundingBox();
    const surface = await page.getByTestId('desktop-surface').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(surface.x + 7);
    expect(box.x + box.width).toBeLessThanOrEqual(surface.x + surface.width - 7);
  }
});

test('keeps mobile stickers visible and touch-draggable without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openDesktop(page);
  const note = page.locator('[data-desktop-sticker="note"]');
  const grid = page.locator('[data-desktop-sticker="grid"]');
  await expect(note).toBeVisible();
  await expect(grid).toBeVisible();
  const box = await grid.boundingBox();
  await grid.dispatchEvent('pointerdown', {
    pointerId: 41,
    pointerType: 'touch',
    isPrimary: true,
    clientX: box.x + 20,
    clientY: box.y + 20,
  });
  await grid.dispatchEvent('pointermove', {
    pointerId: 41,
    pointerType: 'touch',
    isPrimary: true,
    clientX: box.x + 70,
    clientY: box.y - 20,
  });
  await grid.dispatchEvent('pointerup', {
    pointerId: 41,
    pointerType: 'touch',
    isPrimary: true,
    clientX: box.x + 70,
    clientY: box.y - 20,
  });
  await expect(grid).toHaveAttribute('data-position-mode', 'left');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('destroys every advanced desktop listener without errors', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.destroy());
  await page.getByTestId('desktop-surface').click({ position: { x: 500, y: 400 } });
  await page.locator('[data-desktop-sticker="note"]').dispatchEvent('pointerdown', {
    pointerId: 2,
    pointerType: 'mouse',
    isPrimary: true,
    button: 0,
    clientX: 100,
    clientY: 100,
  });
  await expect(page.locator('[data-transient-star]')).toHaveCount(0);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
