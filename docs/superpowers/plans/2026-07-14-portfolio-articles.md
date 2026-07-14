# Portfolio Articles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task with Inline Execution. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Complete the four remaining Stage 4 Article routes as original Learning Portfolio pages, connect the five-page article series, and bring every Article route to implemented + matched.

**Architecture:** Reuse the approved content shell, ten safe block types, navigation, reference loader, interactions, and CSS without creating another renderer. Each new article owns one data module, two project SVGs, one thin HTML entry, route/build registration, and page-level tests; visual approval promotes one route at a time before the next route begins visual refinement.

**Tech Stack:** Vanilla JavaScript ES modules, Vite multi-page build, DOM APIs, existing content CSS, Vitest, Playwright, and Playwright screenshot assertions.

## Global Constraints

- Execute only after the Stage 4 Monitor registers this Plan as plan-approved, records the launch commit, and creates feature/portfolio-articles at E:\Projects\design-website\.worktrees\portfolio-articles from the latest feature/works-portfolio.
- Use docs/superpowers/specs/2026-07-14-portfolio-articles-design.md as the batch authority.
- Keep docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md unchanged inside the child branch; the integration Monitor owns status transitions.
- Implement in this order: Deployment Notes, Live Sharing Notes, Creator Workflow Notes, Architecture to AI.
- Each page reaches implemented + matched before the next page visual-approval task starts.
- Reuse the existing ten content blocks. If the reference audit proves a required structure cannot be represented, stop and mark the Monitor needs-refresh; do not add a block silently.
- Commit only original generic Mock content and project-owned SVG assets. Do not copy Esther's personal text, images, experiences, Logo, or brand assets.
- Do not modify src/content/content-shell.js, content-blocks.js, content-navigation.js, content-interactions.js, src/home/**, src/canvas/**, or src/styles/canvas.css unless a demonstrated blocker first causes the Spec and Plan to be refreshed and re-approved.
- Approved refresh exception: modify only the mobile `.content-title` declaration in src/content/content.css, changing `clamp(3.2rem, 17vw, 5rem)` to `clamp(3rem, 16vw, 5rem)` after the Architecture 390×844 overflow test reproduces the 6px failure. Do not add route-specific selectors or change any other shared style.
- Do not implement Dashboard, tool-app, knowledge-network, design-showcase, history, Hero, Stage 5 Router, iframe integration, CMS, backend, authentication, or persistence features.
- Every product task starts with a failing test, adds the minimum implementation, runs related tests, reviews the diff, and creates a task-level commit.
- Primary viewports are 1440×900, 1280×720, and 390×844; visible primary controls remain at least about 44px; document and body horizontal overflow remain zero.
- CLAUDE.md is authoritative. Never edit AGENTS.md directly; regenerate it only in the final verification task.
- Do not merge the child branch. The Monitor performs the verified non-fast-forward merge and post-merge gate.

## Execution Preflight

- [ ] **Step 1: Verify the Monitor launch state**

Run from the child worktree:

~~~powershell
git status --short --branch
git log -8 --oneline --decorate
git merge-base --is-ancestor 7116242 HEAD
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
~~~

Expected: branch is feature/portfolio-articles, the worktree is clean, HEAD contains Spec commit 633e436, Plan registration, and the later Monitor launch commit, and both rule files match.

- [ ] **Step 2: Run the integrated baseline**

~~~powershell
npm.cmd install --package-lock=false
npm.cmd run portfolio:inventory:check
npm.cmd test
~~~

Expected: inventory passes and the integrated 22-file / 141-test Unit baseline passes. Do not rewrite the unrelated lockfile.

---

### Task 1: Audit four references and lock the article-series contract

**Files:**

- Create: docs/learning/article-reference-audit.md

**Interfaces:**

- Consumes the four public source routes, current inventory, Domain Basics baseline, and approved ten-block set.
- Produces committed structural evidence that confirms the approved renderer and block set remain sufficient.

- [ ] **Step 1: Audit fixed public references**

Inspect at 1440×900 and 390×844:

~~~text
https://hiesther.me/tutorials/部署教程/
https://hiesther.me/tutorials/直播分享/
https://hiesther.me/tutorials/cola+ob自媒体分享/
https://hiesther.me/tutorials/arch-to-ai/
~~~

For each route record HTTP result, heading hierarchy, section count, approximate content width, paragraph density, image counts and ratios, approved-block use, mobile rearrangement, unique interactions, and whether existing blocks are sufficient. Store temporary screenshots only under .superpowers/reference/stage-four-articles/ and do not commit source screenshots or downloaded assets.

- [ ] **Step 2: Create the audit record**

Create docs/learning/article-reference-audit.md with this exact structure and literal observed values:

~~~markdown
# Stage Four Article Reference Audit

## Audit conditions

- Date and timezone
- Public source
- Desktop viewport: 1440×900
- Mobile viewport: 390×844
- Browser zoom: 100%
- Asset policy: measurements only; no source personal assets committed

## Deployment Notes

- Source route
- Availability
- Heading hierarchy
- Section rhythm
- Content width
- Image and code pattern
- Mobile rearrangement
- Existing-block coverage
- Approved local interpretation

## Live Sharing Notes

- Source route
- Availability
- Heading hierarchy
- Section rhythm
- Content width
- Quote and timeline pattern
- Mobile rearrangement
- Existing-block coverage
- Approved local interpretation

## Creator Workflow Notes

- Source route
- Availability
- Heading hierarchy
- Section rhythm
- Content width
- Workflow and gallery pattern
- Mobile rearrangement
- Existing-block coverage
- Approved local interpretation

## Architecture to AI

- Source route
- Availability
- Heading hierarchy
- Section rhythm
- Content width
- Visual comparison pattern
- Mobile rearrangement
- Existing-block coverage
- Approved local interpretation

## Batch conclusion

- All four routes remain Article pages
- Existing ten blocks are sufficient
- Shared shell remains valid
- No Spec refresh is required
~~~

Replace every label-only bullet with the measured value and conclusion. If any Batch conclusion is false, stop and have the Monitor set S4-B3 to needs-refresh.

- [ ] **Step 3: Verify and commit the audit**

~~~powershell
rg -n '\b(TBD|TODO)\b|待定|unknown later' docs/learning/article-reference-audit.md
git diff --check
git diff -- docs/learning/article-reference-audit.md
git add docs/learning/article-reference-audit.md
git commit -m "docs: audit remaining portfolio articles"
~~~

Expected: the audit scan returns no matches, the shared Shell and ten-block conclusion is evidence-backed, and the task commit is green.

---

### Task 2: Implement the Deployment Notes article

**Files:**

- Create: src/content/pages/deployment-notes.js
- Create: tutorials/deployment-notes/index.html
- Create: public/assets/learning-placeholders/deployment-pipeline.svg
- Create: public/assets/learning-placeholders/deployment-rollback.svg
- Modify: src/content/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Modify: tests/e2e/content-article.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces DEPLOYMENT_NOTES_PAGE at route id deployment-notes.
- Adds Vite input deploymentNotes and /tutorials/deployment-notes/.
- Sets the route to in-progress / no-baseline and leaves three later articles unavailable.

- [ ] **Step 1: Add failing Deployment E2E cases**

Append:

~~~js
test('opens Deployment Notes with its release workflow', async ({ page }) => {
  await page.goto('/tutorials/deployment-notes/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deployment Notes');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block="code"]')).toHaveCount(2);
  await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', '/tutorials/domain-basics/');
  await expect(page.locator('[data-article-next]')).toContainText('Live Sharing Notes');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('aria-disabled', 'true');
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
~~~

Run:

~~~powershell
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Deployment" --workers=1
~~~

Expected: both new E2E cases fail because no page entry exists.

- [ ] **Step 2: Create Deployment page data**

Create src/content/pages/deployment-notes.js:

~~~js
export const DEPLOYMENT_NOTES_PAGE = Object.freeze({
  routeId: 'deployment-notes',
  eyebrow: 'NOTES & TUTORIALS / 02',
  title: 'Deployment Notes',
  summary: 'A small release workflow for publishing carefully, checking the result, and keeping a way back.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/deployment-pipeline.svg',
    alt: 'A generic build, publish, verify, and rollback deployment pipeline',
    caption: 'A release is a sequence of checks, not a single upload button.',
  }),
  previousRoute: 'domain-basics',
  nextRoute: 'live-sharing-notes',
  sections: Object.freeze([
    Object.freeze({
      id: 'define-the-release-target',
      title: 'Define the release target',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Before building, write down the environment, public URL, expected output directory, and the person who can approve the release. A short release note prevents assumptions from becoming hidden configuration.' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/deployment-pipeline.svg', alt: 'Four connected deployment stages', caption: 'Make each stage observable before automation hides it.' }),
        Object.freeze({ type: 'callout', tone: 'note', title: 'Release boundary', text: 'This guide uses a static learning site. It does not add a server, account system, or production secret store.' }),
      ]),
    }),
    Object.freeze({
      id: 'prepare-the-build',
      title: 'Prepare the build',
      blocks: Object.freeze([
        Object.freeze({ type: 'heading', level: 3, text: 'Reproduce the same output locally' }),
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Install declared dependencies', text: 'Use the project command and avoid silently changing the lockfile during a release.' }),
          Object.freeze({ title: 'Run automated checks', text: 'Stop on a failing test instead of publishing a hopeful build.' }),
          Object.freeze({ title: 'Create the production bundle', text: 'Inspect emitted HTML entries and asset paths.' }),
          Object.freeze({ title: 'Serve the output locally', text: 'Verify real static navigation before uploading.' }),
        ]) }),
        Object.freeze({ type: 'code', language: 'powershell', label: 'Local release checks', code: 'npm.cmd test\nnpm.cmd run test:e2e\nnpm.cmd run build' }),
      ]),
    }),
    Object.freeze({
      id: 'publish-safely',
      title: 'Publish safely',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Publish immutable build output, keep environment-specific values outside the bundle, and record the exact commit being released. The target should receive files, not an undocumented local workspace.' }),
        Object.freeze({ type: 'code', language: 'text', label: 'Release record', code: 'commit: 0123456\nentry-count: 8\nsmoke-check: passed\nrollback: previous-build' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/deployment-rollback.svg', alt: 'A release checklist paired with a rollback arrow', caption: 'Rollback is part of the release plan, not an admission of failure.' }),
      ]),
    }),
    Object.freeze({
      id: 'verify-and-roll-back',
      title: 'Verify and roll back',
      blocks: Object.freeze([
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Open every public entry', text: 'Check Home, Works, Canvas, and nested article paths through the deployed origin.' }),
          Object.freeze({ title: 'Review runtime errors', text: 'Treat console and page errors as release failures.' }),
          Object.freeze({ title: 'Compare key screenshots', text: 'Confirm deployed fonts, spacing, and assets match the approved build.' }),
          Object.freeze({ title: 'Restore the previous build', text: 'Prefer a known-good rollback over unreviewed live edits.' }),
        ]) }),
        Object.freeze({ type: 'link-list', items: Object.freeze([
          Object.freeze({ title: 'Vite static deployment guide', description: 'Reference deployment patterns for a generated static bundle.', href: 'https://vite.dev/guide/static-deploy.html', kind: 'external' }),
          Object.freeze({ title: 'Return to Works', description: 'Continue through the local learning portfolio.', href: '/#works', kind: 'internal' }),
        ]) }),
      ]),
    }),
  ]),
});
~~~

- [ ] **Step 3: Create Deployment project assets**

Create public/assets/learning-placeholders/deployment-pipeline.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Deployment pipeline</title><desc id="desc">Build, publish, verify, and rollback stages connected in sequence.</desc>
  <rect width="1200" height="720" fill="#f5edda"/>
  <path d="M250 360h160m140 0h160m140 0h110" stroke="#f1c84a" stroke-width="14" stroke-linecap="round"/>
  <g fill="#fffdf8" stroke="#112a50" stroke-width="4"><rect x="70" y="250" width="220" height="220" rx="28"/><rect x="360" y="250" width="220" height="220" rx="28"/><rect x="650" y="250" width="220" height="220" rx="28"/><rect x="940" y="250" width="190" height="220" rx="28"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="30" font-weight="700" text-anchor="middle"><text x="180" y="370">BUILD</text><text x="470" y="370">PUBLISH</text><text x="760" y="370">VERIFY</text><text x="1035" y="370">BACK</text></g>
</svg>
~~~

Create public/assets/learning-placeholders/deployment-rollback.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Rollback checklist</title><desc id="desc">A release checklist beside a large return arrow.</desc>
  <rect width="1200" height="720" fill="#112a50"/><rect x="140" y="100" width="500" height="520" rx="32" fill="#fffdf8"/>
  <g fill="none" stroke="#f1c84a" stroke-width="12" stroke-linecap="round"><path d="M220 230l24 24 48-62M220 340l24 24 48-62M220 450l24 24 48-62"/><path d="M1010 280H790l80-80M790 280l80 80"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="30"><text x="340" y="240">BUILD</text><text x="340" y="350">SMOKE</text><text x="340" y="460">RECORD</text></g>
</svg>
~~~

- [ ] **Step 4: Register the route and HTML entry**

Import and map DEPLOYMENT_NOTES_PAGE in src/content/pages/index.js:

~~~js
import { DEPLOYMENT_NOTES_PAGE } from './deployment-notes.js';
~~~

~~~js
[DEPLOYMENT_NOTES_PAGE.routeId, DEPLOYMENT_NOTES_PAGE],
~~~

Set deployment-notes route fields:

~~~js
dataModule: 'deployment-notes',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add Vite input:

~~~js
deploymentNotes: fileURLToPath(new URL('./tutorials/deployment-notes/index.html', import.meta.url)),
~~~

Create tutorials/deployment-notes/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic learning workflow for building, publishing, verifying, and rolling back a static release." />
    <meta property="og:title" content="Deployment Notes — Learning Portfolio" />
    <meta property="og:description" content="A careful static release workflow with checks and rollback." />
    <title>Deployment Notes — Learning Portfolio</title>
  </head>
  <body data-route-id="deployment-notes">
    <div id="app"></div>
    <script type="module" src="/src/content/main.js"></script>
  </body>
</html>
~~~

- [ ] **Step 5: Verify and commit**

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Deployment" --workers=1
npm.cmd run build
Test-Path dist/tutorials/deployment-notes/index.html
git diff --check
git diff --stat
git add src/content/pages/deployment-notes.js src/content/pages/index.js src/portfolio/route-registry.js vite.config.js tutorials/deployment-notes/index.html public/assets/learning-placeholders/deployment-pipeline.svg public/assets/learning-placeholders/deployment-rollback.svg tests/e2e/content-article.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Deployment Notes article"
~~~

Expected: Deployment checks pass and the complete test suite remains green; Works keeps Deployment unavailable while status is in-progress.

---

### Task 3: Approve Deployment visuals and activate the route

**Files:**

- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Modify: tests/unit/works-data.test.js
- Modify: tests/e2e/content-article.spec.js
- Modify: tests/e2e/works.spec.js
- Modify: tests/visual/content.visual.spec.js
- Regenerate: docs/learning/internal-route-inventory.md
- Create: five Deployment screenshot baselines
- Replace: Domain Basics bottom baseline and four Works baselines

**Interfaces:**

- Produces a route-aware visual helper and addArticleVisualCases({ title, routeId, sectionId }).
- Promotes Deployment to implemented + matched and activates its Works and Domain navigation links.

- [ ] **Step 1: Write failing activation assertions**

Replace the implemented-route Unit test with:

~~~js
it('keeps Canvas and visually approved articles implemented', () => {
  const implemented = PORTFOLIO_ROUTES.filter(
    (route) => route.implementationStatus === 'implemented',
  );
  expect(implemented.map((route) => route.id)).toEqual([
    'domain-basics',
    'deployment-notes',
    'infinite-canvas',
  ]);
  expect(getPortfolioRoute('deployment-notes')).toMatchObject({
    dataModule: 'deployment-notes',
    implementationStatus: 'implemented',
    visualStatus: 'matched',
  });
});
~~~

Replace the unfinished Deployment Unit case in tests/unit/works-data.test.js with:

~~~js
it('activates Deployment Notes after visual approval', () => {
  expect(resolveWorksItem(
    { id: 'deployment', title: 'Deployment Notes', icon: 'DN', kind: 'internal', routeId: 'deployment-notes' },
    PORTFOLIO_ROUTES,
  )).toMatchObject({
    interactive: true,
    href: '/tutorials/deployment-notes/',
    kind: 'internal',
  });
});
~~~

Replace the Domain boundary E2E with:

~~~js
test('connects Domain Basics to the approved Deployment article', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.locator('[data-article-previous]')).toContainText('Start of series');
  await expect(page.locator('[data-article-previous]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-article-next]')).toContainText('Deployment Notes');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/deployment-notes/');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
});
~~~

Extend the Works link-semantics E2E:

~~~js
await expect(page.locator('[data-work-item="deployment"]'))
  .toHaveAttribute('href', '/tutorials/deployment-notes/');
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --grep "Deployment|Domain Basics|link semantics" --workers=1
~~~

Expected: FAIL while Deployment remains in-progress / no-baseline.

- [ ] **Step 2: Make the visual helper reusable**

Change openArticle in tests/visual/content.visual.spec.js to accept routeId and navigate with:

~~~js
await page.goto('/tutorials/' + routeId + '/');
~~~

Pass 'domain-basics' in every existing call. Add:

~~~js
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
~~~

- [ ] **Step 3: Capture and inspect affected baselines**

~~~powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Deployment Notes" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Domain Basics bottom" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --update-snapshots --workers=1
~~~

Inspect the five new Deployment PNGs, updated Domain bottom PNG, and four updated Works PNGs at native size. Confirm hierarchy, code wrapping, asset loading, navigation state, mobile TOC, touch targets, and no clipping.

- [ ] **Step 4: Promote, verify, and commit**

Set deployment-notes to:

~~~js
dataModule: 'deployment-notes',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Regenerate inventory, then run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --grep "Deployment|Domain Basics" --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js tests/visual/home.visual.spec.js --grep "Deployment Notes|Domain Basics bottom|Works" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/content-article.spec.js tests/e2e/works.spec.js tests/visual/content.visual.spec.js docs/learning/internal-route-inventory.md tests/visual/content.visual.spec.js-snapshots tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve Deployment Notes article"
~~~

Expected: all activation and visual cases pass.

---

### Task 4: Implement the Live Sharing Notes article

**Files:**

- Create: src/content/pages/live-sharing-notes.js
- Create: tutorials/live-sharing-notes/index.html
- Create: public/assets/learning-placeholders/live-session-timeline.svg
- Create: public/assets/learning-placeholders/live-session-room.svg
- Modify: src/content/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Modify: tests/e2e/content-article.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces LIVE_SHARING_NOTES_PAGE, Vite input liveSharingNotes, and /tutorials/live-sharing-notes/.
- Sets Live Sharing to in-progress / no-baseline; Creator Workflow remains unavailable.

- [ ] **Step 1: Add failing E2E cases**

~~~js
test('opens Live Sharing Notes with its session structure', async ({ page }) => {
  await page.goto('/tutorials/live-sharing-notes/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Live Sharing Notes');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block="quote"]')).toHaveCount(1);
  await expect(page.locator('[data-content-block="gallery"]')).toHaveCount(1);
  await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', '/tutorials/deployment-notes/');
  await expect(page.locator('[data-article-next]')).toContainText('Creator Workflow Notes');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('aria-disabled', 'true');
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
~~~

Expected: both fail because the entry is absent.

- [ ] **Step 2: Create the page data**

Create src/content/pages/live-sharing-notes.js:

~~~js
export const LIVE_SHARING_NOTES_PAGE = Object.freeze({
  routeId: 'live-sharing-notes',
  eyebrow: 'NOTES & TUTORIALS / 03',
  title: 'Live Sharing Notes',
  summary: 'A repeatable way to prepare a live session, involve the room, and turn the recording into useful learning.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/live-session-timeline.svg',
    alt: 'A generic live session timeline from welcome through review',
    caption: 'A clear run of show protects space for real conversation.',
  }),
  previousRoute: 'deployment-notes',
  nextRoute: 'creator-workflow-notes',
  sections: Object.freeze([
    Object.freeze({
      id: 'frame-the-session',
      title: 'Frame the session',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Start with one useful promise: what should a participant understand, try, or decide by the end? A narrow promise makes examples easier to choose and gives the audience a reason to stay involved.' }),
        Object.freeze({ type: 'quote', text: 'A live session becomes memorable when the room can see where it is going and where it can participate.', cite: 'Learning Portfolio facilitation note' }),
        Object.freeze({ type: 'callout', tone: 'note', title: 'One-session boundary', text: 'This article plans a small learning session. It does not add streaming infrastructure, registration, analytics, or chat services.' }),
      ]),
    }),
    Object.freeze({
      id: 'build-a-run-of-show',
      title: 'Build a run of show',
      blocks: Object.freeze([
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Welcome and orient', text: 'Name the topic, promise, timing, and participation options in the first minute.' }),
          Object.freeze({ title: 'Show one complete example', text: 'Give the room a shared reference before explaining individual decisions.' }),
          Object.freeze({ title: 'Practice in small beats', text: 'Alternate explanation, demonstration, and a short audience action.' }),
          Object.freeze({ title: 'Close with a next step', text: 'End with one concrete action and where the recording or notes will live.' }),
        ]) }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/live-session-timeline.svg', alt: 'Four-part session timeline', caption: 'Use time boxes as orientation, not as a reason to rush people.' }),
      ]),
    }),
    Object.freeze({
      id: 'keep-the-room-involved',
      title: 'Keep the room involved',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Invite participation in more than one form. A spoken answer, a short chat response, a reaction, and a private note each lower a different barrier. Explain which channel you are watching so contributions do not disappear.' }),
        Object.freeze({ type: 'gallery', items: Object.freeze([
          Object.freeze({ src: '/assets/learning-placeholders/live-session-room.svg', alt: 'A participation map with host, chat, questions, and notes', caption: 'Participation map' }),
          Object.freeze({ src: '/assets/learning-placeholders/live-session-timeline.svg', alt: 'A session timeline with repeated participation beats', caption: 'Participation rhythm' }),
        ]) }),
        Object.freeze({ type: 'callout', tone: 'tip', title: 'Leave recovery space', text: 'A short pause after a question helps thoughtful participants and gives the facilitator time to notice the room.' }),
      ]),
    }),
    Object.freeze({
      id: 'review-the-recording',
      title: 'Review the recording',
      blocks: Object.freeze([
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Mark useful moments', text: 'Record timestamps for the clearest explanation, strongest question, and confusing transition.' }),
          Object.freeze({ title: 'Separate delivery from content', text: 'Decide whether a problem came from the idea, example, pacing, or interface.' }),
          Object.freeze({ title: 'Publish concise follow-up notes', text: 'Share the promise, key links, and next action without reproducing the entire session.' }),
        ]) }),
        Object.freeze({ type: 'link-list', items: Object.freeze([
          Object.freeze({ title: 'MDN: Web accessibility', description: 'A starting point for inclusive digital presentation choices.', href: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility', kind: 'external' }),
          Object.freeze({ title: 'Return to Works', description: 'Continue through the local learning portfolio.', href: '/#works', kind: 'internal' }),
        ]) }),
      ]),
    }),
  ]),
});
~~~

- [ ] **Step 3: Create project assets**

Create public/assets/learning-placeholders/live-session-timeline.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Live session timeline</title><desc id="desc">Welcome, example, practice, and review arranged on a simple timeline.</desc>
  <rect width="1200" height="720" fill="#fff8e8"/><path d="M130 360h940" stroke="#112a50" stroke-width="10" stroke-linecap="round"/>
  <g fill="#f1c84a" stroke="#112a50" stroke-width="5"><circle cx="180" cy="360" r="54"/><circle cx="460" cy="360" r="54"/><circle cx="740" cy="360" r="54"/><circle cx="1020" cy="360" r="54"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="28" font-weight="700" text-anchor="middle"><text x="180" y="480">WELCOME</text><text x="460" y="480">EXAMPLE</text><text x="740" y="480">PRACTICE</text><text x="1020" y="480">REVIEW</text></g>
</svg>
~~~

Create public/assets/learning-placeholders/live-session-room.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Participation map</title><desc id="desc">A host connected to chat, questions, reactions, and private notes.</desc>
  <rect width="1200" height="720" fill="#112a50"/>
  <g stroke="#f1c84a" stroke-width="8" fill="none"><path d="M600 360L260 180M600 360l340-180M600 360L260 540M600 360l340 180"/></g>
  <g fill="#fffdf8" stroke="#f1c84a" stroke-width="5"><circle cx="600" cy="360" r="105"/><circle cx="260" cy="180" r="75"/><circle cx="940" cy="180" r="75"/><circle cx="260" cy="540" r="75"/><circle cx="940" cy="540" r="75"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="25" font-weight="700" text-anchor="middle"><text x="600" y="370">HOST</text><text x="260" y="188">CHAT</text><text x="940" y="188">ASK</text><text x="260" y="548">REACT</text><text x="940" y="548">NOTE</text></g>
</svg>
~~~

- [ ] **Step 4: Register, verify, and commit**

Import and map LIVE_SHARING_NOTES_PAGE:

~~~js
import { LIVE_SHARING_NOTES_PAGE } from './live-sharing-notes.js';
[LIVE_SHARING_NOTES_PAGE.routeId, LIVE_SHARING_NOTES_PAGE],
~~~

Set the live-sharing-notes route fields:

~~~js
dataModule: 'live-sharing-notes',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add Vite input:

~~~js
liveSharingNotes: fileURLToPath(new URL('./tutorials/live-sharing-notes/index.html', import.meta.url)),
~~~

Create tutorials/live-sharing-notes/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic learning workflow for planning, facilitating, and reviewing a live sharing session." />
    <meta property="og:title" content="Live Sharing Notes — Learning Portfolio" />
    <meta property="og:description" content="A repeatable live session workflow with participation and review." />
    <title>Live Sharing Notes — Learning Portfolio</title>
  </head>
  <body data-route-id="live-sharing-notes">
    <div id="app"></div>
    <script type="module" src="/src/content/main.js"></script>
  </body>
</html>
~~~

Run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Live Sharing" --workers=1
npm.cmd run build
Test-Path dist/tutorials/live-sharing-notes/index.html
git diff --check
git diff --stat
git add src/content/pages/live-sharing-notes.js src/content/pages/index.js src/portfolio/route-registry.js vite.config.js tutorials/live-sharing-notes/index.html public/assets/learning-placeholders/live-session-timeline.svg public/assets/learning-placeholders/live-session-room.svg tests/e2e/content-article.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Live Sharing Notes article"
~~~

Expected: Live Sharing checks pass and the complete test suite remains green.

---

### Task 5: Approve Live Sharing visuals and activate the route

**Files:**

- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Modify: tests/e2e/content-article.spec.js
- Modify: tests/visual/content.visual.spec.js
- Regenerate: docs/learning/internal-route-inventory.md
- Create: five Live Sharing baselines
- Replace: Deployment Notes bottom baseline

**Interfaces:**

- Promotes Live Sharing to implemented + matched and activates Deployment Next.

- [ ] **Step 1: Write failing status and navigation assertions**

Add live-sharing-notes to implemented ids, assert its dataModule/statuses, and replace Deployment's disabled Next assertions with:

~~~js
await expect(page.locator('[data-article-next]')).toContainText('Live Sharing Notes');
await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/live-sharing-notes/');
await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Deployment" --workers=1
~~~

Expected: both commands fail only on Live Sharing's not-yet-promoted status/navigation.

- [ ] **Step 2: Register the visual matrix**

Append:

~~~js
addArticleVisualCases({
  title: 'Live Sharing Notes',
  routeId: 'live-sharing-notes',
  sectionId: 'keep-the-room-involved',
});
~~~

Capture five Live Sharing baselines and update Deployment bottom:

~~~powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Live Sharing Notes" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Deployment Notes bottom" --update-snapshots --workers=1
~~~

Inspect all six PNGs at native size.

- [ ] **Step 3: Promote, verify, and commit**

Set live-sharing-notes to:

~~~js
dataModule: 'live-sharing-notes',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Then run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Deployment|Live Sharing" --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Live Sharing Notes|Deployment Notes bottom" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/e2e/content-article.spec.js tests/visual/content.visual.spec.js docs/learning/internal-route-inventory.md tests/visual/content.visual.spec.js-snapshots
git commit -m "test: approve Live Sharing Notes article"
~~~

Expected: all listed checks pass; Creator Workflow remains the disabled Next from Live Sharing.

---

### Task 6: Implement the Creator Workflow Notes article

**Files:**

- Create: src/content/pages/creator-workflow-notes.js
- Create: tutorials/creator-workflow-notes/index.html
- Create: public/assets/learning-placeholders/creator-loop.svg
- Create: public/assets/learning-placeholders/creator-board.svg
- Modify: src/content/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Modify: tests/e2e/content-article.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces CREATOR_WORKFLOW_NOTES_PAGE, Vite input creatorWorkflowNotes, and /tutorials/creator-workflow-notes/.
- Its demo points only to the already implemented Infinite Canvas.
- Sets Creator Workflow to in-progress / no-baseline; Architecture remains unavailable.

- [ ] **Step 1: Add failing Creator Workflow E2E cases**

~~~js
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
  await expect(page.locator('[data-article-next]')).toHaveAttribute('aria-disabled', 'true');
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
~~~

Expected: FAIL because the nested entry is absent.

- [ ] **Step 2: Create Creator Workflow page data**

Create src/content/pages/creator-workflow-notes.js:

~~~js
export const CREATOR_WORKFLOW_NOTES_PAGE = Object.freeze({
  routeId: 'creator-workflow-notes',
  eyebrow: 'NOTES & TUTORIALS / 04',
  title: 'Creator Workflow Notes',
  summary: 'A compact loop for capturing useful signals, shaping one idea, publishing a working version, and learning from it.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/creator-loop.svg',
    alt: 'A generic capture, shape, publish, and reflect creator loop',
    caption: 'The useful unit is a repeatable loop, not a perfect post.',
  }),
  previousRoute: 'live-sharing-notes',
  nextRoute: 'architecture-to-ai',
  sections: Object.freeze([
    Object.freeze({
      id: 'capture-useful-signals',
      title: 'Capture useful signals',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Capture the question, surprise, mistake, or pattern while it is still concrete. A useful note names where the signal appeared and why it may matter; it does not need to become publishable copy immediately.' }),
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Save the source', text: 'Keep the link, context, date, or project where the signal appeared.' }),
          Object.freeze({ title: 'Write one observation', text: 'Describe what changed your understanding without turning it into a broad claim.' }),
          Object.freeze({ title: 'Name a possible reader', text: 'Identify who may benefit from the observation and what they are trying to do.' }),
        ]) }),
        Object.freeze({ type: 'callout', tone: 'note', title: 'Capture boundary', text: 'Keep private stories and identifiable details out of shared notes unless explicit permission exists.' }),
      ]),
    }),
    Object.freeze({
      id: 'shape-one-clear-idea',
      title: 'Shape one clear idea',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Choose one claim that can be supported by a small example. Put related notes around that claim, then remove material that asks the reader to follow a second argument.' }),
        Object.freeze({ type: 'gallery', items: Object.freeze([
          Object.freeze({ src: '/assets/learning-placeholders/creator-board.svg', alt: 'A generic editorial board from signal to draft', caption: 'Editorial board' }),
          Object.freeze({ src: '/assets/learning-placeholders/creator-loop.svg', alt: 'A four-step creator workflow loop', caption: 'Workflow loop' }),
        ]) }),
      ]),
    }),
    Object.freeze({
      id: 'publish-a-working-version',
      title: 'Publish a working version',
      blocks: Object.freeze([
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Lead with the useful promise', text: 'Tell the reader what the piece helps them notice, decide, or try.' }),
          Object.freeze({ title: 'Show evidence early', text: 'Use the smallest diagram, example, or sequence that makes the idea testable.' }),
          Object.freeze({ title: 'End with a next action', text: 'Give the reader a reasonable way to apply or question the idea.' }),
        ]) }),
        Object.freeze({ type: 'demo', title: 'Arrange the idea spatially', description: 'Use the local Infinite Canvas to group signals, examples, and the final claim before drafting.', href: '/infinite-canvas.html' }),
        Object.freeze({ type: 'callout', tone: 'tip', title: 'Working version', text: 'A published version may be revised, but it should already be understandable and honest about its limits.' }),
      ]),
    }),
    Object.freeze({
      id: 'reflect-and-reuse',
      title: 'Reflect and reuse',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'After publishing, record which part was easy to explain, which part attracted useful questions, and which artifact could become a reusable example. Reflection should improve the next loop, not only score the last one.' }),
        Object.freeze({ type: 'link-list', items: Object.freeze([
          Object.freeze({ title: 'MDN: Writing style guide', description: 'Practical conventions for readable technical learning content.', href: 'https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide', kind: 'external' }),
          Object.freeze({ title: 'Return to Works', description: 'Continue through the local learning portfolio.', href: '/#works', kind: 'internal' }),
        ]) }),
      ]),
    }),
  ]),
});
~~~

- [ ] **Step 3: Create Creator Workflow assets**

Create public/assets/learning-placeholders/creator-loop.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Creator workflow loop</title><desc id="desc">Capture, shape, publish, and reflect arranged as a circular workflow.</desc>
  <rect width="1200" height="720" fill="#fff8e8"/>
  <circle cx="600" cy="360" r="230" fill="none" stroke="#112a50" stroke-width="10" stroke-dasharray="320 60"/>
  <g fill="#f1c84a" stroke="#112a50" stroke-width="5"><circle cx="600" cy="130" r="72"/><circle cx="830" cy="360" r="72"/><circle cx="600" cy="590" r="72"/><circle cx="370" cy="360" r="72"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="25" font-weight="700" text-anchor="middle"><text x="600" y="138">CAPTURE</text><text x="830" y="368">SHAPE</text><text x="600" y="598">PUBLISH</text><text x="370" y="368">REFLECT</text></g>
</svg>
~~~

Create public/assets/learning-placeholders/creator-board.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Editorial learning board</title><desc id="desc">Signals, a central idea, examples, and a published version arranged in columns.</desc>
  <rect width="1200" height="720" fill="#112a50"/>
  <g fill="#fffdf8"><rect x="70" y="90" width="245" height="540" rx="26"/><rect x="350" y="90" width="245" height="540" rx="26"/><rect x="630" y="90" width="245" height="540" rx="26"/><rect x="910" y="90" width="220" height="540" rx="26"/></g>
  <g fill="#f1c84a"><rect x="110" y="190" width="165" height="90" rx="14"/><rect x="390" y="250" width="165" height="120" rx="14"/><rect x="670" y="170" width="165" height="150" rx="14"/><rect x="950" y="225" width="140" height="210" rx="14"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="24" font-weight="700" text-anchor="middle"><text x="192" y="145">SIGNAL</text><text x="472" y="145">IDEA</text><text x="752" y="145">EXAMPLE</text><text x="1020" y="145">VERSION</text></g>
</svg>
~~~

- [ ] **Step 4: Register, verify, and commit**

Import and map CREATOR_WORKFLOW_NOTES_PAGE:

~~~js
import { CREATOR_WORKFLOW_NOTES_PAGE } from './creator-workflow-notes.js';
[CREATOR_WORKFLOW_NOTES_PAGE.routeId, CREATOR_WORKFLOW_NOTES_PAGE],
~~~

Set the creator-workflow-notes route fields:

~~~js
dataModule: 'creator-workflow-notes',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add:

~~~js
creatorWorkflowNotes: fileURLToPath(new URL('./tutorials/creator-workflow-notes/index.html', import.meta.url)),
~~~

Create tutorials/creator-workflow-notes/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic creator workflow for capturing signals, shaping an idea, publishing, and reflecting." />
    <meta property="og:title" content="Creator Workflow Notes — Learning Portfolio" />
    <meta property="og:description" content="A repeatable capture-to-publish learning loop." />
    <title>Creator Workflow Notes — Learning Portfolio</title>
  </head>
  <body data-route-id="creator-workflow-notes">
    <div id="app"></div>
    <script type="module" src="/src/content/main.js"></script>
  </body>
</html>
~~~

Run the inventory, content-page/registry Unit files, Creator Workflow E2E cases, build, and diff review, then commit:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Creator Workflow" --workers=1
npm.cmd run build
Test-Path dist/tutorials/creator-workflow-notes/index.html
git diff --check
git diff --stat
git add src/content/pages/creator-workflow-notes.js src/content/pages/index.js src/portfolio/route-registry.js vite.config.js tutorials/creator-workflow-notes/index.html public/assets/learning-placeholders/creator-loop.svg public/assets/learning-placeholders/creator-board.svg tests/e2e/content-article.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Creator Workflow Notes article"
~~~

Expected: Creator Workflow passes and the complete test suite remains green.

---

### Task 7: Approve Creator Workflow visuals and activate the route

**Files:**

- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Modify: tests/e2e/content-article.spec.js
- Modify: tests/visual/content.visual.spec.js
- Regenerate: docs/learning/internal-route-inventory.md
- Create: five Creator Workflow baselines
- Replace: Live Sharing bottom baseline

**Interfaces:**

- Promotes Creator Workflow to implemented + matched and activates Live Sharing Next.

- [ ] **Step 1: Write failing status/navigation assertions**

Add creator-workflow-notes to implemented ids and assert implemented / matched. Replace Live Sharing disabled Next assertions with:

~~~js
await expect(page.locator('[data-article-next]')).toContainText('Creator Workflow Notes');
await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/creator-workflow-notes/');
await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Live Sharing" --workers=1
~~~

Expected: both commands fail only on Creator Workflow's not-yet-promoted status/navigation.

- [ ] **Step 2: Capture and approve visuals**

Append:

~~~js
addArticleVisualCases({
  title: 'Creator Workflow Notes',
  routeId: 'creator-workflow-notes',
  sectionId: 'publish-a-working-version',
});
~~~

Run:

~~~powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Creator Workflow Notes" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Live Sharing Notes bottom" --update-snapshots --workers=1
~~~

Inspect all six PNGs. Set creator-workflow-notes to:

~~~js
dataModule: 'creator-workflow-notes',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Regenerate inventory before the verification commands in Step 3.

- [ ] **Step 3: Review and commit**

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Live Sharing|Creator Workflow" --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Creator Workflow Notes|Live Sharing Notes bottom" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/e2e/content-article.spec.js tests/visual/content.visual.spec.js docs/learning/internal-route-inventory.md tests/visual/content.visual.spec.js-snapshots
git commit -m "test: approve Creator Workflow Notes article"
~~~

Expected: all listed checks pass and Architecture remains Creator Workflow's disabled Next.

---

### Task 8: Implement the Architecture to AI article

**Files:**

- Create: src/content/pages/architecture-to-ai.js
- Create: tutorials/architecture-to-ai/index.html
- Create: public/assets/learning-placeholders/architecture-constraint-map.svg
- Create: public/assets/learning-placeholders/architecture-ai-comparison.svg
- Modify: src/content/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Modify: tests/unit/content-pages.test.js
- Modify: tests/e2e/content-article.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces ARCHITECTURE_TO_AI_PAGE, Vite input architectureToAi, and /tutorials/architecture-to-ai/.
- Sets the final article to in-progress / no-baseline with previous Creator Workflow and no next route.

- [ ] **Step 1: Add the failing complete-series Unit contract and Architecture E2E cases**

Append to tests/unit/content-pages.test.js:

~~~js
const ARTICLE_SERIES = [
  { id: 'domain-basics', previous: null, next: 'deployment-notes' },
  { id: 'deployment-notes', previous: 'domain-basics', next: 'live-sharing-notes' },
  { id: 'live-sharing-notes', previous: 'deployment-notes', next: 'creator-workflow-notes' },
  { id: 'creator-workflow-notes', previous: 'live-sharing-notes', next: 'architecture-to-ai' },
  { id: 'architecture-to-ai', previous: 'creator-workflow-notes', next: null },
];

it('defines the complete five-page article series', () => {
  for (const expected of ARTICLE_SERIES) {
    const page = getContentPage(expected.id);
    expect(page, expected.id + ' should be registered').not.toBeNull();
    expect(page).toMatchObject({
      routeId: expected.id,
      previousRoute: expected.previous,
      nextRoute: expected.next,
    });
    expect(validateContentPage(page, PORTFOLIO_ROUTES)).toEqual([]);
    expect(page.sections.length).toBeGreaterThanOrEqual(4);
    expect(new Set(page.sections.flatMap((section) => section.blocks.map((block) => block.type))).size)
      .toBeGreaterThanOrEqual(5);
  }
});
~~~

Append to tests/e2e/content-article.spec.js:

~~~js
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
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/content-pages.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Architecture" --workers=1
~~~

Expected: Unit fails only because Architecture is not registered; both Architecture E2E cases fail because the endpoint is absent.

- [ ] **Step 2: Create Architecture page data**

Create src/content/pages/architecture-to-ai.js:

~~~js
export const ARCHITECTURE_TO_AI_PAGE = Object.freeze({
  routeId: 'architecture-to-ai',
  eyebrow: 'NOTES & TUTORIALS / 05',
  title: 'Architecture to AI',
  summary: 'A visual study workflow that translates spatial constraints into comparable generated directions and recorded design decisions.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/architecture-constraint-map.svg',
    alt: 'A generic architectural constraint map with light, access, structure, and use zones',
    caption: 'Generation becomes more useful when visual constraints are explicit.',
  }),
  previousRoute: 'creator-workflow-notes',
  nextRoute: null,
  sections: Object.freeze([
    Object.freeze({
      id: 'translate-spatial-constraints',
      title: 'Translate spatial constraints',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'Begin with relationships that must remain true: access, light, privacy, structure, circulation, and the scale of use. Describe them visually before describing a style.' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/architecture-constraint-map.svg', alt: 'Constraint zones connected across a simple floor plate', caption: 'A constraint map gives every later image a shared starting point.' }),
        Object.freeze({ type: 'callout', tone: 'warning', title: 'Study, not construction guidance', text: 'Generated imagery can support exploration, but it does not replace measured drawings, code review, engineering, or professional judgment.' }),
      ]),
    }),
    Object.freeze({
      id: 'build-a-visual-study',
      title: 'Build a visual study',
      blocks: Object.freeze([
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Choose one view', text: 'Hold viewpoint and crop stable so spatial changes remain comparable.' }),
          Object.freeze({ title: 'Name material and light', text: 'Use concrete, observable qualities instead of a broad mood label.' }),
          Object.freeze({ title: 'Preserve the constraint map', text: 'Repeat the essential access, volume, and adjacency requirements.' }),
          Object.freeze({ title: 'Change one direction at a time', text: 'Create controlled differences rather than unrelated attractive images.' }),
        ]) }),
        Object.freeze({ type: 'code', language: 'text', label: 'Study brief', code: 'view: eye-level courtyard\nlight: diffuse morning\nmaterial: pale masonry + timber\nkeep: central access, shaded edge\nchange: canopy depth only' }),
      ]),
    }),
    Object.freeze({
      id: 'compare-generated-directions',
      title: 'Compare generated directions',
      blocks: Object.freeze([
        Object.freeze({ type: 'gallery', items: Object.freeze([
          Object.freeze({ src: '/assets/learning-placeholders/architecture-ai-comparison.svg', alt: 'Four generic AI direction studies in a comparison grid', caption: 'Direction comparison' }),
          Object.freeze({ src: '/assets/learning-placeholders/architecture-constraint-map.svg', alt: 'The shared constraint map used to review each direction', caption: 'Constraint reference' }),
        ]) }),
        Object.freeze({ type: 'quote', text: 'The most useful image is not automatically the most dramatic one; it is the one that reveals a decision worth testing.', cite: 'Learning Portfolio visual study note' }),
      ]),
    }),
    Object.freeze({
      id: 'record-design-decisions',
      title: 'Record design decisions',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'For each direction, record what stayed true, what changed, what became clearer, and what cannot be evaluated from the image. Keep rejected directions when they explain the final choice.' }),
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Name the decision', text: 'Write the exact spatial or material choice being compared.' }),
          Object.freeze({ title: 'Attach visual evidence', text: 'Link the constraint map and the relevant generated direction.' }),
          Object.freeze({ title: 'Record uncertainty', text: 'Separate visible evidence from assumptions that still need testing.' }),
        ]) }),
        Object.freeze({ type: 'callout', tone: 'tip', title: 'End of series', text: 'Return to Works to continue with tools, systems, and later Stage 4 modules.' }),
      ]),
    }),
  ]),
});
~~~

- [ ] **Step 3: Create Architecture assets**

Create public/assets/learning-placeholders/architecture-constraint-map.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Architecture constraint map</title><desc id="desc">Light, access, structure, and use zones arranged on a generic floor plate.</desc>
  <rect width="1200" height="720" fill="#f5edda"/><rect x="130" y="100" width="940" height="520" rx="18" fill="#fffdf8" stroke="#112a50" stroke-width="8"/>
  <path d="M470 100v520M780 100v520M130 360h940" stroke="#112a50" stroke-width="5"/>
  <path d="M160 160h260v140H160z" fill="#f1c84a"/><path d="M810 400h230v170H810z" fill="#9dc7d8"/><circle cx="625" cy="360" r="105" fill="#d9c7ea"/>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="27" font-weight="700"><text x="210" y="240">LIGHT</text><text x="855" y="490">ACCESS</text><text x="560" y="370">USE</text><text x="505" y="165">STRUCTURE</text></g>
</svg>
~~~

Create public/assets/learning-placeholders/architecture-ai-comparison.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">AI direction comparison</title><desc id="desc">Four abstract architectural studies shown in a controlled comparison grid.</desc>
  <rect width="1200" height="720" fill="#112a50"/>
  <g fill="#fffdf8"><rect x="70" y="70" width="500" height="270" rx="20"/><rect x="630" y="70" width="500" height="270" rx="20"/><rect x="70" y="380" width="500" height="270" rx="20"/><rect x="630" y="380" width="500" height="270" rx="20"/></g>
  <g fill="#f1c84a"><path d="M140 280l120-150 110 90 120-110v170z"/><path d="M700 280V150h120v55h120v75z"/><path d="M140 590V460h350v130z"/><path d="M700 590l90-140 90 90 90-120 90 170z"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="24" font-weight="700"><text x="95" y="110">A / SHADE</text><text x="655" y="110">B / FRAME</text><text x="95" y="420">C / COURT</text><text x="655" y="420">D / RIDGE</text></g>
</svg>
~~~

- [ ] **Step 4: Register, verify, and commit**

Import and map ARCHITECTURE_TO_AI_PAGE:

~~~js
import { ARCHITECTURE_TO_AI_PAGE } from './architecture-to-ai.js';
[ARCHITECTURE_TO_AI_PAGE.routeId, ARCHITECTURE_TO_AI_PAGE],
~~~

Set the architecture-to-ai route fields:

~~~js
dataModule: 'architecture-to-ai',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add:

~~~js
architectureToAi: fileURLToPath(new URL('./tutorials/architecture-to-ai/index.html', import.meta.url)),
~~~

Create tutorials/architecture-to-ai/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic visual workflow from architectural constraints to comparable AI direction studies." />
    <meta property="og:title" content="Architecture to AI — Learning Portfolio" />
    <meta property="og:description" content="A constraint-led visual study and decision-recording workflow." />
    <title>Architecture to AI — Learning Portfolio</title>
  </head>
  <body data-route-id="architecture-to-ai">
    <div id="app"></div>
    <script type="module" src="/src/content/main.js"></script>
  </body>
</html>
~~~

Run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "Architecture" --workers=1
npm.cmd run build
Test-Path dist/tutorials/architecture-to-ai/index.html
git diff --check
git diff --stat
git add src/content/pages/architecture-to-ai.js src/content/pages/index.js src/portfolio/route-registry.js vite.config.js tutorials/architecture-to-ai/index.html public/assets/learning-placeholders/architecture-constraint-map.svg public/assets/learning-placeholders/architecture-ai-comparison.svg tests/unit/content-pages.test.js tests/e2e/content-article.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Architecture to AI article"
~~~

Expected: the complete five-page series Unit test and Architecture E2E now pass; Architecture remains excluded from Works until visual approval.

---

### Task 9: Approve Architecture visuals and activate the route

**Files:**

- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Modify: tests/unit/works-data.test.js
- Modify: tests/e2e/content-article.spec.js
- Modify: tests/e2e/works.spec.js
- Modify: tests/visual/content.visual.spec.js
- Regenerate: docs/learning/internal-route-inventory.md
- Create: five Architecture baselines
- Replace: Creator Workflow bottom baseline and four Works baselines

**Interfaces:**

- Promotes Architecture to implemented + matched, activates Creator Workflow Next, and activates the Architecture Works item.

- [ ] **Step 1: Write failing final activation assertions**

Add architecture-to-ai to implemented ids, assert implemented / matched, and add a Works Unit expectation:

~~~js
expect(resolveWorksItem(
  { id: 'architecture-ai', title: 'Architecture to AI', icon: 'AI', kind: 'internal', routeId: 'architecture-to-ai' },
  PORTFOLIO_ROUTES,
)).toMatchObject({
  interactive: true,
  href: '/tutorials/architecture-to-ai/',
  kind: 'internal',
});
~~~

Replace Creator Workflow disabled Next assertions with:

~~~js
await expect(page.locator('[data-article-next]')).toContainText('Architecture to AI');
await expect(page.locator('[data-article-next]')).toHaveAttribute('href', '/tutorials/architecture-to-ai/');
await expect(page.locator('[data-article-next]')).not.toHaveAttribute('aria-disabled');
~~~

Extend Works E2E:

~~~js
await expect(page.locator('[data-work-item="architecture-ai"]'))
  .toHaveAttribute('href', '/tutorials/architecture-to-ai/');
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --grep "Creator Workflow|Architecture|link semantics" --workers=1
~~~

Expected: the commands fail only on Architecture's not-yet-promoted status and links.

- [ ] **Step 2: Capture and inspect affected visuals**

Append:

~~~js
addArticleVisualCases({
  title: 'Architecture to AI',
  routeId: 'architecture-to-ai',
  sectionId: 'compare-generated-directions',
});
~~~

Run:

~~~powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Architecture to AI" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "Creator Workflow Notes bottom" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --update-snapshots --workers=1
~~~

Inspect ten affected PNGs at native size, especially gallery ratios, image viewer trigger sizes, mobile single-column order, endpoint navigation, and the two newly active Works items.

- [ ] **Step 3: Promote, verify, and commit**

Set architecture-to-ai to:

~~~js
dataModule: 'architecture-to-ai',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Regenerate inventory, then run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --grep "Creator Workflow|Architecture|link semantics" --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js tests/visual/home.visual.spec.js --grep "Architecture to AI|Creator Workflow Notes bottom|Works" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/content-article.spec.js tests/e2e/works.spec.js tests/visual/content.visual.spec.js docs/learning/internal-route-inventory.md tests/visual/content.visual.spec.js-snapshots tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve Architecture to AI article"
~~~

Expected: all five Article routes are implemented + matched and the article-series Unit contract is green.

---

### Task 10: Complete cross-page navigation, reference, responsive, and build contracts

**Files:**

- Modify: src/content/content.css
- Modify: tests/unit/portfolio-registry.test.js
- Modify: tests/unit/works-data.test.js
- Modify: tests/e2e/content-article.spec.js
- Modify: tests/e2e/works.spec.js
- Verify: src/content/pages/domain-basics.js
- Verify: src/content/pages/index.js
- Verify: src/portfolio/route-registry.js
- Verify: vite.config.js
- Regenerate: docs/learning/internal-route-inventory.md
- Replace: the five Article `top-390x844` and five Article `toc-open-390x844` visual baselines under tests/visual/content.visual.spec.js-snapshots/

**Interfaces:**

- Produces the final five-page navigation chain and four-route reference/viewport matrix.
- Verifies Works activates only Deployment and Architecture among the new articles.
- Verifies all eight Vite entries without adding a router.

- [ ] **Step 1: Lock final registry and Works Unit expectations**

The final implemented id list in tests/unit/portfolio-registry.test.js must be:

~~~js
expect(implemented.map((route) => route.id)).toEqual([
  'domain-basics',
  'deployment-notes',
  'live-sharing-notes',
  'creator-workflow-notes',
  'architecture-to-ai',
  'infinite-canvas',
]);
~~~

Add:

~~~js
it('gives every implemented article a matched visual and data module', () => {
  const articles = PORTFOLIO_ROUTES.filter(
    (route) => route.pageType === 'article' && route.implementationStatus === 'implemented',
  );
  expect(articles.map((route) => route.id)).toEqual([
    'domain-basics',
    'deployment-notes',
    'live-sharing-notes',
    'creator-workflow-notes',
    'architecture-to-ai',
  ]);
  articles.forEach((route) => {
    expect(route.dataModule).toBe(route.id);
    expect(route.visualStatus).toBe('matched');
  });
});
~~~

Keep the Deployment and Architecture Works expectations interactive, and add an honest non-Works assertion:

~~~js
it('keeps series-only articles out of the Works item list', () => {
  const routeIds = WORKS_DIMENSIONS.flatMap((dimension) => dimension.items)
    .map((item) => item.routeId)
    .filter(Boolean);
  expect(routeIds).not.toContain('live-sharing-notes');
  expect(routeIds).not.toContain('creator-workflow-notes');
});
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
~~~

Expected: 144 total Unit tests are now achievable; the listed files pass with five valid Article pages.

- [ ] **Step 2: Add the continuous navigation and browser Back cases**

Append to tests/e2e/content-article.spec.js:

~~~js
test('navigates continuously from Domain Basics to the article-series endpoint', async ({ page }) => {
  const expected = [
    ['Domain Basics', '/tutorials/domain-basics/'],
    ['Deployment Notes', '/tutorials/deployment-notes/'],
    ['Live Sharing Notes', '/tutorials/live-sharing-notes/'],
    ['Creator Workflow Notes', '/tutorials/creator-workflow-notes/'],
    ['Architecture to AI', '/tutorials/architecture-to-ai/'],
  ];
  await page.goto(expected[0][1]);
  for (let index = 0; index < expected.length; index += 1) {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(expected[index][0]);
    if (index < expected.length - 1) {
      await page.locator('[data-article-next]').click();
      await expect(page).toHaveURL(new RegExp(expected[index + 1][1].replaceAll('/', '\\/')));
    }
  }
  await expect(page.locator('[data-article-next]')).toContainText('End of series');
});

test('preserves browser Back between real nested article entries', async ({ page }) => {
  await page.goto('/tutorials/deployment-notes/');
  await page.locator('[data-article-next]').click();
  await expect(page).toHaveURL(/\/tutorials\/live-sharing-notes\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/tutorials\/deployment-notes\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Deployment Notes');
});
~~~

- [ ] **Step 3: Add reference override coverage for every new route**

Append:

~~~js
const NEW_ARTICLE_ROUTES = [
  { id: 'deployment-notes', path: '/tutorials/deployment-notes/', previous: '/tutorials/domain-basics/', next: '/tutorials/live-sharing-notes/' },
  { id: 'live-sharing-notes', path: '/tutorials/live-sharing-notes/', previous: '/tutorials/deployment-notes/', next: '/tutorials/creator-workflow-notes/' },
  { id: 'creator-workflow-notes', path: '/tutorials/creator-workflow-notes/', previous: '/tutorials/live-sharing-notes/', next: '/tutorials/architecture-to-ai/' },
  { id: 'architecture-to-ai', path: '/tutorials/architecture-to-ai/', previous: '/tutorials/creator-workflow-notes/', next: null },
];

for (const route of NEW_ARTICLE_ROUTES) {
  test('uses a valid development reference override for ' + route.id, async ({ page }) => {
    await page.route('**/reference-local/portfolio.json', (request) => request.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        pages: {
          [route.id]: {
            title: 'Local ' + route.id,
            sections: [{
              id: 'local-section',
              title: 'Local Section',
              blocks: [{ type: 'paragraph', text: 'Local-only reference copy.' }],
            }],
            routeId: 'attempted-route-change',
            previousRoute: null,
            nextRoute: null,
            script: 'alert(1)',
          },
        },
      }),
    }));
    await page.goto(route.path + '?reference=1');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Local ' + route.id);
    await expect(page.locator('[data-content-section]')).toHaveCount(1);
    expect(await page.locator('body').getAttribute('data-route-id')).toBe(route.id);
    await expect(page.locator('[data-article-previous]')).toHaveAttribute('href', route.previous);
    if (route.next) {
      await expect(page.locator('[data-article-next]')).toHaveAttribute('href', route.next);
    } else {
      await expect(page.locator('[data-article-next]')).toContainText('End of series');
      await expect(page.locator('[data-article-next]')).not.toHaveAttribute('href');
    }
    expect(await page.locator('script').evaluateAll((scripts) => scripts.some(
      (script) => script.textContent.includes('alert(1)'),
    ))).toBe(false);
  });
}
~~~

