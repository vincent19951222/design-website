import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function launchHome(page) {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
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
  await expect(page.locator('[data-window-layer]')).toBeEmpty();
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
});
