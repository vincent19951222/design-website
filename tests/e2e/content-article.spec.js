import { expect, test } from '@playwright/test';

test('opens Domain Basics as a real static article', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Domain Basics');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block]')).toHaveCount(11);
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});

test('connects Domain Basics to the approved Deployment article', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.locator('[data-article-previous]')).toContainText('Start of series');
  await expect(page.locator('[data-article-previous]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-article-next]')).toContainText('Deployment Notes');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/deployment-notes/');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
});

test('keeps article internal and external link semantics explicit', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  const external = page.locator('.content-link-list a[href^="https://"]');
  await expect(external).toHaveAttribute('target', '_blank');
  await expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('.content-demo__link')).toHaveAttribute('href', '/infinite-canvas.html');
});

test('tracks sections and uses the mobile expandable TOC', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tutorials/domain-basics/');
  const toc = page.locator('[data-content-toc]');
  await expect(toc).not.toHaveAttribute('open', '');
  await toc.locator('summary').click();
  await expect(toc).toHaveAttribute('open', '');
  await toc.locator('[data-toc-link="connect-the-records"]').click();
  await expect(page).toHaveURL(/#connect-the-records$/);
  await expect(toc).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-toc-link="connect-the-records"]'))
    .toHaveAttribute('aria-current', 'location');
});

test('copies a code block once and announces success', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-copy-code]').click();
  await expect(page.locator('[data-copy-code]')).toHaveText('Copied');
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Code copied to clipboard.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('192.0.2.24');
});

test('opens an article image and restores focus after Escape', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  const trigger = page.locator('[data-content-image]').first();
  await trigger.click();
  const viewer = page.locator('[data-content-viewer]');
  await expect(viewer).toHaveAttribute('open', '');
  await expect(viewer.locator('img')).toHaveAttribute('alt', /Domain/);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();
});

test('falls back without page errors when clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-copy-code]').click();
  await expect(page.locator('[data-copy-code]')).toHaveText('Copy unavailable');
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Copy is unavailable in this browser.');
});

test('keeps the reading flow usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tutorials/domain-basics/');
  expect(await page.evaluate(() => getComputedStyle(document.body).scrollBehavior)).toBe('auto');
  await page.locator('[data-toc-link="connect-the-records"]').click();
  await expect(page).toHaveURL(/#connect-the-records$/);
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`keeps Domain Basics usable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/tutorials/domain-basics/');
    await expect(page.locator('[data-content-section]')).toHaveCount(4);
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
    const targetHeights = await page.locator('[data-back-to-works], summary, [data-toc-link], [data-copy-code], [data-content-image], [data-close-viewer], .content-link-list a, .content-demo__link, .content-pagination__item[href]').evaluateAll((elements) =>
      elements.filter((element) => element.offsetParent !== null).map((element) => element.getBoundingClientRect().height));
    expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(44);
  });
}

test('uses a valid development reference override', async ({ page }) => {
  await page.route('**/reference-local/portfolio.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ pages: { 'domain-basics': {
      title: 'Private Local Reference',
      sections: [{ id: 'local-section', title: 'Local Section', blocks: [{ type: 'paragraph', text: 'Local-only copy.' }] }],
    } } }),
  }));
  await page.goto('/tutorials/domain-basics/?reference=1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Private Local Reference');
  await expect(page.locator('[data-content-section]')).toHaveCount(1);
});

test('silently falls back when the local reference is missing or invalid', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/tutorials/domain-basics/?reference=1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Domain Basics');
  expect(errors).toEqual([]);
});

test('shows project-owned image fallbacks without breaking the article', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/tutorials/domain-basics/');
  await page.locator('.content-cover img').evaluate((img) => img.dispatchEvent(new Event('error')));
  await expect(page.locator('.content-image-fallback').first()).toBeVisible();
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('returns to Works and exposes zero runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
  expect(errors).toEqual([]);
});

test('opens Deployment Notes with its release workflow', async ({ page }) => {
  await page.goto('/tutorials/deployment-notes/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deployment Notes');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block="code"]')).toHaveCount(2);
  await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', '/tutorials/domain-basics/');
  await expect(page.locator('[data-article-next]')).toContainText('Live Sharing Notes');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/live-sharing-notes/');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
});

test('copies Deployment code and returns to Works without errors', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tutorials/deployment-notes/');
  await page.locator('[data-copy-code]').first().click();
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Code copied to clipboard.');
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  expect(errors).toEqual([]);
});

test('opens Live Sharing Notes with its session structure', async ({ page }) => {
  await page.goto('/tutorials/live-sharing-notes/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Live Sharing Notes');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block="quote"]')).toHaveCount(1);
  await expect(page.locator('[data-content-block="gallery"]')).toHaveCount(1);
  await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', '/tutorials/deployment-notes/');
  await expect(page.locator('[data-article-next]')).toContainText('Creator Workflow Notes');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/creator-workflow-notes/');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
});

test('uses the Live Sharing mobile TOC without runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tutorials/live-sharing-notes/');
  const toc = page.locator('[data-content-toc]');
  await toc.locator('summary').click();
  await toc.locator('[data-toc-link="keep-the-room-involved"]').click();
  await expect(page).toHaveURL(/#keep-the-room-involved$/);
  await expect(toc).not.toHaveAttribute('open', '');
  expect(errors).toEqual([]);
});

test('opens Creator Workflow Notes with a reusable publishing loop', async ({ page }) => {
  await page.goto('/tutorials/creator-workflow-notes/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Creator Workflow Notes');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block="gallery"]')).toHaveCount(1);
  await expect(page.locator('[data-content-block="demo"]')).toHaveCount(1);
  await expect(page.locator('.content-demo__link')).toHaveAttribute('href', '/infinite-canvas.html');
  await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', '/tutorials/live-sharing-notes/');
  await expect(page.locator('[data-article-next]')).toContainText('Architecture to AI');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/architecture-to-ai/');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
});

test('navigates Creator Workflow sections without horizontal overflow', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tutorials/creator-workflow-notes/');
  await page.locator('[data-content-toc] summary').click();
  await page.locator('[data-toc-link="reflect-and-reuse"]').click();
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('opens Architecture to AI as the visual series endpoint', async ({ page }) => {
  await page.goto('/tutorials/architecture-to-ai/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Architecture to AI');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block="gallery"]')).toHaveCount(1);
  await expect(page.locator('[data-content-block="code"]')).toHaveCount(1);
  await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', '/tutorials/creator-workflow-notes/');
  await expect(page.locator('[data-article-next]')).toContainText('End of series');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('href');
});

test('opens an Architecture comparison image and restores focus', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/tutorials/architecture-to-ai/');
  const trigger = page.locator('[data-content-block="gallery"] [data-content-image]').first();
  await trigger.click();
  await expect(page.locator('[data-content-viewer]')).toHaveAttribute('open', '');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  expect(errors).toEqual([]);
});