This proves each route can read allowed fields while route identity, navigation ownership, and script injection remain outside override control. Do not assert the total script count: Vite development pages include runtime scripts. Existing Unit tests continue to cover missing file, HTTP failure, invalid JSON, invalid structure, production, and absent query fallback.

- [ ] **Step 4: Add the four-route responsive and accessibility matrix**

Append:

~~~js
const ARTICLE_RESPONSIVE_CASES = [
  { id: 'deployment-notes', section: 'publish-safely' },
  { id: 'live-sharing-notes', section: 'keep-the-room-involved' },
  { id: 'creator-workflow-notes', section: 'publish-a-working-version' },
  { id: 'architecture-to-ai', section: 'compare-generated-directions' },
];

for (const article of ARTICLE_RESPONSIVE_CASES) {
  for (const viewport of [
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
    { name: '390x844', width: 390, height: 844 },
  ]) {
    test('keeps ' + article.id + ' usable at ' + viewport.name, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
      await page.setViewportSize(viewport);
      if (viewport.name === '1280x720') await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/tutorials/' + article.id + '/');
      if (viewport.name === '1280x720') {
        expect(await page.evaluate(() => getComputedStyle(document.body).scrollBehavior)).toBe('auto');
      }
      const toc = page.locator('[data-content-toc]');
      if (viewport.width === 390) await toc.locator('summary').click();
      await toc.locator('[data-toc-link="' + article.section + '"]').click();
      await expect(page).toHaveURL(new RegExp('#' + article.section + '$'));
      await expect(toc.locator('[data-toc-link="' + article.section + '"]'))
        .toHaveAttribute('aria-current', 'location');
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const heights = await page.locator(
        '[data-back-to-works], summary, [data-toc-link], [data-copy-code], [data-content-image], [data-close-viewer], .content-link-list a, .content-demo__link, .content-pagination__item[href]',
      ).evaluateAll((elements) => elements
        .filter((element) => element.offsetParent !== null)
        .map((element) => element.getBoundingClientRect().height));
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
      expect(errors).toEqual([]);
    });
  }
}
~~~

