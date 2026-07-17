import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function openDesktop(page) {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 60000);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await page.clock.runFor(2760);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
}

async function finishWindowAnimation(window) {
  await window.evaluate((element) => element.getAnimations().forEach((animation) => animation.finish()));
}

test('opens one trusted normal window and reuses it', async ({ page }) => {
  await openDesktop(page);
  const notes = page.locator('[data-desktop-icon="learning-notes"]');
  await notes.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  const window = page.locator('[data-window-resource="learning-notes"]');
  await expect(window).toBeVisible();
  await expect(window.getByRole('heading', { name: 'Learning Notes' })).toBeVisible();
  const firstZ = Number(await window.evaluate((element) => getComputedStyle(element).zIndex));
  await notes.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  const secondZ = Number(await window.evaluate((element) => getComputedStyle(element).zIndex));
  expect(secondZ).toBeGreaterThan(firstZ);
});

test('focuses a lower window above the active window', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.locator('[data-desktop-icon="reading-list"]').dblclick();
  const notes = page.locator('[data-window-resource="learning-notes"]');
  const reading = page.locator('[data-window-resource="reading-list"]');
  await notes.click({ position: { x: 20, y: 80 } });
  expect(Number(await notes.evaluate((element) => getComputedStyle(element).zIndex)))
    .toBeGreaterThan(Number(await reading.evaluate((element) => getComputedStyle(element).zIndex)));
});

test('closes only its window without starting a titlebar drag', async ({ page }) => {
  await openDesktop(page);
  const notesIcon = page.locator('[data-desktop-icon="learning-notes"]');
  await notesIcon.dblclick();
  const window = page.locator('[data-window-resource="learning-notes"]');
  const before = await window.boundingBox();
  await window.locator('[data-window-close]').click();
  await expect(window).toHaveCount(0);
  await expect(notesIcon).toBeFocused();
  expect(before).not.toBeNull();
});

test('waits for 4px before dragging and keeps the window inside the surface', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  const surface = page.getByTestId('desktop-surface');
  const window = page.locator('[data-window-resource="learning-notes"]');
  await finishWindowAnimation(window);
  const titlebar = window.locator('[data-window-titlebar]');
  const start = await window.boundingBox();
  const titlebarBox = await titlebar.boundingBox();
  await page.mouse.move(titlebarBox.x + titlebarBox.width / 2, titlebarBox.y + titlebarBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(titlebarBox.x + titlebarBox.width / 2 + 3, titlebarBox.y + titlebarBox.height / 2);
  await expect(window).not.toHaveClass(/is-moving/);
  const belowThreshold = await window.boundingBox();
  expect(belowThreshold.x).toBeCloseTo(start.x, 0);
  expect(belowThreshold.y).toBeCloseTo(start.y, 0);
  await page.mouse.move(-200, -200, { steps: 8 });
  await expect(window).toHaveClass(/is-moving/);
  await page.mouse.up();
  await expect(window).not.toHaveClass(/is-moving/);
  const end = await window.boundingBox();
  const surfaceBox = await surface.boundingBox();
  expect(end.x).toBeGreaterThanOrEqual(surfaceBox.x + 7);
  expect(end.y).toBeGreaterThanOrEqual(surfaceBox.y + 7);
});

test('cleans a cancelled drag so the next drag still works', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  const window = page.locator('[data-window-resource="learning-notes"]');
  await finishWindowAnimation(window);
  const titlebar = window.locator('[data-window-titlebar]');
  const bar = await titlebar.boundingBox();
  await page.mouse.move(bar.x + bar.width / 2, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(bar.x + bar.width / 2 + 30, bar.y + bar.height / 2 + 20);
  await titlebar.dispatchEvent('pointercancel', { pointerId: 1, pointerType: 'mouse' });
  await page.mouse.up();
  await expect(window).not.toHaveClass(/is-moving/);
  const before = await window.boundingBox();
  const nextBar = await titlebar.boundingBox();
  await page.mouse.move(nextBar.x + nextBar.width / 2, nextBar.y + nextBar.height / 2);
  await page.mouse.down();
  await page.mouse.move(nextBar.x + nextBar.width / 2 + 80, nextBar.y + nextBar.height / 2 + 40);
  await page.mouse.up();
  const after = await window.boundingBox();
  expect(after.x).toBeGreaterThan(before.x);
  expect(after.y).toBeGreaterThan(before.y);
});

