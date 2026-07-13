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

async function completeLoop(page) {
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await page.keyboard.press('Enter');
  await page.clock.runFor(500);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
}

test('keeps the desktop live at the top, locks during exit, and restores on rewind', async ({
  page,
}) => {
  await openDesktop(page);
  const icon = page.locator('[data-desktop-icon="learning-notes"]');
  await icon.dblclick();
  const sticker = page.locator('[data-desktop-sticker="note"]');
  const stickerBox = await sticker.boundingBox();
  await page.mouse.move(stickerBox.x + 20, stickerBox.y + 20);
  await page.mouse.down();
  await page.mouse.move(stickerBox.x + 110, stickerBox.y + 90);
  await page.mouse.up();
  await icon.click();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await expect(icon).toHaveClass(/is-selected/);
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
  await expect(page.locator('[data-exit-cue]')).toBeVisible();

  await page.evaluate(() => window.__homeApp.seekExit(0.25));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'exiting',
  );
  await expect(page.locator('[data-desktop-host]')).toHaveAttribute('inert', '');
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await expect(icon).toHaveClass(/is-selected/);
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot().running)).toBe(
    false,
  );

  await page.evaluate(() => window.__homeApp.seekExit(0));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
  await expect(page.locator('[data-desktop-host]')).not.toHaveAttribute('inert', '');
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
});

test('uses native blank-desktop scroll and the cue for the same exit scene', async ({ page }) => {
  await openDesktop(page);
  await page.clock.resume();
  const surface = await page.getByTestId('desktop-surface').boundingBox();
  await page.mouse.move(surface.x + surface.width * 0.62, surface.y + surface.height * 0.72);
  await page.mouse.wheel(0, 450);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'exiting',
  );
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
  await page.locator('[data-exit-cue]').focus();
  await expect(page.locator('[data-exit-cue]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.__homeApp.getState())).toBe('goodbye');
  await page.evaluate(() => window.__homeApp.seekExit(0.5));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'exiting',
  );
  await page.evaluate(() => window.__homeApp.seekExit(0));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
});

test('reaches Goodbye and deduplicates Back to Start', async ({ page }) => {
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'goodbye',
  );
  await expect(page.locator('[data-loop-live-region]')).toContainText('Session complete');
  const back = page.locator('[data-back-to-start]');
  await back.click();
  await back.click({ force: true });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'loopTyping',
  );
  expect(await page.evaluate(() => window.__homeApp.getLoopSnapshot().requested)).toBe(true);
});

test('waits for terminal readiness, then returns to a fresh desktop once', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  const note = page.locator('[data-desktop-sticker="note"]');
  const box = await note.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 140, box.y + 120);
  await page.mouse.up();
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'loopTyping',
  );
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'loopReady',
  );
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.clock.runFor(500);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await expect(page.locator('[data-desktop-icon][aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('[data-desktop-sticker="note"]')).not.toHaveAttribute(
    'data-position-mode',
    'left',
  );
  await expect(page.getByTestId('desktop-surface')).toBeFocused();
});

test('starts one loop after 96px of continued wheel input', async ({ page }) => {
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.evaluate(() => {
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 48 }));
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 48 }));
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 200 }));
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'loopTyping',
  );
  expect(await page.evaluate(() => window.__homeApp.getLoopSnapshot().requested)).toBe(true);
});

test('starts one loop after a 48px Goodbye touch continuation', async ({ page }) => {
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-exit-sticky]').evaluate((element) => {
    element.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 4,
        clientY: 300,
      }),
    );
    element.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 4,
        clientY: 252,
      }),
    );
    element.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 4,
        clientY: 180,
      }),
    );
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'loopTyping',
  );
  expect(await page.evaluate(() => window.__homeApp.getLoopSnapshot().requested)).toBe(true);
});

test('completes two full exit and restart loops', async ({ page }) => {
  await openDesktop(page);
  await completeLoop(page);
  await completeLoop(page);
  expect(await page.evaluate(() => window.__homeApp.getState())).toBe('desktop');
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await expect(page.locator('[data-exit-cue]')).toBeVisible();
});

test('uses a discrete Goodbye crossfade under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.seekExit(0.1));
  expect(
    await page.getByTestId('home-experience').evaluate((element) => ({
      desktopOpacity: element.style.getPropertyValue('--exit-desktop-opacity'),
      goodbyeOpacity: element.style.getPropertyValue('--exit-goodbye-opacity'),
    })),
  ).toEqual({ desktopOpacity: '1', goodbyeOpacity: '0' });
  await page.evaluate(() => window.__homeApp.seekExit(0.25));
  expect(
    await page.getByTestId('home-experience').evaluate((element) => ({
      desktopOpacity: element.style.getPropertyValue('--exit-desktop-opacity'),
      goodbyeOpacity: element.style.getPropertyValue('--exit-goodbye-opacity'),
    })),
  ).toEqual({ desktopOpacity: '0', goodbyeOpacity: '1' });
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await page.locator('[data-loop-return]').click();
  await page.clock.runFor(220);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
});

test.describe('mobile exit and loop', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('keeps cue, Goodbye, touch restart, and fresh desktop operable', async ({ page }) => {
    await openDesktop(page);
    await expect(page.locator('[data-exit-cue]')).toBeVisible();
    await page.evaluate(() => window.__homeApp.finishExit());
    const backBox = await page.locator('[data-back-to-start]').boundingBox();
    expect(backBox.height).toBeGreaterThanOrEqual(44);
    await page.locator('[data-exit-sticky]').evaluate((element) => {
      element.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'touch',
          pointerId: 8,
          clientY: 340,
        }),
      );
      element.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          pointerType: 'touch',
          pointerId: 8,
          clientY: 292,
        }),
      );
    });
    await page.evaluate(() => window.__homeApp.finishLoopTyping());
    const returnBox = await page.locator('[data-loop-return]').boundingBox();
    expect(returnBox.height).toBeGreaterThanOrEqual(44);
    await page.locator('[data-loop-return]').click();
    await page.clock.runFor(500);
    await expect(page.getByTestId('home-experience')).toHaveAttribute(
      'data-home-state',
      'desktop',
    );
    const overflow = await page.evaluate(() => ({
      document:
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
});

test('keeps Exit and Goodbye inside 1280x720 without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page.locator('[data-exit-macbook]')).toBeVisible();
  await expect(page.locator('[data-back-to-start]')).toBeVisible();
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
});

test('keeps window, icon, star, and sticker behavior after a completed loop', async ({ page }) => {
  await openDesktop(page);
  await completeLoop(page);
  const icon = page.locator('[data-desktop-icon="learning-notes"]');
  await icon.click();
  await expect(icon).toHaveClass(/is-selected/);
  await icon.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await page.locator('[data-window-close]').click();
  await page.getByTestId('desktop-surface').click({ position: { x: 620, y: 480 } });
  await expect(page.locator('[data-transient-star]')).toHaveCount(1);
  const sticker = page.locator('[data-desktop-sticker="note"]');
  const box = await sticker.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 80, box.y + 70);
  await page.mouse.up();
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
});

test('reports zero page and console errors across exit and loop', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await openDesktop(page);
  await completeLoop(page);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