- [ ] **Step 5: Fix the reproduced mobile title overflow and refresh affected baselines**

First isolate the failing contract added in Step 4:

~~~powershell
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "keeps architecture-to-ai usable at 390x844" --workers=1
~~~

Expected before the fix: FAIL with document horizontal overflow `6`, while body overflow remains non-positive.

Change only the mobile title declaration in src/content/content.css:

~~~css
@media (max-width: 560px) {
  .content-title { font-size: clamp(3rem, 16vw, 5rem); }
}
~~~

The existing media-query body remains unchanged; replace only the declaration value. Do not add a route-specific selector, insert a zero-width title character, or change the title data.

Run the isolated contract again:

~~~powershell
npx.cmd playwright test tests/e2e/content-article.spec.js --grep "keeps architecture-to-ai usable at 390x844" --workers=1
~~~

Expected after the fix: PASS with document and body overflow at or below zero.

Refresh and verify every Article mobile top and open-TOC baseline because the shared rule affects all five pages:

~~~powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "top at 390x844|open mobile TOC at 390x844" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/content.visual.spec.js --grep "top at 390x844|open mobile TOC at 390x844" --workers=1
~~~

Expected: 10 visual cases pass. Inspect all 10 PNGs at native size and confirm exact titles remain legible, natural word wrapping is preserved, the TOC does not overlap the hero, images stay inside the viewport, and no clipping or horizontal scroll appears.