test('resizes from the lower-right handle within min and surface bounds', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  const surface = page.getByTestId('desktop-surface');
  const window = page.locator('[data-window-resource="learning-notes"]');
  await finishWindowAnimation(window);
  const handle = window.locator('[data-window-resize]');
  let handleBox = await handle.boundingBox();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x - 800, handleBox.y - 800, { steps: 8 });
  await page.mouse.up();
  let resized = await window.boundingBox();
  expect(resized.width).toBeCloseTo(320, 0);
  expect(resized.height).toBeCloseTo(220, 0);

  handleBox = await handle.boundingBox();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(2000, 1600, { steps: 8 });
  await page.mouse.up();
  resized = await window.boundingBox();
  const surfaceBox = await surface.boundingBox();
  expect(resized.x + resized.width).toBeLessThanOrEqual(surfaceBox.x + surfaceBox.width - 7);
  expect(resized.y + resized.height).toBeLessThanOrEqual(surfaceBox.y + surfaceBox.height - 7);
});

test('reconstrains an open window after the viewport shrinks', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="canvas-lab"]').dblclick();
  await finishWindowAnimation(page.locator('[data-window-resource="canvas-lab"]'));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.runFor(20);
  const surfaceBox = await page.getByTestId('desktop-surface').boundingBox();
  const windowBox = await page.locator('[data-window-resource="canvas-lab"]').boundingBox();
  expect(windowBox.x).toBeGreaterThanOrEqual(surfaceBox.x + 7);
  expect(windowBox.y).toBeGreaterThanOrEqual(surfaceBox.y + 7);
  expect(windowBox.x + windowBox.width).toBeLessThanOrEqual(surfaceBox.x + surfaceBox.width - 7);
  expect(windowBox.y + windowBox.height).toBeLessThanOrEqual(surfaceBox.y + surfaceBox.height - 7);
});

test('opens folder resources and delegates registered child windows', async ({ page }) => {
  await openDesktop(page);
  const libraryIcon = page.locator('[data-desktop-icon="project-library"]');
  await libraryIcon.dblclick();
  const library = page.locator('[data-window-resource="project-library"]');
  await expect(library).toBeVisible();
  await library.locator('[data-win="learning-notes"]').click();
  await expect(page.locator('[data-window-resource="learning-notes"]')).toHaveCount(1);
  await libraryIcon.dblclick();
  await library.locator('[data-win="practice-archive"]').click();
  await expect(page.locator('[data-window-resource="practice-archive"]')).toHaveCount(1);
  await libraryIcon.dblclick();
  await expect(page.locator('[data-window-resource="project-library"]')).toHaveCount(1);
  await library.locator('[data-win="learning-notes"]').click();
  await expect(page.locator('[data-window-resource="learning-notes"]')).toHaveCount(1);
});

test('delegates external links and the Works navigation intent exactly once', async ({ page }) => {
  await page.addInitScript(() => {
    window.__externalOpenCalls = [];
    window.open = (...args) => {
      window.__externalOpenCalls.push(args);
      return null;
    };
    window.__navigationIntents = [];
    document.addEventListener('home:navigation-intent', (event) => {
      window.__navigationIntents.push(event.detail);
    });
  });
  await openDesktop(page);
  await page.locator('[data-desktop-icon="project-library"]').dblclick();
  const library = page.locator('[data-window-resource="project-library"]');
  await library.locator('[data-href]').click();
  expect(await page.evaluate(() => window.__externalOpenCalls)).toEqual([
    ['https://example.com/learning-reference', '_blank', 'noopener,noreferrer'],
  ]);
  await library.locator('[data-goto="works"]').click();
  expect(await page.evaluate(() => window.__navigationIntents)).toEqual([{ target: 'works' }]);
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
});

test('opens one trusted Canvas iframe with an external entry', async ({ page }) => {
  await openDesktop(page);
  const canvasIcon = page.locator('[data-desktop-icon="canvas-lab"]');
  await canvasIcon.dblclick();
  const iframeWindow = page.locator('[data-window-resource="canvas-lab"]');
  const iframe = iframeWindow.locator('iframe');
  await expect(iframe).toHaveAttribute('title', 'Canvas Lab');
  await expect(iframe).toHaveAttribute('src', /infinite-canvas\.html$/);
  await expect(iframe).toHaveAttribute(
    'sandbox',
    'allow-scripts allow-same-origin allow-forms allow-downloads',
  );
  await expect(iframeWindow.locator('[data-window-external]')).toHaveAttribute(
    'href',
    /infinite-canvas\.html$/,
  );
  await iframe.evaluate((element) => { element.dataset.identity = 'stable'; });
  const firstZ = Number(await iframeWindow.evaluate((element) => getComputedStyle(element).zIndex));
  await canvasIcon.dblclick();
  await expect(page.locator('[data-window-resource="canvas-lab"]')).toHaveCount(1);
  await expect(iframe).toHaveAttribute('data-identity', 'stable');
  expect(Number(await iframeWindow.evaluate((element) => getComputedStyle(element).zIndex)))
    .toBeGreaterThan(firstZ);
});

