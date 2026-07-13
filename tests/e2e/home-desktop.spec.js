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

async function captureOpenIntents(page) {
  await page.evaluate(() => {
    window.__desktopOpenIntents = [];
    document.addEventListener('home:desktop-open-intent', (event) => {
      window.__desktopOpenIntents.push(event.detail);
    });
  });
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

test('renders two operable named stickers', async ({ page }) => {
  await openDesktop(page);
  const note = page.getByRole('img', { name: 'Build, test, learn sticker' });
  const grid = page.getByRole('img', { name: 'Practice number 03 sticker' });
  await expect(note).toHaveCount(1);
  await expect(grid).toHaveCount(1);
  await expect(note).toHaveAttribute('data-desktop-sticker', 'note');
  await expect(grid).toHaveAttribute('data-desktop-sticker', 'grid');
  await expect(note).toHaveAttribute('tabindex', '0');
  await expect(grid).toHaveAttribute('tabindex', '0');
});

test('selects one icon and clears selection from the desktop surface', async ({ page }) => {
  await openDesktop(page);
  const notes = page.locator('[data-desktop-icon="learning-notes"]');
  const library = page.locator('[data-desktop-icon="project-library"]');
  await notes.click();
  await expect(notes).toHaveClass(/is-selected/);
  await expect(notes).toHaveAttribute('aria-pressed', 'true');
  await library.click();
  await expect(notes).not.toHaveClass(/is-selected/);
  await expect(library).toHaveClass(/is-selected/);
  await page.getByTestId('desktop-surface').click({ position: { x: 700, y: 500 } });
  await expect(library).not.toHaveClass(/is-selected/);
});

test('waits for the drag threshold, constrains the icon, and does not open it', async ({
  page,
}) => {
  await openDesktop(page);
  await captureOpenIntents(page);
  const surface = page.getByTestId('desktop-surface');
  const notes = page.locator('[data-desktop-icon="learning-notes"]');
  const start = await notes.boundingBox();
  const surfaceBox = await surface.boundingBox();
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
  await page.mouse.down();
  await page.mouse.move(start.x + start.width / 2 - 3, start.y + start.height / 2);
  await expect(notes).not.toHaveAttribute('data-position-mode', 'left');
  await page.mouse.move(surfaceBox.x - 200, surfaceBox.y + surfaceBox.height + 200, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(notes).toHaveAttribute('data-position-mode', 'left');
  const end = await notes.boundingBox();
  expect(end.x).toBeGreaterThanOrEqual(surfaceBox.x + 7);
  expect(end.y).toBeLessThanOrEqual(surfaceBox.y + surfaceBox.height - end.height - 7);
  expect(await page.evaluate(() => window.__desktopOpenIntents)).toEqual([]);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('emits one mouse open intent from a desktop double click', async ({ page }) => {
  await openDesktop(page);
  await captureOpenIntents(page);
  await page.locator('[data-desktop-icon="canvas-lab"]').dblclick();
  const intents = await page.evaluate(() => window.__desktopOpenIntents);
  expect(intents).toHaveLength(1);
  expect(intents[0]).toMatchObject({
    id: 'canvas-lab',
    resourceUrl: '/infinite-canvas.html',
    inputType: 'mouse',
  });
  await expect(page.locator('[data-window-resource="canvas-lab"]')).toHaveCount(1);
});

test('keeps the inspected Zoom midpoint stable after Resize', async ({ page }) => {
  await launchHome(page);
  await page.clock.runFor(960);
  await page.evaluate(() => window.__homeApp.seekZoom(0.5));
  const before = await page.locator('[data-testid="macbook"]').evaluate((element) => ({
    transform: element.style.transform,
    progress: getComputedStyle(document.querySelector('[data-testid="home-experience"]'))
      .getPropertyValue('--zoom-inspection-progress')
      .trim(),
  }));
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await page.clock.runFor(20);
  const after = await page.locator('[data-testid="macbook"]').evaluate((element) => ({
    transform: element.style.transform,
    progress: getComputedStyle(document.querySelector('[data-testid="home-experience"]'))
      .getPropertyValue('--zoom-inspection-progress')
      .trim(),
  }));
  expect(before.progress).toBe('0.5');
  expect(after.progress).toBe('0.5');
  expect(after.transform).not.toBe(before.transform);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'zoomingIn',
  );
});

test('keeps the full state flow with reduced motion', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFreshHome(page);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introReady',
  );
  await page.keyboard.press('Enter');
  await page.clock.runFor(120);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'zoomingIn',
  );
  await page.clock.runFor(120);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`has no horizontal overflow on the desktop at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openDesktop(page);
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
}

test('enters the desktop without page or console errors', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await openDesktop(page);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test.describe('touch icon strategy', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('selects on the first tap and emits one intent on the second tap', async ({ page }) => {
    await openDesktop(page);
    await captureOpenIntents(page);
    const notes = page.locator('[data-desktop-icon="learning-notes"]');
    const box = await notes.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(notes).toHaveClass(/is-selected/);
    expect(await page.evaluate(() => window.__desktopOpenIntents)).toEqual([]);
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    const intents = await page.evaluate(() => window.__desktopOpenIntents);
    expect(intents).toHaveLength(1);
    expect(intents[0]).toMatchObject({ id: 'learning-notes', inputType: 'touch' });
  });

  test('keeps selection, dragging, opening, and overflow operable at 390x844', async ({ page }) => {
    await openDesktop(page);
    await captureOpenIntents(page);
    const surface = page.getByTestId('desktop-surface');
    const notes = page.locator('[data-desktop-icon="learning-notes"]');
    const start = await notes.boundingBox();
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(48, 520, { steps: 8 });
    await page.mouse.up();
    await expect(notes).toHaveAttribute('data-position-mode', 'left');
    await page.clock.runFor(351);
    await surface.click({ position: { x: 280, y: 650 } });
    await expect(notes).not.toHaveClass(/is-selected/);
    const moved = await notes.boundingBox();
    await page.touchscreen.tap(moved.x + moved.width / 2, moved.y + moved.height / 2);
    await page.touchscreen.tap(moved.x + moved.width / 2, moved.y + moved.height / 2);
    expect(await page.evaluate(() => window.__desktopOpenIntents)).toHaveLength(1);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