- [ ] **Step 6: Verify Works links and the eight-entry build**

The Works E2E link-semantics test must assert:

~~~js
await expect(page.locator('[data-work-item="deployment"]'))
  .toHaveAttribute('href', '/tutorials/deployment-notes/');
await expect(page.locator('[data-work-item="architecture-ai"]'))
  .toHaveAttribute('href', '/tutorials/architecture-to-ai/');
~~~

Run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/unit/reference-loader.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --workers=1
npm.cmd run build
$entries = @(
  'dist/index.html',
  'dist/works.html',
  'dist/infinite-canvas.html',
  'dist/tutorials/domain-basics/index.html',
  'dist/tutorials/deployment-notes/index.html',
  'dist/tutorials/live-sharing-notes/index.html',
  'dist/tutorials/creator-workflow-notes/index.html',
  'dist/tutorials/architecture-to-ai/index.html'
)
$missing = $entries | Where-Object { -not (Test-Path $_) }
if ($missing) { throw "Missing build entries: $($missing -join ', ')" }
~~~

Expected: the four listed Unit files pass; content/Works E2E passes including 12 new responsive cases and four reference cases; inventory is synchronized; all eight output entries exist.

- [ ] **Step 7: Review and commit**

~~~powershell
git diff --check
git diff --stat
git diff -- src/content/content.css tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/content-article.spec.js tests/e2e/works.spec.js docs/learning/internal-route-inventory.md
git add src/content/content.css tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/content-article.spec.js tests/e2e/works.spec.js docs/learning/internal-route-inventory.md tests/visual/content.visual.spec.js-snapshots
git commit -m "test: complete portfolio article series"
~~~