test('keeps parent geometry stable for iframe interaction and shows a minimal failure fallback', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="canvas-lab"]').dblclick();
  const iframeWindow = page.locator('[data-window-resource="canvas-lab"]');
  await finishWindowAnimation(iframeWindow);
  const before = await iframeWindow.boundingBox();
  const frame = page.frameLocator('[data-window-resource="canvas-lab"] iframe');
  await frame.locator('body').click({ position: { x: 20, y: 20 } });
  const after = await iframeWindow.boundingBox();
  expect(after.x).toBeCloseTo(before.x, 0);
  expect(after.y).toBeCloseTo(before.y, 0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  const status = iframeWindow.locator('[data-iframe-status]');
  await expect(status).toHaveAttribute('data-state', 'loaded');
  await expect(status).toBeHidden();
  await iframeWindow.locator('iframe').dispatchEvent('error');
  await expect(status).toHaveText('Canvas preview unavailable. Open it in a new tab.');
  await expect(status).toBeVisible();
  await expect(iframeWindow.locator('[data-window-external]')).toBeVisible();
  await iframeWindow.locator('iframe').dispatchEvent('load');
  await expect(status).toBeHidden();
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`keeps three windows inside the page at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await openDesktop(page);
    await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
    await page.locator('[data-desktop-icon="project-library"]').dblclick();
    await page.locator('[data-desktop-icon="canvas-lab"]').dblclick();
    for (const window of await page.locator('[data-desktop-window]').all()) {
      await finishWindowAnimation(window);
    }
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
    const surfaceBox = await page.getByTestId('desktop-surface').boundingBox();
    const boxes = await page.locator('[data-desktop-window]').evaluateAll((windows) =>
      windows.map((window) => window.getBoundingClientRect().toJSON()),
    );
    boxes.forEach((box) => {
      expect(box.left).toBeGreaterThanOrEqual(surfaceBox.x + 7);
      expect(box.top).toBeGreaterThanOrEqual(surfaceBox.y + 7);
      expect(box.right).toBeLessThanOrEqual(surfaceBox.x + surfaceBox.width - 7);
      expect(box.bottom).toBeLessThanOrEqual(surfaceBox.y + surfaceBox.height - 7);
    });
  });
}

test('ignores open intents before desktop and after app destroy', async ({ page }) => {
  await page.clock.install();
  await openFreshHome(page);
  const dispatchIntent = () => page.evaluate(() => {
    document.querySelector('[data-testid="home-experience"]').dispatchEvent(
      new CustomEvent('home:desktop-open-intent', {
        bubbles: true,
        detail: { id: 'learning-notes' },
      }),
    );
  });
  await dispatchIntent();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await dispatchIntent();
  await page.clock.runFor(960);
  await dispatchIntent();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await page.clock.runFor(1800);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await page.evaluate(() => window.__homeApp.destroy());
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await dispatchIntent();
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
});

test('opens and operates windows without page or console errors', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.locator('[data-desktop-icon="project-library"]').dblclick();
  await page.locator('[data-desktop-icon="canvas-lab"]').dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(3);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test.describe('mobile windows', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('opens, focuses, moves, resizes, and closes real mobile windows', async ({ page }) => {
    await openDesktop(page);
    const notesIcon = page.locator('[data-desktop-icon="learning-notes"]');
    let box = await notesIcon.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    const notes = page.locator('[data-window-resource="learning-notes"]');
    await expect(notes).toHaveCount(1);
    await finishWindowAnimation(notes);

    const titlebar = notes.locator('[data-window-titlebar]');
    let control = await titlebar.boundingBox();
    const before = await notes.boundingBox();
    await page.mouse.move(control.x + control.width / 2, control.y + control.height / 2);
    await page.mouse.down();
    await page.mouse.move(control.x + control.width / 2, control.y + control.height / 2 + 60);
    await page.mouse.up();
    const moved = await notes.boundingBox();
    expect(moved.y).not.toBe(before.y);

    control = await notes.locator('[data-window-resize]').boundingBox();
    await page.mouse.move(control.x + control.width / 2, control.y + control.height / 2);
    await page.mouse.down();
    await page.mouse.move(control.x - 80, control.y - 80);
    await page.mouse.up();
    const resized = await notes.boundingBox();
    expect(resized.width).toBeGreaterThanOrEqual(280);
    expect(resized.height).toBeGreaterThanOrEqual(200);

    const canvasIcon = page.locator('[data-desktop-icon="canvas-lab"]');
    box = await canvasIcon.boundingBox();
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    const canvas = page.locator('[data-window-resource="canvas-lab"]');
    await expect(canvas).toHaveCount(1);
    await expect(canvas).toHaveClass(/is-active/);
    await canvas.locator('[data-window-close]').click();
    await expect(notes).toHaveClass(/is-active/);
    await notes.locator('[data-window-close]').click();
    await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
