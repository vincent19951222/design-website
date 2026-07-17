import { expect, test } from '@playwright/test';

async function finishHomeDesktop(page) {
  await expect.poll(() => page.evaluate(() => Boolean(window.__homeApp))).toBe(true);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'zoomingIn',
    { timeout: 3000 },
  );
  await page.evaluate(() => window.__homeApp.finishZoom());
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'desktop',
  );
}

test('mounts only Home and unlocks the Pill at terminal Ready', async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
  await page.goto('/');
  await expect(page.getByTestId('home-experience')).toBeVisible();
  await expect(page.getByTestId('works-page')).toHaveCount(0);
  await expect(page.locator('[data-system-frame]')).toHaveCount(0);
  await expect(page.locator('[data-site-pill]')).toBeHidden();
  await page.evaluate(() => window.__homeApp.finishIntro());
  await expect(page.locator('[data-site-pill]')).toBeVisible();
  await expect(page.locator('[data-site-route="home"]')).toHaveAttribute('aria-current', 'page');
  await page.locator('[data-site-route="works"]').click();
  await page.keyboard.press('Enter');
  await page.locator('[data-site-route="home"]').click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
});

test('deep-links to Works without mounting Home or requesting Canvas', async ({ page }) => {
  const canvasRequests = [];
  page.on('request', (request) => {
    if (request.url().includes('/infinite-canvas.html?embed=site')) canvasRequests.push(request.url());
  });
  await page.goto('/#works');
  await expect(page.getByTestId('works-page')).toBeVisible();
  await expect(page.getByTestId('home-experience')).toHaveCount(0);
  await expect(page.locator('[data-system-frame]')).toHaveCount(0);
  await expect(page.locator('[data-site-route="works"]')).toHaveAttribute('aria-current', 'page');
  expect(canvasRequests).toEqual([]);
});

test('normalizes #home and unknown hashes to the canonical Home URL', async ({ page }) => {
  await page.goto('/#home');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('home-experience')).toBeVisible();
  await page.goto('/#not-a-route');
  await expect(page).toHaveURL(/\/$/);
});

test('preserves the mounted Home desktop and windows across route changes', async ({ page }) => {
  await page.goto('/');
  await finishHomeDesktop(page);
  const movedIcon = page.locator('[data-desktop-icon="project-library"]');
  const iconBox = await movedIcon.boundingBox();
  await page.mouse.move(iconBox.x + iconBox.width / 2, iconBox.y + iconBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(iconBox.x + iconBox.width / 2 - 90, iconBox.y + iconBox.height / 2 + 70, { steps: 6 });
  await page.mouse.up();
  const movedLeft = await movedIcon.evaluate((element) => element.style.left);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await expect(page.locator('[data-window-resource="learning-notes"]')).toBeVisible();
  await page.locator('[data-site-route="works"]').click();
  await expect(page.getByTestId('works-page')).toBeVisible();
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot().running)).toBe(false);
  await page.locator('[data-site-route="home"]').click();
  await expect(page.locator('[data-window-resource="learning-notes"]')).toBeVisible();
  await expect(movedIcon).toHaveAttribute('data-position-mode', 'left');
  expect(await movedIcon.evaluate((element) => element.style.left)).toBe(movedLeft);
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot().running)).toBe(true);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'desktop');
});

test('loads one System iframe and preserves its identity and Canvas state', async ({ page }) => {
  const canvasRequests = [];
  page.on('request', (request) => {
    if (request.url().includes('/infinite-canvas.html?embed=site')) canvasRequests.push(request.url());
  });
  await page.goto('/#system');
  await expect(page.getByTestId('home-experience')).toHaveCount(0);
  await expect(page.getByTestId('works-page')).toHaveCount(0);
  const iframe = page.locator('[data-system-frame]');
  await expect(iframe).toHaveAttribute('src', '/infinite-canvas.html?embed=site');
  await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
  await iframe.evaluate((element) => { element.dataset.identity = 'persistent-system'; });
  await page.frameLocator('[data-system-frame]').locator('[data-action="zoom-in"]').click();
  const zoom = await page.frameLocator('[data-system-frame]').locator('[data-zoom-label]').textContent();
  await page.locator('[data-site-route="works"]').click();
  await page.locator('[data-site-route="system"]').click();
  await expect(iframe).toHaveAttribute('data-identity', 'persistent-system');
  await expect(page.frameLocator('[data-system-frame]').locator('[data-zoom-label]')).toHaveText(zoom);
  expect(canvasRequests).toHaveLength(1);
});