---

### Task 11: Run the full gate and write Verification evidence

**Files:**

- Create: docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md
- Modify: CLAUDE.md
- Regenerate: AGENTS.md through scripts/sync-agent-rules.ps1
- Verify only: every product and test file changed by Tasks 1–10

**Interfaces:**

- Produces the evidence commit consumed by the Stage 4 Monitor.
- Does not edit the Monitor, merge the child branch, create S4-B4 documents, or delete the worktree.

- [ ] **Step 1: Verify inventory, route states, and scope**

~~~powershell
npm.cmd run portfolio:inventory:check
node --input-type=module -e "import('./src/portfolio/route-registry.js').then(({PORTFOLIO_ROUTES}) => { const articles = PORTFOLIO_ROUTES.filter((route) => route.pageType === 'article'); if (articles.length !== 5 || articles.some((route) => route.implementationStatus !== 'implemented' || route.visualStatus !== 'matched' || route.dataModule !== route.id)) process.exit(1); })"
$base = git merge-base HEAD feature/works-portfolio
git diff --name-only $base HEAD
git diff --check $base HEAD
~~~

Expected: exactly five Article routes are implemented + matched; changed paths are limited to approved Article data/assets/entries, registry/build registration, tests, generated inventory, audit, Verification, synchronized rules, and the approved one-line mobile `.content-title` change in src/content/content.css. No Home, Canvas, shared content renderer/Blocks/navigation/interactions, other shared style, Dashboard, network, design-showcase, history, or Stage 5 file appears.

