import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'Article baselines are approved on Windows Chromium.');

async function openArticle(page, routeId, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/tutorials/' + routeId + '/');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'ARTICLE'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Domain'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
  await page.locator('img').evaluateAll((images) => Promise.all(images.map(async (img) => {
    img.loading = 'eager';
    try { await img.decode(); } catch { /* E2E assertions expose real failures. */ }
  })));
}

test('Domain Basics top at 1440x900', async ({ page }) => {
  await openArticle(page, 'domain-basics', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('domain-basics-top-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics key section at 1440x900', async ({ page }) => {
  await openArticle(page, 'domain-basics', { width: 1440, height: 900 });
  await page.locator('#connect-the-records').scrollIntoViewIfNeeded();
  await expect(page).toHaveScreenshot('domain-basics-section-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics bottom at 1440x900', async ({ page }) => {
  await openArticle(page, 'domain-basics', { width: 1440, height: 900 });
  await page.locator('.content-pagination').scrollIntoViewIfNeeded();
  await expect(page).toHaveScreenshot('domain-basics-bottom-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics top at 390x844', async ({ page }) => {
  await openArticle(page, 'domain-basics', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('domain-basics-top-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics open mobile TOC at 390x844', async ({ page }) => {
  await openArticle(page, 'domain-basics', { width: 390, height: 844 });
  await page.locator('[data-content-toc] summary').click();
  await expect(page).toHaveScreenshot('domain-basics-toc-open-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics image viewer at 1440x900', async ({ page }) => {
  await openArticle(page, 'domain-basics', { width: 1440, height: 900 });
  await page.locator('[data-content-image]').first().click();
  await expect(page.locator('[data-content-viewer]')).toHaveAttribute('open', '');
  await expect.poll(() => page.locator('[data-content-viewer] img').evaluate(
    (img) => img.complete && img.naturalWidth > 0,
  )).toBe(true);
  await expect(page).toHaveScreenshot('domain-basics-image-viewer-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

function addArticleVisualCases({ title, routeId, sectionId }) {
  test(title + ' top at 1440x900', async ({ page }) => {
    await openArticle(page, routeId, { width: 1440, height: 900 });
    await expect(page).toHaveScreenshot(routeId + '-top-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
  });
  test(title + ' key section at 1440x900', async ({ page }) => {
    await openArticle(page, routeId, { width: 1440, height: 900 });
    await page.locator('#' + sectionId).scrollIntoViewIfNeeded();
    await expect(page).toHaveScreenshot(routeId + '-section-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
  });
  test(title + ' bottom at 1440x900', async ({ page }) => {
    await openArticle(page, routeId, { width: 1440, height: 900 });
    await page.locator('.content-pagination').scrollIntoViewIfNeeded();
    await expect(page).toHaveScreenshot(routeId + '-bottom-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
  });
  test(title + ' top at 390x844', async ({ page }) => {
    await openArticle(page, routeId, { width: 390, height: 844 });
    await expect(page).toHaveScreenshot(routeId + '-top-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
  });
  test(title + ' open mobile TOC at 390x844', async ({ page }) => {
    await openArticle(page, routeId, { width: 390, height: 844 });
    await page.locator('[data-content-toc] summary').click();
    await expect(page).toHaveScreenshot(routeId + '-toc-open-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
  });
}

addArticleVisualCases({
  title: 'Deployment Notes',
  routeId: 'deployment-notes',
  sectionId: 'publish-safely',
});

addArticleVisualCases({
  title: 'Live Sharing Notes',
  routeId: 'live-sharing-notes',
  sectionId: 'keep-the-room-involved',
});

addArticleVisualCases({
  title: 'Creator Workflow Notes',
  routeId: 'creator-workflow-notes',
  sectionId: 'publish-a-working-version',
});

addArticleVisualCases({
  title: 'Architecture to AI',
  routeId: 'architecture-to-ai',
  sectionId: 'compare-generated-directions',
});