test('routes embedded Canvas Back to Works through the parent once', async ({ page }) => {
  await page.goto('/#system');
  const frame = page.frameLocator('[data-system-frame]');
  await expect(frame.getByTestId('canvas-viewport')).toBeVisible();
  await frame.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
  await expect(page.locator('[data-system-frame]')).toHaveCount(1);
});

test('ignores invalid parent messages', async ({ page }) => {
  await page.goto('/#system');
  await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
  await page.evaluate(() => {
    window.postMessage({ type: 'site:navigate', route: 'home' }, window.location.origin);
    window.postMessage({ type: 'site:navigate', route: 'works' }, 'https://invalid.test');
  });
  await expect(page).toHaveURL(/\/#system$/);
});

test('shows a local System failure fallback and retries the same iframe', async ({ page }) => {
  await page.goto('/#system');
  const iframe = page.locator('[data-system-frame]');
  await iframe.dispatchEvent('error');
  await expect(page.locator('[data-system-failure]')).toBeVisible();
  await expect(page.locator('[data-system-failure] a')).toHaveAttribute(
    'href',
    '/infinite-canvas.html',
  );
  await page.locator('[data-system-retry]').click();
  await expect(page.locator('[data-system-frame]')).toHaveCount(1);
  await expect(iframe).toHaveAttribute('src', '/infinite-canvas.html?embed=site');
});

test('supports browser Back and Forward without remounting pages', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.locator('[data-site-route="works"]').click();
  await page.locator('[data-site-route="system"]').click();
  await page.goBack();
  await expect(page).toHaveURL(/\/#works$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/#works$/);
});

test('applies route metadata and scroll policy', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/site-scroll-locked/);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1000);
  await page.evaluate(() => window.__homeApp.finishZoom());
  await expect(page.locator('html')).not.toHaveClass(/site-scroll-locked/);
  await page.locator('[data-site-route="works"]').click();
  await expect(page).toHaveTitle('Learning Portfolio');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'A portfolio of learning systems, interactive tools, visual experiments, and practical notes.',
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Learning Portfolio');
  await expect(page.locator('html')).not.toHaveClass(/site-scroll-locked/);
  await page.locator('[data-site-route="system"]').click();
  await expect(page).toHaveTitle('Infinite Canvas System — Learning Portfolio');
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    'A persistent spatial learning system for arranging notes, images, ideas, and connections.',
  );
  await expect(page.locator('html')).toHaveClass(/site-scroll-locked/);
});

test('keeps reduced-motion navigation fully reachable', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('[data-site-pill]')).toBeVisible();
  await page.locator('[data-site-route="system"]').click();
  await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
  await page.locator('[data-site-route="works"]').click();
  await expect(page.getByTestId('works-page')).toBeVisible();
  await context.close();
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
  { name: '844x390', width: 844, height: 390 },
]) {
  test(`keeps all integrated routes free of horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const route of ['/#works', '/#system']) {
      await page.goto(route);
      await expect(page.locator('[data-site-pill]')).toBeVisible();
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      if (route === '/#system') {
        await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
        const frameOverflow = await page.frameLocator('[data-system-frame]').locator('body').evaluate(() => ({
          document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          body: document.body.scrollWidth - document.body.clientWidth,
        }));
        expect(frameOverflow.document).toBeLessThanOrEqual(0);
        expect(frameOverflow.body).toBeLessThanOrEqual(0);
      }
      if (viewport.width === 390) {
        const targets = await page.locator('[data-site-pill] a').evaluateAll((links) =>
          links.map((link) => link.getBoundingClientRect().height));
        targets.forEach((height) => expect(height).toBeGreaterThanOrEqual(44));
        if (route === '/#system') {
          const pillBox = await page.locator('[data-site-pill]').boundingBox();
          const zoomBox = await page.frameLocator('[data-system-frame]').locator('.zoom-dock').boundingBox();
          const overlaps = !(
            zoomBox.x + zoomBox.width <= pillBox.x
            || pillBox.x + pillBox.width <= zoomBox.x
            || zoomBox.y + zoomBox.height <= pillBox.y
            || pillBox.y + pillBox.height <= zoomBox.y
          );
          expect(overlaps).toBe(false);
        }
      }
    }
  });
}

test('reports zero page and console errors across the integrated routes', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.locator('[data-site-route="works"]').click();
  await page.locator('[data-site-route="system"]').click();
  await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
  expect(errors).toEqual([]);
});