- [ ] **Step 2: Run the full Unit gate**

~~~powershell
npm.cmd test
~~~

Expected: 22 Unit files and 144 Unit tests pass.

- [ ] **Step 3: Run the complete E2E gate**

~~~powershell
npx.cmd playwright test tests/e2e --grep-invert @performance --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
~~~

Expected: 166 non-performance E2E tests pass and the one Infinite Canvas performance test passes. If an unchanged-code parallel flake occurs, rerun the isolated case and then rerun the complete unchanged-code command; record both attempts.

- [ ] **Step 4: Run the complete visual gate**

~~~powershell
npm.cmd run test:visual
~~~

Expected: 63 visual tests pass on bundled Windows Chromium, including 20 new article baselines, the updated article-navigation baselines, and updated Works baselines.

- [ ] **Step 5: Run the production build and assert all entries**

~~~powershell
npm.cmd run build
$entries = @(
  'dist/index.html',
  'dist/works.html',
  'dist/infinite-canvas.html',
  'dist/tutorials/domain-basics/index.html',
  'dist/tutorials/deployment-notes/index.html',
  'dist/tutorials/live-sharing-notes/index.html',
  'dist/tutorials/creator-workflow-notes/index.html',
  'dist/tutorials/architecture-to-ai/index.html'
)
$missing = $entries | Where-Object { -not (Test-Path $_) }
if ($missing) { throw "Missing build entries: $($missing -join ', ')" }
~~~

Expected: Vite succeeds and every listed entry exists.

- [ ] **Step 6: Update authoritative project scope and mirror rules**

First verify the old scope statement exists:

~~~powershell
Select-String -Path CLAUDE.md -SimpleMatch 'The next unimplemented Stage 4 scope is the remaining long-form article routes'
~~~

Replace that statement with:

~~~markdown
- Stage 4 third batch is complete: all five long-form Article routes, their shared navigation chain, reference coverage, responsive matrix, assets, and visual baselines are implemented and verified.
- The next unimplemented Stage 4 scope is the App / Dashboard page group; do not begin it without a separately approved fourth-batch specification and executable plan.
~~~

Do not alter unrelated rules. Regenerate and verify:

~~~powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
~~~

- [ ] **Step 7: Write the Verification document with literal evidence**

Create docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md with:

~~~markdown
# Portfolio Articles Verification

## Scope

- Batch: S4-B3 — All Article Pages
- Branch: feature/portfolio-articles
- Integration target: feature/works-portfolio
- Product result: five Article routes implemented + matched
- Excluded scope remained unchanged: Dashboard, network, design showcase, history, Stage 5, OS Home, Infinite Canvas
- Approved shared-style exception: mobile `.content-title` changed from `clamp(3.2rem, 17vw, 5rem)` to `clamp(3rem, 16vw, 5rem)`; no renderer, Block, navigation, interaction, or route-specific CSS change

## Route result

| Route | Local path | Data module | Implementation | Visual |
|---|---|---|---|---|
| Domain Basics | /tutorials/domain-basics/ | domain-basics | implemented | matched |
| Deployment Notes | /tutorials/deployment-notes/ | deployment-notes | implemented | matched |
| Live Sharing Notes | /tutorials/live-sharing-notes/ | live-sharing-notes | implemented | matched |
| Creator Workflow Notes | /tutorials/creator-workflow-notes/ | creator-workflow-notes | implemented | matched |
| Architecture to AI | /tutorials/architecture-to-ai/ | architecture-to-ai | implemented | matched |

## Verification results

- Route inventory drift check: passed
- Unit: 22 files / 144 tests passed
- E2E: 166 tests passed
- Infinite Canvas performance: 1 test passed
- Visual regression: 63 tests passed
- Production build: passed with 8 HTML entries
- CLAUDE.md / AGENTS.md SHA-256: identical
- Console and page errors in Article matrix: 0
- Horizontal overflow at 1440×900, 1280×720, and 390×844: 0

## Visual evidence

- 20 new Article baselines approved
- All 10 Article mobile top/open-TOC baselines reapproved after the shared title-scale correction
- Domain Basics, Deployment Notes, Live Sharing Notes, and Creator Workflow bottom-navigation baselines reapproved as their Next route became active
- Four Works baselines reapproved after Deployment Notes and Architecture to AI became active

## Content and asset policy

- Committed copy is original generic Learning Portfolio Mock content
- Committed article imagery consists of project-owned SVG learning diagrams
- No Esther personal text, images, experience, Logo, or brand asset was committed
- Public reference screenshots remain outside Git

## Git evidence

- Verification commit: this document and synchronized rule files
- Merge status: not merged; Stage 4 Monitor owns integration

## Remaining risks

- Public reference pages may evolve after the recorded audit date
- Screenshot approval remains tied to bundled Windows Chromium and committed fonts
- Development reference overrides remain optional, local, and Git-ignored
~~~

Append one Markdown bullet under Git evidence for every literal Task 1–10 commit hash and subject obtained from:

~~~powershell
$base = git merge-base HEAD feature/works-portfolio
git log --reverse --format='%h %s' "$base..HEAD"
~~~

Do not leave template labels, unknown values, or unevaluated commands in the committed Verification.

- [ ] **Step 8: Final review and Verification commit**

~~~powershell
rg -n '\b(TBD|TODO)\b|待定|not-recorded|not-created|unknown later' docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md
git diff --check
git diff --stat
git diff -- CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md
git status --short
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md
git commit -m "docs: verify portfolio article rollout"
git status --short --branch
~~~

Expected: placeholder scan has no matches, the worktree is clean, and the final child HEAD contains the Verification. Report the final commit and all gate results to the Monitor; do not merge.

---

## Completion Checklist

- [ ] Four public references were audited without committing source assets.
- [ ] Four new pages each use at least four sections and five approved block types.
- [ ] Five Article routes are implemented + matched and form the approved navigation chain.
- [ ] Deployment and Architecture Works items are real same-site links.
- [ ] Four new routes support direct load, Back, reference override, reduced motion, keyboard use, and zero-error responsive operation.
- [ ] Twenty new visual baselines and every affected old baseline were reviewed.
- [ ] Inventory, 144 Unit, 166 E2E, one Canvas performance test, 63 visual tests, and eight-entry build passed.
- [ ] Verification and synchronized project rules were committed.
- [ ] Monitor, main, later Stage 4 batches, Stage 5, Home, Canvas, shared renderer, Blocks, navigation, and interactions remain untouched; shared CSS differs only by the approved mobile title declaration.
