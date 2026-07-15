# Portfolio History and Hero Experiments Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task with Inline Execution. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement and visually approve two distinct interface archive pages and one accessible four-variant Hero typography playground, then activate all three history routes in Works and the Stage 4 inventory.

**Architecture:** Three thin HTML entries load one history-page entry module. A shared shell owns return navigation, group navigation, accessibility, and error fallback; Archive V1, Archive V2, and Hero Playground own explicit renderers and root-scoped CSS, while the Hero module alone owns transient variant state and keyboard behavior.

**Tech Stack:** Vanilla JavaScript ES modules, Vite multi-page build, DOM APIs, scoped CSS, Vitest, Playwright, and Playwright screenshot assertions.

## Global Constraints

- Execute only after the Stage 4 Monitor records `S4-B5B` as `integrated`, its post-merge gate as passed, and `currentCursor: S4-B5C`.
- Reuse the registered clean `feature/portfolio-history` worktree at `E:\Projects\design-website\.worktrees\portfolio-history`; Tasks 1–8 are complete at `eed6af6a256f5a735d864d11d13ba0ae220e257d`. Do not rerun or rewrite those task commits.
- Use `docs/superpowers/specs/2026-07-14-portfolio-history-design.md` at commit `dd989e7a59b6293a12c2ae2aae5e1629c9e61f86` as the batch authority.
- Keep `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md` unchanged inside the child branch; the integration Monitor owns status transitions.
- If the S4-B5B post-merge route registry, Works data, Vite inputs, test commands, rule files, or visual conventions materially differ from this Plan, stop and refresh the Spec and Plan before product changes.
- Implement and visually approve in this order: Interface Archive V1, Interface Archive V2, Hero Type Playground.
- Keep `src/history-pages/**` isolated; do not create a universal renderer, client router, global store, persistence layer, arbitrary HTML content system, or runtime reference loader.
- Hero Playground exposes exactly `editorial`, `index`, `signal`, and `quiet`; initial state is always `editorial` and refresh discards the current choice.
- Treat the public Hero page's five simultaneous A–E directions, anchor navigation, scroll-shrinking title, hover-flip card, and terminal-typing sequence as factual visual and information-structure references only; do not implement those capabilities.
- Commit only original generic learning content and CSS-generated decoration; do not commit public reference screenshots, copied personal content, third-party brand assets, or remote runtime dependencies.
- Do not modify `src/home/**`, `src/canvas/**`, `src/content/**`, `src/dashboards/**`, `src/knowledge-network/**`, `src/design-showcase/**`, `src/styles/canvas.css`, or `src/portfolio/reference-loader.js`.
- Do not implement S4-B6, Stage 5 routing, cross-page transitions, Hero text editing, color/font pickers, drag layout, export, sharing, URL state, or storage.
- Every product task starts with a failing test, implements the minimum approved behavior, runs related tests, reviews the diff, and creates a task-level commit.
- Primary viewports are 1440×900, 1280×720, and 390×844. Document and body horizontal overflow must be zero, visible interactive targets at least 44px high, and reduced-motion operation complete.
- Preserve the nine approved new Windows Chromium History baselines: two for V1, two for V2, four desktop Hero variants, and one mobile default Hero. Refresh exactly two existing Works baselines—`works-390x844-chromium-win32.png` and `works-item-focus-1440x900-chromium-win32.png`—only for the three history items changing from placeholder to active-link presentation.
- Do not modify `tests/visual/home.visual.spec.js`, screenshot thresholds, test coverage, Works product code, or any baseline other than those two named Works PNGs. The complete Visual target is 111/111.
- The finished build has nineteen HTML inputs: the S4-B5B sixteen-entry baseline plus three history entries. If the Monitor records a different passing S4-B5B count, refresh this literal expectation before implementation.
- `CLAUDE.md` is authoritative. Never edit `AGENTS.md` directly; regenerate it only with `scripts/sync-agent-rules.ps1` in the final task.
- Do not merge the child branch. The Monitor performs the verified non-fast-forward merge and post-merge gate.

## Execution Preflight

- [ ] **Step 1: Verify the Monitor launch record and clean child worktree**

Run from `E:\Projects\design-website\.worktrees\portfolio-history`:

```powershell
$monitor = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
git status --short --branch
git log -10 --oneline --decorate
Select-String -Path $monitor -Pattern '^currentCursor: S4-B5C$'
Select-String -Path $monitor -Pattern '^currentManagedUnit: S4-B5C$'
Select-String -Path $monitor -Pattern '^status: in-progress$'
Select-String -Path $monitor -Pattern '^dependsOn: S4-B5B$'
Select-String -Path $monitor -Pattern '^baseCommit: [0-9a-f]{7,40}$'
$launchCommit = git rev-parse HEAD
$launchLine = (git rev-list --parents -n 1 $launchCommit).Trim().Split(' ', [System.StringSplitOptions]::RemoveEmptyEntries)
if ($launchLine.Count -ne 2) { throw 'S4-B5C launch commit must have exactly one parent' }
$b5cStart = (Select-String -Path $monitor -Pattern '^### S4-B5C').LineNumber
$recordedBase = (((Get-Content $monitor | Select-Object -Skip $b5cStart | Select-String '^baseCommit:' | Select-Object -First 1).Line -split ':', 2)[1]).Trim()
if ($launchLine[1] -ne $recordedBase) { throw "Launch parent $($launchLine[1]) does not match Monitor base $recordedBase" }
$launchPaths = @(git diff --name-only $recordedBase $launchCommit)
if ($launchPaths.Count -ne 1 -or $launchPaths[0] -ne $monitor) { throw "Unexpected launch diff: $($launchPaths -join ', ')" }
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ before S4-B5C' }
```

Expected: current branch is `feature/portfolio-history`, the worktree has no changes, the refreshed launch commit has one parent equal to the Monitor base and changes only the Monitor, the Monitor owns S4-B5C as the only in-progress unit, S4-B5B is integrated, and the rule hashes match.

- [ ] **Step 2: Run the inherited S4-B5B gate**

```powershell
npm.cmd install --package-lock=false
npm.cmd run portfolio:inventory:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
```

Expected: every inherited command exits 0, the literal counts match the Monitor's S4-B5B post-merge evidence, and Vite reports sixteen inputs. Record the literal Unit, E2E, performance, visual, and input counts in working notes for Task 8. Do not edit product code if any inherited gate fails.

- [ ] **Step 3: Confirm the three route identities remain unchanged**

```powershell
node --input-type=module -e "import('./src/portfolio/route-registry.js').then(({PORTFOLIO_ROUTES}) => { const rows=PORTFOLIO_ROUTES.filter(({pageType})=>pageType==='history'); console.log(JSON.stringify(rows.map(({id,localRoute,implementationStatus,visualStatus})=>({id,localRoute,implementationStatus,visualStatus})),null,2)); if(rows.length!==3) process.exit(1); })"
```

Expected: exactly `interface-archive-v1`, `interface-archive-v2`, and `hero-type-playground`, all still pending implementation at their approved local routes. Any identity or route change requires a freshness refresh.

---

### Task 1: Re-audit the three public history references

**Files:**

- Create: `docs/learning/history-reference-audit.md`

**Interfaces:**

- Consumes: the public V1, V2, and Hero Playground routes plus the approved fallback direction in the Spec.
- Produces: committed evidence for the two static-history references and the approved reference-only interpretation of the public Hero page.

- [ ] **Step 1: Capture structural evidence without committing source assets**

Inspect these routes at 1440×900 and 390×844:

```text
https://hiesther.me/website-ver1.html
https://hiesther.me/website-ver2.html
https://hiesther.me/hero-playground.html
```

For V1 and V2 record HTTP result, final URL, section order, grid, type hierarchy, color relationships, controls, mobile rearrangement, touch-target pattern, overflow, and runtime dependencies. For Hero record the five A–E directions, page anchors, simultaneous section order, the scroll-shrinking title, hover-flip card, terminal-typing sequence, initial DOM controls, mobile rearrangement, overflow, and runtime dependencies. Store temporary screenshots only under:

```text
.superpowers/reference/stage-four-history/
```

Expected: the evidence confirms the refreshed Spec's reference-only interpretation or records that a route is unavailable. The known five-direction, anchor, scroll, flip, and typing behaviors do not trigger another refresh. Stop and have the Monitor mark S4-B5C `needs-refresh` only if the route identities change or Hero exposes an additional core capability outside that approved known list which would materially change the local four-variant contract.

- [ ] **Step 2: Write the audit document**

Create `docs/learning/history-reference-audit.md` with exactly these sections:

```markdown
# Stage Four History Reference Audit

## Audit conditions

## Interface Archive V1

### Availability
### Desktop composition
### Mobile composition
### Type, color, and spacing relationships
### Approved local interpretation
### Scope conclusion

## Interface Archive V2

### Availability
### Desktop composition
### Mobile composition
### Type, color, and spacing relationships
### Approved local interpretation
### Scope conclusion

## Hero Type Playground

### Availability
### Direction count and page navigation
### Simultaneous compositions and dynamic behaviors
### Desktop composition
### Mobile composition
### Approved local interpretation
### Scope conclusion

## Cross-page conclusions

## Asset and content policy
```

Under every heading write observed facts, including explicit unavailable evidence when applicable. End each `Scope conclusion` with the exact sentence `The approved S4-B5C scope remains valid.` Do not include copied personal text, screenshot links, private paths, or subjective filler.

- [ ] **Step 3: Verify and commit the audit**

```powershell
rg -n "TBD|TODO|to be added|fill in|<[^>]+>" docs/learning/history-reference-audit.md
git diff --check
git status --short
git add docs/learning/history-reference-audit.md
git commit -m "docs: audit portfolio history references"
```

Expected: `rg` returns no matches, only the audit is staged, the ignored screenshot directory is absent from `git status`, and the commit succeeds.

---

### Task 2: Add frozen history data and variant resolution

**Files:**

- Create: `src/history-pages/history-data.js`
- Create: `tests/unit/history-pages.test.js`

**Interfaces:**

- Produces: `HISTORY_PAGE_LINKS`, `HERO_VARIANTS`, `resolveHeroVariant(variantId)`, and `getHistoryPageLink(routeId)`.
- Consumers: Tasks 3–5 use these exact exports; Task 6 validates their route identities.

- [ ] **Step 1: Write the failing data tests**

Create `tests/unit/history-pages.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  HERO_VARIANTS,
  HISTORY_PAGE_LINKS,
  getHistoryPageLink,
  resolveHeroVariant,
} from '../../src/history-pages/history-data.js';

describe('history page data', () => {
  it('defines the three approved history links in navigation order', () => {
    expect(HISTORY_PAGE_LINKS).toEqual([
      { routeId: 'interface-archive-v1', label: 'Archive 01', href: '/interface-archive-v1.html' },
      { routeId: 'interface-archive-v2', label: 'Archive 02', href: '/interface-archive-v2.html' },
      { routeId: 'hero-type-playground', label: 'Hero Lab', href: '/hero-type-playground.html' },
    ]);
    expect(new Set(HISTORY_PAGE_LINKS.map(({ routeId }) => routeId)).size).toBe(3);
    expect(Object.isFrozen(HISTORY_PAGE_LINKS)).toBe(true);
    HISTORY_PAGE_LINKS.forEach((link) => expect(Object.isFrozen(link)).toBe(true));
  });

  it('looks up approved links without exposing a mutable fallback', () => {
    expect(getHistoryPageLink('interface-archive-v2')).toMatchObject({ label: 'Archive 02' });
    expect(getHistoryPageLink('missing')).toBeNull();
  });

  it('defines four frozen Hero variants in approved order', () => {
    expect(HERO_VARIANTS.map(({ id }) => id)).toEqual(['editorial', 'index', 'signal', 'quiet']);
    expect(HERO_VARIANTS.map(({ label }) => label)).toEqual(['Editorial', 'Index', 'Signal', 'Quiet']);
    expect(Object.isFrozen(HERO_VARIANTS)).toBe(true);
    HERO_VARIANTS.forEach((variant) => expect(Object.isFrozen(variant)).toBe(true));
  });

  it('resolves known variants and falls back to editorial', () => {
    expect(resolveHeroVariant('signal')).toMatchObject({ id: 'signal', label: 'Signal' });
    expect(resolveHeroVariant(null).id).toBe('editorial');
    expect(resolveHeroVariant('').id).toBe('editorial');
    expect(resolveHeroVariant('unknown').id).toBe('editorial');
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

```powershell
npx.cmd vitest run tests/unit/history-pages.test.js
```

Expected: FAIL because `src/history-pages/history-data.js` does not exist.

- [ ] **Step 3: Implement the frozen data module**

Create `src/history-pages/history-data.js`:

```js
const freezeList = (items) => Object.freeze(items.map((item) => Object.freeze({ ...item })));

export const HISTORY_PAGE_LINKS = freezeList([
  { routeId: 'interface-archive-v1', label: 'Archive 01', href: '/interface-archive-v1.html' },
  { routeId: 'interface-archive-v2', label: 'Archive 02', href: '/interface-archive-v2.html' },
  { routeId: 'hero-type-playground', label: 'Hero Lab', href: '/hero-type-playground.html' },
]);

export const HERO_VARIANTS = freezeList([
  {
    id: 'editorial',
    label: 'Editorial',
    eyebrow: 'FIELD NOTE 01',
    title: 'Make the idea readable.',
    note: 'A serif-led opening with a handwritten aside.',
    anatomy: 'Serif headline · offset note · warm paper field',
  },
  {
    id: 'index',
    label: 'Index',
    eyebrow: 'STUDY / 02',
    title: 'Observe. Build. Reflect.',
    note: 'A structured index with code-like metadata.',
    anatomy: 'Numbered grid · code labels · aligned baseline',
  },
  {
    id: 'signal',
    label: 'Signal',
    eyebrow: 'NOW TRANSMITTING',
    title: 'Learning leaves a signal.',
    note: 'A high-contrast typographic broadcast.',
    anatomy: 'Dark field · broadcast line · concentrated contrast',
  },
  {
    id: 'quiet',
    label: 'Quiet',
    eyebrow: 'A SMALL PRACTICE',
    title: 'Leave room for the next thought.',
    note: 'A minimal composition led by whitespace.',
    anatomy: 'Open field · restrained scale · quiet annotation',
  },
]);

const linksByRoute = new Map(HISTORY_PAGE_LINKS.map((link) => [link.routeId, link]));
const variantsById = new Map(HERO_VARIANTS.map((variant) => [variant.id, variant]));

export function getHistoryPageLink(routeId) {
  return linksByRoute.get(routeId) ?? null;
}

export function resolveHeroVariant(variantId) {
  return variantsById.get(variantId) ?? HERO_VARIANTS[0];
}
```

- [ ] **Step 4: Run the targeted Unit test**

```powershell
npx.cmd vitest run tests/unit/history-pages.test.js
```

Expected: 4 tests pass.

- [ ] **Step 5: Review and commit**

```powershell
git diff --check
git diff -- src/history-pages/history-data.js tests/unit/history-pages.test.js
git add src/history-pages/history-data.js tests/unit/history-pages.test.js
git commit -m "feat: add history page data"
```

Expected: only the data module and its Unit test are committed.

---

### Task 3: Build the shared shell and Interface Archive V1

**Files:**

- Create: `interface-archive-v1.html`
- Create: `src/history-pages/main.js`
- Create: `src/history-pages/history-shell.js`
- Create: `src/history-pages/archive-v1.js`
- Create: `src/history-pages/history.css`
- Create: `src/history-pages/interface-archive-v1.css`
- Create: `tests/e2e/history-pages.spec.js`

**Interfaces:**

- `renderHistoryShell({ root, routeId, renderContent })` creates shared navigation and returns the page element.
- `renderArchiveV1(main)` appends the V1 composition and returns `() => {}`.
- `main.js` owns the approved renderer map and calls a returned cleanup function on `pagehide`.

- [ ] **Step 1: Write the failing V1 E2E contract**

Create `tests/e2e/history-pages.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('opens Interface Archive V1 with shared history navigation', async ({ page }) => {
  await page.goto('/interface-archive-v1.html');
  await expect(page).toHaveTitle('Interface Archive V1 — Learning Portfolio');
  await expect(page.getByTestId('history-page')).toHaveClass(/history-page--archive-v1/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A practice before the system.');
  await expect(page.locator('[data-history-version="01"]')).toBeVisible();
  await expect(page.locator('[data-history-practice]')).toHaveCount(3);
  await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText('Archive 01');
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  await expect(page.locator('button, input, select, textarea')).toHaveCount(0);
});
```

- [ ] **Step 2: Run the test to verify it fails**

```powershell
npx.cmd playwright test tests/e2e/history-pages.spec.js --grep "Archive V1"
```

Expected: FAIL because `/interface-archive-v1.html` is not implemented.

- [ ] **Step 3: Create the thin V1 entry**

Create `interface-archive-v1.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="An original editorial archive of an early learning interface direction." />
    <meta property="og:title" content="Interface Archive V1 — Learning Portfolio" />
    <meta property="og:description" content="A paper-led interface study built from notes, practice, and selected experiments." />
    <title>Interface Archive V1 — Learning Portfolio</title>
  </head>
  <body data-route-id="interface-archive-v1">
    <div id="app"></div>
    <script type="module" src="/src/history-pages/main.js"></script>
  </body>
</html>
```

- [ ] **Step 4: Implement the shared shell**

Create `src/history-pages/history-shell.js`:

```js
import { HISTORY_PAGE_LINKS } from './history-data.js';

const PAGE_CLASSES = Object.freeze({
  'interface-archive-v1': 'history-page--archive-v1',
  'interface-archive-v2': 'history-page--archive-v2',
  'hero-type-playground': 'history-page--hero-playground',
});

function createLink({ label, href, current = false, className = '' }) {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = href;
  link.className = className;
  if (current) link.setAttribute('aria-current', 'page');
  return link;
}

export function renderHistoryUnavailable(root) {
  root.replaceChildren();
  const page = document.createElement('div');
  page.className = 'history-page history-page--unavailable';
  page.dataset.testid = 'history-page';
  const main = document.createElement('main');
  const heading = document.createElement('h1');
  heading.textContent = 'This history page is unavailable.';
  main.append(heading, createLink({ label: 'Back to Works', href: '/#works' }));
  page.append(main);
  root.append(page);
  return page;
}

export function renderHistoryShell({ root, routeId, renderContent }) {
  const pageClass = PAGE_CLASSES[routeId];
  if (!pageClass || typeof renderContent !== 'function') return renderHistoryUnavailable(root);

  root.replaceChildren();
  const page = document.createElement('div');
  page.className = `history-page ${pageClass}`;
  page.dataset.testid = 'history-page';

  const skip = createLink({ label: 'Skip to content', href: '#history-content', className: 'history-skip-link' });
  const header = document.createElement('header');
  header.className = 'history-header';
  const brand = document.createElement('p');
  brand.className = 'history-header__brand';
  brand.textContent = 'Learning Portfolio / History';
  const nav = document.createElement('nav');
  nav.className = 'history-nav';
  nav.dataset.historyNav = '';
  nav.setAttribute('aria-label', 'History pages');
  HISTORY_PAGE_LINKS.forEach((link) => nav.append(createLink({ ...link, current: link.routeId === routeId })));
  const back = createLink({ label: 'Back to Works', href: '/#works', className: 'history-header__back' });
  back.dataset.backToWorks = '';
  header.append(brand, nav, back);

  const main = document.createElement('main');
  main.id = 'history-content';
  main.tabIndex = -1;
  renderContent(main);
  page.append(skip, header, main);
  root.append(page);
  return page;
}
```

- [ ] **Step 5: Implement the V1 renderer and entry dispatcher**

Create `src/history-pages/archive-v1.js`:

```js
const practices = [
  ['01', 'Observe', 'Collect the constraint before choosing the form.'],
  ['02', 'Build', 'Make one honest version that can be used and tested.'],
  ['03', 'Reflect', 'Name what changed so the next version starts wiser.'],
];

export function renderArchiveV1(main) {
  main.innerHTML = `
    <section class="archive-v1-hero" aria-labelledby="archive-v1-title">
      <div class="archive-v1-hero__copy">
        <p class="history-kicker" data-history-version="01">INTERFACE ARCHIVE / VERSION 01</p>
        <h1 id="archive-v1-title">A practice before the system.</h1>
        <p class="archive-v1-hero__lead">An early direction built from field notes, small experiments, and the patience to revise.</p>
      </div>
      <p class="archive-v1-note" aria-label="Margin note">keep the question visible</p>
    </section>
    <section class="archive-v1-practices" aria-labelledby="archive-v1-practices-title">
      <header><p class="history-kicker">WORKING RHYTHM</p><h2 id="archive-v1-practices-title">Three moves, repeated.</h2></header>
      <div class="archive-v1-practices__grid">
        ${practices.map(([number, title, text]) => `<article data-history-practice><span>${number}</span><h3>${title}</h3><p>${text}</p></article>`).join('')}
      </div>
    </section>
    <section class="archive-v1-index" aria-labelledby="archive-v1-index-title">
      <p class="history-kicker">SELECTED EXPERIMENTS</p>
      <h2 id="archive-v1-index-title">A loose index of useful attempts.</h2>
      <ol>
        <li><span>Field map</span><small>Questions arranged before answers</small></li>
        <li><span>Reading trail</span><small>Sources connected to decisions</small></li>
        <li><span>Reflection sheet</span><small>What worked, what moved, what remains</small></li>
      </ol>
    </section>
    <footer class="history-closing"><p>Version 01 favored intuition, paper, and visible process.</p></footer>`;
  return () => {};
}
```

Create `src/history-pages/main.js`:

```js
import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './history.css';
import './interface-archive-v1.css';
import './interface-archive-v2.css';
import './hero-playground.css';
import { renderArchiveV1 } from './archive-v1.js';
import { renderArchiveV2 } from './archive-v2.js';
import { renderHeroPlayground } from './hero-playground.js';
import { renderHistoryShell, renderHistoryUnavailable } from './history-shell.js';

export const HISTORY_RENDERERS = Object.freeze({
  'interface-archive-v1': renderArchiveV1,
  'interface-archive-v2': renderArchiveV2,
  'hero-type-playground': renderHeroPlayground,
});

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
const renderer = HISTORY_RENDERERS[routeId];
let destroy = () => {};

if (!root || !renderer) {
  if (root) renderHistoryUnavailable(root);
} else {
  renderHistoryShell({
    root,
    routeId,
    renderContent(main) {
      destroy = renderer(main);
    },
  });
}

window.addEventListener('pagehide', () => destroy(), { once: true });
```

Create temporary modules so the dispatcher imports resolve before Tasks 4–5:

`src/history-pages/archive-v2.js`

```js
export function renderArchiveV2(main) {
  main.innerHTML = '<h1>Interface Archive V2</h1>';
  return () => {};
}
```

`src/history-pages/hero-playground.js`

```js
export function renderHeroPlayground(main) {
  main.innerHTML = '<h1>Hero Type Playground</h1>';
  return () => {};
}
```

- [ ] **Step 6: Add shared and V1 scoped styles**

Create `src/history-pages/history.css`:

```css
body { margin: 0; min-width: 320px; color-scheme: light; background: #f4eedf; }
.history-page, .history-page * { box-sizing: border-box; }
.history-page { --history-ink: #14233f; --history-paper: #f7f0df; --history-yellow: #f1c84b; min-height: 100vh; color: var(--history-ink); background: var(--history-paper); font-family: 'Noto Sans SC Variable', system-ui, sans-serif; }
.history-skip-link { position: fixed; left: 16px; top: 12px; z-index: 20; padding: 12px 16px; color: #fff; background: #14233f; transform: translateY(-160%); }
.history-skip-link:focus { transform: translateY(0); }
.history-header { width: min(1180px, calc(100% - 48px)); min-height: 84px; margin: 0 auto; display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 24px; border-bottom: 1px solid currentColor; }
.history-header__brand, .history-kicker { margin: 0; font-family: 'Fira Code Variable', monospace; font-size: .76rem; letter-spacing: .13em; }
.history-nav { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.history-nav a, .history-header__back { min-height: 44px; display: inline-flex; align-items: center; padding: 0 12px; color: inherit; text-decoration: none; border-radius: 999px; }
.history-nav a[aria-current='page'] { color: #14233f; background: var(--history-yellow); }
.history-header__back { border: 1px solid currentColor; }
.history-page a:focus-visible, .history-page button:focus-visible { outline: 3px solid #e2a900; outline-offset: 3px; }
.history-page main { min-width: 0; }
.history-closing { width: min(1100px, calc(100% - 48px)); margin: 0 auto; padding: 72px 0 96px; font-family: 'Fraunces Variable', serif; font-size: clamp(1.25rem, 2vw, 1.8rem); }
@media (max-width: 760px) { .history-header { width: min(100% - 32px, 1180px); padding: 16px 0; grid-template-columns: 1fr auto; gap: 10px; } .history-header__brand { grid-column: 1 / -1; } .history-nav { justify-content: flex-start; order: 3; grid-column: 1 / -1; } .history-header__back { justify-self: end; } .history-closing { width: min(100% - 32px, 1100px); padding: 48px 0 64px; } }
@media (prefers-reduced-motion: reduce) { .history-page *, .history-page *::before, .history-page *::after { scroll-behavior: auto !important; animation-duration: .01ms !important; transition-duration: 0s !important; } }
```

Create `src/history-pages/interface-archive-v1.css`:

```css
.history-page--archive-v1 { background-color: #f7f0df; background-image: linear-gradient(rgba(20,35,63,.045) 1px, transparent 1px); background-size: 100% 32px; }
.history-page--archive-v1 .archive-v1-hero { width: min(1100px, calc(100% - 48px)); min-height: 600px; margin: 0 auto; padding: 96px 0 72px; display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 64px; align-items: center; }
.history-page--archive-v1 .archive-v1-hero h1 { max-width: 760px; margin: 18px 0 24px; font-family: 'Fraunces Variable', serif; font-size: clamp(4rem, 8vw, 7.6rem); font-weight: 560; line-height: .9; letter-spacing: -.055em; }
.history-page--archive-v1 .archive-v1-hero__lead { max-width: 620px; margin: 0; font-size: 1.1rem; line-height: 1.8; }
.history-page--archive-v1 .archive-v1-note { margin: 0; padding: 28px 22px 24px; font-family: 'Caveat Variable', cursive; font-size: 2.1rem; line-height: 1.05; color: #922f29; border-top: 4px solid #f1c84b; transform: rotate(4deg); }
.history-page--archive-v1 .archive-v1-practices { padding: 80px max(24px, calc((100% - 1100px) / 2)); background: #14233f; color: #fffaf0; }
.history-page--archive-v1 .archive-v1-practices > header { display: grid; grid-template-columns: 1fr 2fr; gap: 32px; align-items: end; }
.history-page--archive-v1 .archive-v1-practices h2, .history-page--archive-v1 .archive-v1-index h2 { margin: 0; font-family: 'Fraunces Variable', serif; font-size: clamp(2.3rem, 5vw, 4.8rem); font-weight: 560; line-height: 1; }
.history-page--archive-v1 .archive-v1-practices__grid { margin-top: 64px; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid rgba(255,255,255,.45); }
.history-page--archive-v1 [data-history-practice] { min-width: 0; padding: 28px 24px 12px 0; border-right: 1px solid rgba(255,255,255,.28); }
.history-page--archive-v1 [data-history-practice] + [data-history-practice] { padding-left: 24px; }
.history-page--archive-v1 [data-history-practice] span { font-family: 'Fira Code Variable', monospace; color: #f1c84b; }
.history-page--archive-v1 [data-history-practice] h3 { margin: 48px 0 14px; font-family: 'Fraunces Variable', serif; font-size: 2rem; }
.history-page--archive-v1 [data-history-practice] p { margin: 0; line-height: 1.7; }
.history-page--archive-v1 .archive-v1-index { width: min(1100px, calc(100% - 48px)); margin: 0 auto; padding: 104px 0 40px; }
.history-page--archive-v1 .archive-v1-index h2 { max-width: 720px; margin-top: 18px; }
.history-page--archive-v1 .archive-v1-index ol { margin: 64px 0 0; padding: 0; list-style: none; border-top: 2px solid #14233f; }
.history-page--archive-v1 .archive-v1-index li { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; padding: 24px 0; border-bottom: 1px solid #14233f; }
.history-page--archive-v1 .archive-v1-index li span { font-family: 'Fraunces Variable', serif; font-size: 1.5rem; }
.history-page--archive-v1 .archive-v1-index li small { font-size: .95rem; }
@media (max-width: 760px) { .history-page--archive-v1 .archive-v1-hero { width: min(100% - 32px, 1100px); min-height: auto; padding: 64px 0; grid-template-columns: 1fr; gap: 28px; } .history-page--archive-v1 .archive-v1-hero h1 { font-size: clamp(3.3rem, 17vw, 5.2rem); } .history-page--archive-v1 .archive-v1-note { transform: none; } .history-page--archive-v1 .archive-v1-practices { padding: 64px 16px; } .history-page--archive-v1 .archive-v1-practices > header, .history-page--archive-v1 .archive-v1-practices__grid { grid-template-columns: 1fr; } .history-page--archive-v1 [data-history-practice], .history-page--archive-v1 [data-history-practice] + [data-history-practice] { padding: 24px 0; border-right: 0; border-bottom: 1px solid rgba(255,255,255,.28); } .history-page--archive-v1 [data-history-practice] h3 { margin-top: 24px; } .history-page--archive-v1 .archive-v1-index { width: min(100% - 32px, 1100px); padding-top: 72px; } .history-page--archive-v1 .archive-v1-index li { grid-template-columns: 1fr; gap: 8px; } }
```

Create empty scoped files so imports resolve until later tasks:

`src/history-pages/interface-archive-v2.css`

```css
.history-page--archive-v2 { min-height: 100vh; }
```

`src/history-pages/hero-playground.css`

```css
.history-page--hero-playground { min-height: 100vh; }
```

- [ ] **Step 7: Run V1 E2E and inherited Unit tests**

```powershell
npx.cmd playwright test tests/e2e/history-pages.spec.js --grep "Archive V1"
npx.cmd vitest run tests/unit/history-pages.test.js
```

Expected: the V1 E2E test passes and the 4 history Unit tests remain green.

- [ ] **Step 8: Review and commit V1**

```powershell
git diff --check
git status --short
git diff -- interface-archive-v1.html src/history-pages tests/e2e/history-pages.spec.js
git add interface-archive-v1.html src/history-pages/main.js src/history-pages/history-shell.js src/history-pages/archive-v1.js src/history-pages/archive-v2.js src/history-pages/hero-playground.js src/history-pages/history.css src/history-pages/interface-archive-v1.css src/history-pages/interface-archive-v2.css src/history-pages/hero-playground.css tests/e2e/history-pages.spec.js
git commit -m "feat: add first interface archive"
```

Expected: the shared shell and V1 implementation are committed; V2 and Hero remain explicit temporary headings only.

---

### Task 4: Implement Interface Archive V2

**Files:**

- Create: `interface-archive-v2.html`
- Modify: `src/history-pages/archive-v2.js`
- Modify: `src/history-pages/interface-archive-v2.css`
- Modify: `tests/e2e/history-pages.spec.js`

**Interfaces:**

- `renderArchiveV2(main)` replaces the temporary heading with the approved static system composition and returns `() => {}`.
- No button, input, timer, storage, or app state is introduced.

- [ ] **Step 1: Append the failing V2 E2E test**

Append to `tests/e2e/history-pages.spec.js`:

```js
test('opens Interface Archive V2 as a distinct static system composition', async ({ page }) => {
  await page.goto('/interface-archive-v2.html');
  await expect(page).toHaveTitle('Interface Archive V2 — Learning Portfolio');
  await expect(page.getByTestId('history-page')).toHaveClass(/history-page--archive-v2/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('A clearer system for unfinished work.');
  await expect(page.locator('[data-history-version="02"]')).toBeVisible();
  await expect(page.locator('[data-system-rail]')).toHaveCount(3);
  await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText('Archive 02');
  await expect(page.locator('button, input, select, textarea')).toHaveCount(0);
});
```

- [ ] **Step 2: Run the test to verify it fails**

```powershell
npx.cmd playwright test tests/e2e/history-pages.spec.js --grep "Archive V2"
```

Expected: FAIL because the V2 HTML entry does not exist.

- [ ] **Step 3: Create the V2 HTML entry**

Create `interface-archive-v2.html` using the same thin structure as V1 with these exact values:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="An original system-led archive of a later learning interface direction." />
    <meta property="og:title" content="Interface Archive V2 — Learning Portfolio" />
    <meta property="og:description" content="A structured interface study organized around observation, building, and reflection." />
    <title>Interface Archive V2 — Learning Portfolio</title>
  </head>
  <body data-route-id="interface-archive-v2">
    <div id="app"></div>
    <script type="module" src="/src/history-pages/main.js"></script>
  </body>
</html>
```

- [ ] **Step 4: Replace the V2 renderer**

Replace `src/history-pages/archive-v2.js`:

```js
const rails = [
  ['OBSERVE', 'Frame the situation', 'Questions, limits, references'],
  ['BUILD', 'Test the smallest form', 'Working version, direct feedback'],
  ['REFLECT', 'Keep the useful signal', 'Evidence, revision, next move'],
];

export function renderArchiveV2(main) {
  main.innerHTML = `
    <section class="archive-v2-hero" aria-labelledby="archive-v2-title">
      <div class="archive-v2-hero__meta"><p data-history-version="02">SYSTEM ARCHIVE / 02</p><span>STATUS: OPEN</span></div>
      <h1 id="archive-v2-title">A clearer system for <em>unfinished work.</em></h1>
      <p class="archive-v2-hero__lead">The second direction traded loose notes for a visible operating rhythm without hiding the human decisions inside it.</p>
    </section>
    <section class="archive-v2-rails" aria-label="Learning system rhythm">
      ${rails.map(([label, title, detail], index) => `<article data-system-rail><span>0${index + 1} / ${label}</span><h2>${title}</h2><p>${detail}</p></article>`).join('')}
    </section>
    <section class="archive-v2-index" aria-labelledby="archive-v2-index-title">
      <header><p>ACTIVE STUDIES</p><h2 id="archive-v2-index-title">Work stays visible while it changes.</h2></header>
      <div class="archive-v2-index__rows">
        <article><span>01</span><h3>Reference map</h3><p>Sources connected to live questions.</p><strong>OBSERVING</strong></article>
        <article><span>02</span><h3>Prototype log</h3><p>Small versions with explicit tests.</p><strong>BUILDING</strong></article>
        <article><span>03</span><h3>Method notes</h3><p>Lessons retained after the result.</p><strong>REFLECTING</strong></article>
      </div>
    </section>
    <footer class="history-closing"><p>Version 02 made the operating system visible, but kept the work personal and revisable.</p></footer>`;
  return () => {};
}
```

- [ ] **Step 5: Replace the V2 scoped CSS**

Replace `src/history-pages/interface-archive-v2.css`:

```css
.history-page--archive-v2 { --history-paper: #0d1830; --history-ink: #f5eedc; --history-yellow: #e9c64b; background: #0d1830; color: #f5eedc; }
.history-page--archive-v2 .history-header { color: #f5eedc; border-color: rgba(245,238,220,.45); }
.history-page--archive-v2 .history-header__back { background: #f5eedc; color: #0d1830; }
.history-page--archive-v2 .archive-v2-hero { width: min(1180px, calc(100% - 48px)); min-height: 620px; margin: 0 auto; padding: 84px 0 72px; display: grid; grid-template-columns: repeat(12, 1fr); gap: 20px; align-content: center; }
.history-page--archive-v2 .archive-v2-hero__meta { grid-column: 1 / -1; display: flex; justify-content: space-between; font-family: 'Fira Code Variable', monospace; font-size: .76rem; letter-spacing: .12em; color: #75d2c8; }
.history-page--archive-v2 .archive-v2-hero h1 { grid-column: 1 / 10; margin: 38px 0 0; font-family: 'Noto Sans SC Variable', sans-serif; font-size: clamp(4rem, 7.5vw, 7.4rem); line-height: .92; letter-spacing: -.06em; }
.history-page--archive-v2 .archive-v2-hero h1 em { display: block; color: #e9c64b; font-family: 'Fraunces Variable', serif; font-weight: 560; }
.history-page--archive-v2 .archive-v2-hero__lead { grid-column: 9 / -1; margin: 48px 0 0; align-self: end; line-height: 1.75; }
.history-page--archive-v2 .archive-v2-rails { width: min(1180px, calc(100% - 48px)); margin: 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid rgba(245,238,220,.45); border-bottom: 1px solid rgba(245,238,220,.45); }
.history-page--archive-v2 [data-system-rail] { min-width: 0; padding: 28px; border-right: 1px solid rgba(245,238,220,.28); }
.history-page--archive-v2 [data-system-rail]:first-child { padding-left: 0; }
.history-page--archive-v2 [data-system-rail]:last-child { border-right: 0; }
.history-page--archive-v2 [data-system-rail] span, .history-page--archive-v2 .archive-v2-index header p { font-family: 'Fira Code Variable', monospace; font-size: .76rem; letter-spacing: .1em; color: #75d2c8; }
.history-page--archive-v2 [data-system-rail] h2 { margin: 70px 0 12px; font-size: 1.4rem; }
.history-page--archive-v2 [data-system-rail] p { margin: 0; color: rgba(245,238,220,.72); }
.history-page--archive-v2 .archive-v2-index { width: min(1180px, calc(100% - 48px)); margin: 0 auto; padding: 112px 0 36px; }
.history-page--archive-v2 .archive-v2-index header { display: grid; grid-template-columns: 1fr 2fr; gap: 40px; align-items: end; }
.history-page--archive-v2 .archive-v2-index h2 { max-width: 780px; margin: 0; font-family: 'Fraunces Variable', serif; font-size: clamp(2.5rem, 5vw, 5rem); font-weight: 560; line-height: 1; }
.history-page--archive-v2 .archive-v2-index__rows { margin-top: 64px; border-top: 1px solid rgba(245,238,220,.45); }
.history-page--archive-v2 .archive-v2-index__rows article { min-height: 92px; display: grid; grid-template-columns: 72px 1fr 2fr auto; gap: 24px; align-items: center; border-bottom: 1px solid rgba(245,238,220,.28); }
.history-page--archive-v2 .archive-v2-index__rows span, .history-page--archive-v2 .archive-v2-index__rows strong { font-family: 'Fira Code Variable', monospace; font-size: .74rem; color: #e9c64b; }
.history-page--archive-v2 .archive-v2-index__rows h3, .history-page--archive-v2 .archive-v2-index__rows p { margin: 0; }
@media (max-width: 760px) { .history-page--archive-v2 .archive-v2-hero { width: min(100% - 32px, 1180px); min-height: auto; padding: 64px 0; grid-template-columns: 1fr; } .history-page--archive-v2 .archive-v2-hero__meta, .history-page--archive-v2 .archive-v2-hero h1, .history-page--archive-v2 .archive-v2-hero__lead { grid-column: 1; } .history-page--archive-v2 .archive-v2-hero__meta { gap: 16px; } .history-page--archive-v2 .archive-v2-hero h1 { font-size: clamp(3.1rem, 15vw, 5rem); } .history-page--archive-v2 .archive-v2-hero__lead { margin-top: 28px; } .history-page--archive-v2 .archive-v2-rails { width: min(100% - 32px, 1180px); grid-template-columns: 1fr; } .history-page--archive-v2 [data-system-rail], .history-page--archive-v2 [data-system-rail]:first-child { padding: 24px 0; border-right: 0; border-bottom: 1px solid rgba(245,238,220,.28); } .history-page--archive-v2 [data-system-rail] h2 { margin-top: 24px; } .history-page--archive-v2 .archive-v2-index { width: min(100% - 32px, 1180px); padding-top: 72px; } .history-page--archive-v2 .archive-v2-index header { grid-template-columns: 1fr; } .history-page--archive-v2 .archive-v2-index__rows article { padding: 20px 0; grid-template-columns: 42px 1fr; } .history-page--archive-v2 .archive-v2-index__rows p, .history-page--archive-v2 .archive-v2-index__rows strong { grid-column: 2; } }
```

- [ ] **Step 6: Run, review, and commit V2**

```powershell
npx.cmd playwright test tests/e2e/history-pages.spec.js --grep "Archive V2"
git diff --check
git diff -- interface-archive-v2.html src/history-pages/archive-v2.js src/history-pages/interface-archive-v2.css tests/e2e/history-pages.spec.js
git add interface-archive-v2.html src/history-pages/archive-v2.js src/history-pages/interface-archive-v2.css tests/e2e/history-pages.spec.js
git commit -m "feat: add second interface archive"
```

Expected: V2 E2E passes and the commit contains only V2 plus its test.

---

### Task 5: Implement the accessible Hero Type Playground

**Files:**

- Create: `hero-type-playground.html`
- Modify: `src/history-pages/hero-playground.js`
- Modify: `src/history-pages/hero-playground.css`
- Modify: `tests/unit/history-pages.test.js`
- Modify: `tests/e2e/history-pages.spec.js`

**Interfaces:**

- `nextHeroVariantId(currentId, key)` is a pure keyboard transition helper.
- `renderHeroPlayground(main)` creates controls and stage, applies `data-hero-variant`, and returns a cleanup function.
- Only click and the approved Arrow/Home/End keys change state.

- [ ] **Step 1: Add failing Unit tests for keyboard transitions**

Update the import in `tests/unit/history-pages.test.js`:

```js
import { nextHeroVariantId } from '../../src/history-pages/hero-playground.js';
```

Append:

```js
describe('Hero variant keyboard transitions', () => {
  it('cycles forward and backward across the boundary', () => {
    expect(nextHeroVariantId('quiet', 'ArrowRight')).toBe('editorial');
    expect(nextHeroVariantId('editorial', 'ArrowLeft')).toBe('quiet');
    expect(nextHeroVariantId('index', 'ArrowDown')).toBe('signal');
    expect(nextHeroVariantId('signal', 'ArrowUp')).toBe('index');
  });

  it('supports Home and End and ignores unrelated keys', () => {
    expect(nextHeroVariantId('signal', 'Home')).toBe('editorial');
    expect(nextHeroVariantId('index', 'End')).toBe('quiet');
    expect(nextHeroVariantId('index', 'Enter')).toBe('index');
    expect(nextHeroVariantId('missing', 'ArrowRight')).toBe('index');
  });
});
```

- [ ] **Step 2: Add failing Hero E2E tests**

Append to `tests/e2e/history-pages.spec.js`:

```js
test('switches all four Hero variants without persistence', async ({ page }) => {
  await page.goto('/hero-type-playground.html');
  const stage = page.locator('[data-hero-stage]');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('One idea, four typographic voices.');
  await expect(page.getByRole('button', { name: 'Editorial' })).toHaveAttribute('aria-pressed', 'true');
  await expect(stage).toHaveAttribute('data-hero-variant', 'editorial');
  for (const [label, id] of [['Index', 'index'], ['Signal', 'signal'], ['Quiet', 'quiet'], ['Editorial', 'editorial']]) {
    await page.getByRole('button', { name: label }).click();
    await expect(stage).toHaveAttribute('data-hero-variant', id);
    await expect(page.getByRole('button', { name: label })).toHaveAttribute('aria-pressed', 'true');
  }
  await page.getByRole('button', { name: 'Signal' }).click();
  await page.reload();
  await expect(stage).toHaveAttribute('data-hero-variant', 'editorial');
});

test('supports looping Hero keyboard navigation and focus', async ({ page }) => {
  await page.goto('/hero-type-playground.html');
  const editorial = page.getByRole('button', { name: 'Editorial' });
  await editorial.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('button', { name: 'Quiet' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(editorial).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.getByRole('button', { name: 'Quiet' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(editorial).toBeFocused();
});
```

- [ ] **Step 3: Run the targeted tests to verify they fail**

```powershell
npx.cmd vitest run tests/unit/history-pages.test.js
npx.cmd playwright test tests/e2e/history-pages.spec.js --grep "Hero"
```

Expected: Unit fails because `nextHeroVariantId` is missing; E2E fails because the Hero entry is missing.

- [ ] **Step 4: Create the Hero HTML entry**

Create `hero-type-playground.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="An accessible playground for four original Hero typography directions." />
    <meta property="og:title" content="Hero Type Playground — Learning Portfolio" />
    <meta property="og:description" content="Compare editorial, indexed, signal, and quiet Hero compositions." />
    <title>Hero Type Playground — Learning Portfolio</title>
  </head>
  <body data-route-id="hero-type-playground">
    <div id="app"></div>
    <script type="module" src="/src/history-pages/main.js"></script>
  </body>
</html>
```

- [ ] **Step 5: Replace the Hero module**

Replace `src/history-pages/hero-playground.js`:

```js
import { HERO_VARIANTS, resolveHeroVariant } from './history-data.js';

const keysForward = new Set(['ArrowRight', 'ArrowDown']);
const keysBackward = new Set(['ArrowLeft', 'ArrowUp']);

export function nextHeroVariantId(currentId, key) {
  const current = resolveHeroVariant(currentId);
  const index = HERO_VARIANTS.findIndex(({ id }) => id === current.id);
  if (key === 'Home') return HERO_VARIANTS[0].id;
  if (key === 'End') return HERO_VARIANTS.at(-1).id;
  if (keysForward.has(key)) return HERO_VARIANTS[(index + 1) % HERO_VARIANTS.length].id;
  if (keysBackward.has(key)) return HERO_VARIANTS[(index - 1 + HERO_VARIANTS.length) % HERO_VARIANTS.length].id;
  return current.id;
}

function createVariantButton(variant) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = variant.label;
  button.dataset.heroVariantControl = variant.id;
  button.setAttribute('aria-pressed', 'false');
  return button;
}

export function renderHeroPlayground(main) {
  main.innerHTML = `
    <section class="hero-lab-intro" aria-labelledby="hero-lab-title">
      <p class="history-kicker">HERO TYPE PLAYGROUND</p>
      <h1 id="hero-lab-title">One idea, four typographic voices.</h1>
      <p>Switch the composition, hierarchy, and tone while the page around it stays stable.</p>
    </section>
    <section class="hero-lab" aria-label="Hero typography experiment">
      <div class="hero-lab-controls" role="group" aria-label="Hero variants"></div>
      <div class="hero-lab-stage" data-hero-stage>
        <p data-hero-eyebrow></p><h2 data-hero-title></h2><p data-hero-note></p><span class="hero-lab-mark" aria-hidden="true">↗</span>
      </div>
      <div class="hero-lab-anatomy"><span>ANATOMY</span><p data-hero-anatomy></p></div>
      <p class="hero-lab-hint">Use arrow keys, Home, or End while a variant control is focused.</p>
    </section>`;

  const controls = main.querySelector('.hero-lab-controls');
  const stage = main.querySelector('[data-hero-stage]');
  const eyebrow = main.querySelector('[data-hero-eyebrow]');
  const title = main.querySelector('[data-hero-title]');
  const note = main.querySelector('[data-hero-note]');
  const anatomy = main.querySelector('[data-hero-anatomy]');
  const buttons = HERO_VARIANTS.map(createVariantButton);
  controls.append(...buttons);

  let activeId = 'editorial';
  const apply = (variantId, focus = false) => {
    const variant = resolveHeroVariant(variantId);
    activeId = variant.id;
    stage.dataset.heroVariant = variant.id;
    eyebrow.textContent = variant.eyebrow;
    title.textContent = variant.title;
    note.textContent = variant.note;
    anatomy.textContent = variant.anatomy;
    buttons.forEach((button) => {
      const active = button.dataset.heroVariantControl === variant.id;
      button.setAttribute('aria-pressed', String(active));
      button.tabIndex = active ? 0 : -1;
      if (active && focus) button.focus();
    });
  };

  const onClick = (event) => {
    const button = event.target.closest('[data-hero-variant-control]');
    if (button) apply(button.dataset.heroVariantControl);
  };
  const onKeydown = (event) => {
    const button = event.target.closest('[data-hero-variant-control]');
    if (!button) return;
    const nextId = nextHeroVariantId(activeId, event.key);
    if (nextId === activeId && !['Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    apply(nextId, true);
  };

  controls.addEventListener('click', onClick);
  controls.addEventListener('keydown', onKeydown);
  apply(activeId);

  return () => {
    controls.removeEventListener('click', onClick);
    controls.removeEventListener('keydown', onKeydown);
  };
}
```

- [ ] **Step 6: Replace the Hero scoped CSS**

Replace `src/history-pages/hero-playground.css`:

```css
.history-page--hero-playground { background: #efe7d5; color: #14233f; }
.history-page--hero-playground .hero-lab-intro { width: min(1100px, calc(100% - 48px)); margin: 0 auto; padding: 72px 0 44px; }
.history-page--hero-playground .hero-lab-intro h1 { max-width: 900px; margin: 16px 0 20px; font-family: 'Fraunces Variable', serif; font-size: clamp(3rem, 6vw, 6rem); font-weight: 560; line-height: .96; letter-spacing: -.045em; }
.history-page--hero-playground .hero-lab-intro > p:last-child { max-width: 680px; line-height: 1.7; }
.history-page--hero-playground .hero-lab { width: min(1100px, calc(100% - 48px)); margin: 0 auto; padding-bottom: 96px; }
.history-page--hero-playground .hero-lab-controls { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
.history-page--hero-playground [data-hero-variant-control] { min-height: 44px; padding: 0 18px; border: 1px solid #14233f; border-radius: 999px; color: #14233f; background: transparent; font: 600 .82rem 'Fira Code Variable', monospace; cursor: pointer; }
.history-page--hero-playground [data-hero-variant-control][aria-pressed='true'] { background: #14233f; color: #fffaf0; }
.history-page--hero-playground .hero-lab-stage { position: relative; min-height: 520px; padding: clamp(28px, 5vw, 72px); overflow: hidden; border: 1px solid #14233f; background: #f8f1e2; transition: background-color 220ms ease, color 220ms ease; }
.history-page--hero-playground [data-hero-eyebrow] { margin: 0; font-family: 'Fira Code Variable', monospace; font-size: .78rem; letter-spacing: .13em; }
.history-page--hero-playground [data-hero-title] { max-width: 850px; margin: 56px 0 24px; font-family: 'Fraunces Variable', serif; font-size: clamp(4rem, 8vw, 8rem); font-weight: 560; line-height: .88; letter-spacing: -.06em; }
.history-page--hero-playground [data-hero-note] { max-width: 480px; margin: 0 0 0 auto; font-family: 'Caveat Variable', cursive; font-size: 2rem; line-height: 1.05; }
.history-page--hero-playground .hero-lab-mark { position: absolute; right: 28px; top: 24px; font-size: 2rem; }
.history-page--hero-playground [data-hero-variant='index'] { background: #fffaf0; }
.history-page--hero-playground [data-hero-variant='index'] [data-hero-title] { max-width: none; font-family: 'Noto Sans SC Variable', sans-serif; font-size: clamp(3.6rem, 7vw, 7rem); text-transform: uppercase; }
.history-page--hero-playground [data-hero-variant='index'] [data-hero-note] { margin-left: 0; font: 500 1rem/1.7 'Fira Code Variable', monospace; }
.history-page--hero-playground [data-hero-variant='signal'] { background: #14233f; color: #fffaf0; }
.history-page--hero-playground [data-hero-variant='signal'] [data-hero-eyebrow] { color: #75d2c8; }
.history-page--hero-playground [data-hero-variant='signal'] [data-hero-title] { font-family: 'Noto Sans SC Variable', sans-serif; font-weight: 760; color: #f1c84b; }
.history-page--hero-playground [data-hero-variant='signal'] [data-hero-note] { font-family: 'Fira Code Variable', monospace; font-size: 1rem; }
.history-page--hero-playground [data-hero-variant='quiet'] { display: grid; align-content: center; background: #fbf8f0; }
.history-page--hero-playground [data-hero-variant='quiet'] [data-hero-title] { max-width: 680px; margin: 32px auto; text-align: center; font-size: clamp(3rem, 6vw, 6rem); }
.history-page--hero-playground [data-hero-variant='quiet'] [data-hero-eyebrow], .history-page--hero-playground [data-hero-variant='quiet'] [data-hero-note] { margin-left: auto; margin-right: auto; text-align: center; }
.history-page--hero-playground .hero-lab-anatomy { display: grid; grid-template-columns: 160px 1fr; gap: 24px; padding: 22px 0; border-bottom: 1px solid #14233f; }
.history-page--hero-playground .hero-lab-anatomy span, .history-page--hero-playground .hero-lab-hint { font-family: 'Fira Code Variable', monospace; font-size: .75rem; letter-spacing: .08em; }
.history-page--hero-playground .hero-lab-anatomy p, .history-page--hero-playground .hero-lab-hint { margin: 0; }
.history-page--hero-playground .hero-lab-hint { padding-top: 14px; }
@media (max-width: 760px) { .history-page--hero-playground .hero-lab-intro, .history-page--hero-playground .hero-lab { width: min(100% - 32px, 1100px); } .history-page--hero-playground .hero-lab-intro { padding-top: 56px; } .history-page--hero-playground .hero-lab-stage { min-height: 470px; padding: 28px 20px; } .history-page--hero-playground [data-hero-title] { margin-top: 48px; font-size: clamp(3.1rem, 17vw, 5rem); } .history-page--hero-playground [data-hero-note] { margin-top: 42px; } .history-page--hero-playground .hero-lab-anatomy { grid-template-columns: 1fr; gap: 8px; } }
```

- [ ] **Step 7: Run Hero tests and commit**

```powershell
npx.cmd vitest run tests/unit/history-pages.test.js
npx.cmd playwright test tests/e2e/history-pages.spec.js --grep "Hero"
git diff --check
git diff -- hero-type-playground.html src/history-pages/hero-playground.js src/history-pages/hero-playground.css tests/unit/history-pages.test.js tests/e2e/history-pages.spec.js
git add hero-type-playground.html src/history-pages/hero-playground.js src/history-pages/hero-playground.css tests/unit/history-pages.test.js tests/e2e/history-pages.spec.js
git commit -m "feat: add hero type playground"
```

Expected: 6 history Unit tests pass, both Hero E2E tests pass, and the commit is limited to Hero behavior and tests.

---

### Task 6: Activate routes, Works links, inventory, and build inputs

**Files:**

- Modify: `src/portfolio/route-registry.js`
- Modify: `src/works/works-data.js` only if S4-B5B changed the approved history item identities; otherwise leave it unchanged.
- Modify: `vite.config.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/unit/works-data.test.js`
- Modify: `tests/e2e/entries.spec.js`
- Modify: `docs/learning/internal-route-inventory.md` through the generator.

**Interfaces:**

- Registry retains 17 route identities and sets only the three history routes to `implemented + matched`.
- Existing `resolveWorksItem` turns the three Visual Experiments items into links.
- Vite input keys are `interfaceArchiveV1`, `interfaceArchiveV2`, and `heroTypePlayground`.

- [ ] **Step 1: Write failing registry and Works assertions**

Add to the current portfolio registry test without replacing predecessor expectations:

```js
it('marks every history route implemented and visually matched', () => {
  const historyRoutes = PORTFOLIO_ROUTES.filter(({ pageType }) => pageType === 'history');
  expect(historyRoutes.map(({ id }) => id)).toEqual([
    'interface-archive-v1',
    'interface-archive-v2',
    'hero-type-playground',
  ]);
  historyRoutes.forEach((route) => expect(route).toMatchObject({
    dataModule: null,
    implementationStatus: 'implemented',
    visualStatus: 'matched',
  }));
});
```

Add to the current Works data test using its existing imports and render helpers:

```js
it('activates all three approved history experiments', () => {
  const visual = WORKS_DIMENSIONS.find(({ id }) => id === 'visual-experiments');
  const resolved = visual.items
    .filter(({ routeId }) => ['interface-archive-v1', 'interface-archive-v2', 'hero-type-playground'].includes(routeId))
    .map((item) => resolveWorksItem(item, PORTFOLIO_ROUTES));
  expect(resolved).toEqual(expect.arrayContaining([
    expect.objectContaining({ routeId: 'interface-archive-v1', href: '/interface-archive-v1.html', interactive: true }),
    expect.objectContaining({ routeId: 'interface-archive-v2', href: '/interface-archive-v2.html', interactive: true }),
    expect.objectContaining({ routeId: 'hero-type-playground', href: '/hero-type-playground.html', interactive: true }),
  ]));
});
```

If S4-B5B renamed the Visual Experiments item list, preserve its approved Learning Design System entry and change only the three history item assertions needed to match the existing route IDs.

- [ ] **Step 2: Add failing entry smoke tests**

Append to `tests/e2e/entries.spec.js`:

```js
for (const entry of [
  { path: '/interface-archive-v1.html', title: 'Interface Archive V1 — Learning Portfolio' },
  { path: '/interface-archive-v2.html', title: 'Interface Archive V2 — Learning Portfolio' },
  { path: '/hero-type-playground.html', title: 'Hero Type Playground — Learning Portfolio' },
]) {
  test(`serves ${entry.path} as a standalone history entry`, async ({ page }) => {
    await page.goto(entry.path);
    await expect(page).toHaveTitle(entry.title);
    await expect(page.getByTestId('history-page')).toBeVisible();
  });
}
```

- [ ] **Step 3: Run targeted tests to verify the registry assertions fail**

```powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
```

Expected: FAIL because history routes are still pending and Works resolves them as placeholders.

- [ ] **Step 4: Update only the three history registry rows**

In `src/portfolio/route-registry.js`, preserve each existing route field and add these status values:

```js
implementationStatus: 'implemented', visualStatus: 'matched'
```

Do not assign a `dataModule`. Keep Hero interactions exactly:

```js
primaryInteractions: ['variant switch']
```

- [ ] **Step 5: Add the three Vite inputs**

Add inside the existing `rollupOptions.input` object in `vite.config.js`:

```js
interfaceArchiveV1: fileURLToPath(new URL('./interface-archive-v1.html', import.meta.url)),
interfaceArchiveV2: fileURLToPath(new URL('./interface-archive-v2.html', import.meta.url)),
heroTypePlayground: fileURLToPath(new URL('./hero-type-playground.html', import.meta.url)),
```

- [ ] **Step 6: Regenerate inventory and run the integration tests**

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/unit/history-pages.test.js
npx.cmd playwright test tests/e2e/entries.spec.js tests/e2e/history-pages.spec.js --workers=1
npm.cmd run build
$htmlCount = (Get-ChildItem -Recurse dist -Filter *.html).Count
if ($htmlCount -ne 19) { throw "Expected 19 built HTML entries, found $htmlCount" }
```

Expected: inventory check passes; targeted Unit and E2E pass; build succeeds; `dist` contains exactly 19 HTML files.

- [ ] **Step 7: Review and commit integration changes**

```powershell
git diff --check
git diff -- src/portfolio/route-registry.js src/works/works-data.js vite.config.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/entries.spec.js docs/learning/internal-route-inventory.md
git add src/portfolio/route-registry.js vite.config.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/entries.spec.js docs/learning/internal-route-inventory.md
git diff --quiet -- src/works/works-data.js
if ($LASTEXITCODE -ne 0) { git add src/works/works-data.js }
git commit -m "feat: activate portfolio history routes"
```

Expected: the commit contains the three route status changes, three build inputs, generated inventory, tests, and only a necessary Works data adjustment if upstream S4-B5B changed the history item list.

---

### Task 7: Complete responsive, navigation, error, and reduced-motion E2E coverage

**Files:**

- Modify: `tests/e2e/history-pages.spec.js`
- Modify only if tests expose an in-scope defect: `src/history-pages/**`

**Interfaces:**

- All three pages share the same navigation and error-free runtime contract.
- Hero controls meet target size, focus, reduced-motion, and non-persistence contracts.
- Infinite Canvas receives regression coverage only.

- [ ] **Step 1: Append the full cross-page E2E matrix**

Append to `tests/e2e/history-pages.spec.js`:

```js
const historyEntries = [
  ['/interface-archive-v1.html', 'Archive 01'],
  ['/interface-archive-v2.html', 'Archive 02'],
  ['/hero-type-playground.html', 'Hero Lab'],
];

for (const [path, currentLabel] of historyEntries) {
  test(`${path} keeps navigation and runtime errors clean`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    await page.goto(path);
    await expect(page.locator('[data-history-nav] a')).toHaveCount(3);
    await expect(page.locator('[data-history-nav] a[aria-current="page"]')).toHaveText(currentLabel);
    await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
    expect(errors).toEqual([]);
  });
}

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  for (const [path] of historyEntries) {
    test(`${path} is operable at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const heights = await page.locator('a, button').evaluateAll((elements) => elements
        .filter((element) => element.offsetParent !== null)
        .map((element) => element.getBoundingClientRect().height));
      expect(Math.min(...heights)).toBeGreaterThanOrEqual(44);
    });
  }
}

test('returns from a history page to the Works mount', async ({ page }) => {
  await page.goto('/interface-archive-v1.html');
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
});

test('keeps Hero switching complete with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/hero-type-playground.html');
  await page.getByRole('button', { name: 'Signal' }).click();
  await expect(page.locator('[data-hero-stage]')).toHaveAttribute('data-hero-variant', 'signal');
  const duration = await page.locator('[data-hero-stage]').evaluate((element) => getComputedStyle(element).transitionDuration);
  expect(duration).toBe('0s');
});

test('keeps Infinite Canvas available after the special page group', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
});

test('renders the owned unavailable state for an unknown history route', async ({ page }) => {
  await page.route('**/missing-history.html', (route) => route.fulfill({
    status: 200,
    contentType: 'text/html',
    body: '<!doctype html><html><body data-route-id="missing-history"><div id="app"></div><script type="module" src="/src/history-pages/main.js"></script></body></html>',
  }));
  await page.goto('/missing-history.html');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('This history page is unavailable.');
  await expect(page.getByRole('link', { name: 'Back to Works' })).toHaveAttribute('href', '/#works');
});
```

- [ ] **Step 2: Add a Unit assertion for the explicit renderer map**

Because importing `main.js` would execute DOM code in the Node test environment, extract the map keys into `src/history-pages/history-data.js`:

```js
export const HISTORY_ROUTE_IDS = Object.freeze(HISTORY_PAGE_LINKS.map(({ routeId }) => routeId));
```

Use the export in `main.js` only for a development invariant:

```js
import { HISTORY_ROUTE_IDS } from './history-data.js';

if (import.meta.env.DEV && Object.keys(HISTORY_RENDERERS).some((id) => !HISTORY_ROUTE_IDS.includes(id))) {
  throw new Error('History renderer map contains an unapproved route');
}
```

Add to `tests/unit/history-pages.test.js`:

```js
it('keeps the approved renderer route IDs explicit', () => {
  expect(HISTORY_ROUTE_IDS).toEqual([
    'interface-archive-v1',
    'interface-archive-v2',
    'hero-type-playground',
  ]);
  expect(Object.isFrozen(HISTORY_ROUTE_IDS)).toBe(true);
});
```

Replace the data import in `tests/unit/history-pages.test.js` with:

```js
import {
  HERO_VARIANTS,
  HISTORY_PAGE_LINKS,
  HISTORY_ROUTE_IDS,
  getHistoryPageLink,
  resolveHeroVariant,
} from '../../src/history-pages/history-data.js';
```

- [ ] **Step 3: Run the full history suite**

```powershell
npx.cmd vitest run tests/unit/history-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/history-pages.spec.js tests/e2e/entries.spec.js --workers=1
```

Expected: 7 history Unit tests pass; every history and entry E2E test passes, including the owned unknown-route fallback. If a CSS or JS fix is needed, change only `src/history-pages/**`, rerun both commands, and review the focused diff.

- [ ] **Step 4: Commit responsive and regression coverage**

```powershell
git diff --check
git status --short
git diff -- tests/e2e/history-pages.spec.js tests/unit/history-pages.test.js src/history-pages/history-data.js src/history-pages/main.js src/history-pages
git add tests/e2e/history-pages.spec.js tests/unit/history-pages.test.js src/history-pages/history-data.js src/history-pages/main.js
git add src/history-pages
git commit -m "test: cover history page experience"
```

Expected: the commit contains cross-page tests, explicit route IDs, and only in-scope fixes required by those tests.

---

### Task 8: Capture and approve nine visual baselines

**Files:**

- Create: `tests/visual/history-pages.visual.spec.js`
- Create: `tests/visual/history-pages.visual.spec.js-snapshots/*.png` through Playwright.
- Modify only if visual review finds an in-scope defect: `src/history-pages/*.css` or its matching renderer.

**Interfaces:**

- The helper waits for four bundled fonts and takes deterministic screenshots with animations disabled.
- Desktop Hero screenshots deliberately cover all four interaction states.

- [ ] **Step 1: Write the failing visual suite**

Create `tests/visual/history-pages.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'History baselines are approved on Windows Chromium.');

async function openHistory(page, path, viewport) {
  await page.setViewportSize(viewport);
  await page.goto(path);
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Caveat', '500 16px "Caveat Variable"', 'note'],
      ['Fira Code', '500 16px "Fira Code Variable"', 'HISTORY'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Archive'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
}

for (const pageCase of [
  { name: 'interface-archive-v1-1440x900.png', path: '/interface-archive-v1.html', viewport: { width: 1440, height: 900 } },
  { name: 'interface-archive-v1-390x844.png', path: '/interface-archive-v1.html', viewport: { width: 390, height: 844 } },
  { name: 'interface-archive-v2-1440x900.png', path: '/interface-archive-v2.html', viewport: { width: 1440, height: 900 } },
  { name: 'interface-archive-v2-390x844.png', path: '/interface-archive-v2.html', viewport: { width: 390, height: 844 } },
  { name: 'hero-playground-editorial-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Editorial' },
  { name: 'hero-playground-index-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Index' },
  { name: 'hero-playground-signal-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Signal' },
  { name: 'hero-playground-quiet-1440x900.png', path: '/hero-type-playground.html', viewport: { width: 1440, height: 900 }, variant: 'Quiet' },
  { name: 'hero-playground-editorial-390x844.png', path: '/hero-type-playground.html', viewport: { width: 390, height: 844 }, variant: 'Editorial' },
]) {
  test(pageCase.name, async ({ page }) => {
    await openHistory(page, pageCase.path, pageCase.viewport);
    if (pageCase.variant) await page.getByRole('button', { name: pageCase.variant }).click();
    await expect(page).toHaveScreenshot(pageCase.name, { animations: 'disabled', maxDiffPixels: 100 });
  });
}
```

- [ ] **Step 2: Verify the visual suite fails before baselines exist**

```powershell
npx.cmd playwright test tests/visual/history-pages.visual.spec.js --workers=1
```

Expected: 9 tests fail because approved snapshot files do not exist.

- [ ] **Step 3: Generate candidate baselines**

```powershell
npx.cmd playwright test tests/visual/history-pages.visual.spec.js --update-snapshots --workers=1
```

Expected: 9 snapshots are written and the command exits 0.

- [ ] **Step 4: Perform visual review**

Open every generated PNG and check:

- V1 is paper-led, asymmetric, readable, and free of accidental controls.
- V2 is visibly distinct, grid-led, dark, and free of clipped rows.
- Every Hero variant has a materially different composition without shifting shared controls.
- Mobile V1, V2, and Hero have no clipped text, overlapping header, or horizontal overflow.
- The current group navigation and Hero button state are legible.
- No reference screenshot, personal asset, broken glyph, fallback font, focus artifact, browser scrollbar, or debug content appears.

If any check fails, fix only the matching `src/history-pages/**` file, rerun the relevant E2E test, regenerate only the affected snapshot, and repeat visual review.

- [ ] **Step 5: Rerun visual tests without update mode**

```powershell
npx.cmd playwright test tests/visual/history-pages.visual.spec.js --workers=1
```

Expected: 9 visual tests pass.

- [ ] **Step 6: Commit the approved baselines**

```powershell
git diff --check
git status --short
git add tests/visual/history-pages.visual.spec.js tests/visual/history-pages.visual.spec.js-snapshots
git add src/history-pages
git commit -m "test: approve portfolio history visuals"
```

Expected: the visual spec, nine reviewed snapshots, and only review-driven history fixes are committed.

---

### Task 8A: Refresh the two Works baselines affected by route activation

**Files:**

- Modify: `tests/visual/home.visual.spec.js-snapshots/works-390x844-chromium-win32.png`
- Modify: `tests/visual/home.visual.spec.js-snapshots/works-item-focus-1440x900-chromium-win32.png`
- Must not modify: `tests/visual/home.visual.spec.js`, `src/works/**`, visual thresholds, or any other snapshot.

**Interfaces:**

- Consumes: Task 6's three `implemented + matched` history routes and the existing Works resolver.
- Produces: two reviewed Works snapshots whose only material change is the three history rows becoming active links with `Open` status.

- [ ] **Step 1: Verify the approved resume topology and import only the refreshed documents**

Run from `E:\Projects\design-website\.worktrees\portfolio-history` after the Monitor records the refreshed approval and launch:

```powershell
$integration = 'feature/works-portfolio'
$monitorPath = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
$specPath = 'docs/superpowers/specs/2026-07-14-portfolio-history-design.md'
$planPath = 'docs/superpowers/plans/2026-07-14-portfolio-history.md'
git status --short --branch
if ((git rev-parse HEAD) -ne 'eed6af6a256f5a735d864d11d13ba0ae220e257d') { throw 'Unexpected S4-B5C resume head' }
if (git status --porcelain) { throw 'S4-B5C child must be clean before resume' }
$monitor = git show "$integration`:$monitorPath"
if (-not ($monitor | Select-String '^monitorState: executing-child$')) { throw 'Monitor has not relaunched S4-B5C' }
if (-not ($monitor | Select-String '^currentCursor: S4-B5C$')) { throw 'Monitor cursor is not S4-B5C' }
if (-not ($monitor | Select-String '^currentManagedUnit: S4-B5C$')) { throw 'Monitor does not own S4-B5C' }
$b5cStart = ($monitor | Select-String '^### S4-B5C ').LineNumber
$b5cEnd = ($monitor | Select-String '^### S4-B6 ').LineNumber
$b5c = $monitor[($b5cStart - 1)..($b5cEnd - 2)]
$specCommit = (($b5c | Select-String '^specCommit: [0-9a-f]{40}$').Line -split ':', 2)[1].Trim()
$planCommit = (($b5c | Select-String '^planCommit: [0-9a-f]{40}$').Line -split ':', 2)[1].Trim()
if ($specCommit -ne 'dd989e7a59b6293a12c2ae2aae5e1629c9e61f86') { throw "Unexpected refreshed Spec commit $specCommit" }
if ((git diff-tree --no-commit-id --name-only -r $specCommit) -ne $specPath) { throw 'Refreshed Spec commit changed an unexpected path' }
if ((git diff-tree --no-commit-id --name-only -r $planCommit) -ne $planPath) { throw 'Refreshed Plan commit changed an unexpected path' }
git cherry-pick $specCommit $planCommit
```

Expected: the clean child remains based on completed Task 8, the integration Monitor is the sole executing owner, and cherry-pick adds only the approved refreshed Spec and Plan as two documentation commits. A conflict stops execution and must be reported.

- [ ] **Step 2: Reproduce the two stale Works snapshots without updating**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works portfolio at 390x844|Works implemented item focus state at 1440x900" --workers=1
```

Expected: exactly two tests fail. Each reports 4,231 changed pixels; the received images show only `Interface Archive V1`, `Interface Archive V2`, and `Hero Type Playground` changing from gray placeholder styling and `筹备中` to active styling and `Open`. Any different count or changed region stops execution.

- [ ] **Step 3: Generate only the two authorized candidate baselines**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works portfolio at 390x844|Works implemented item focus state at 1440x900" --update-snapshots --workers=1
$expected = @(
  'tests/visual/home.visual.spec.js-snapshots/works-390x844-chromium-win32.png',
  'tests/visual/home.visual.spec.js-snapshots/works-item-focus-1440x900-chromium-win32.png'
)
$changed = @(git status --short | ForEach-Object { $_.Substring(3) })
if (Compare-Object $expected $changed) { throw "Unexpected baseline changes: $($changed -join ', ')" }
```

Expected: both update-mode tests pass and exactly the two named PNGs are modified.

- [ ] **Step 4: Review both Works baselines**

Open both PNGs and confirm:

- The overall Works composition, dimensions, typography, cards, focus state, and all non-history items are unchanged.
- Only the three history rows use the existing active-link icon, text color, and `Open` status treatment.
- The mobile full-page screenshot has no clipping, overlap, horizontal overflow, fallback font, or debug artifact.
- The desktop focus remains on `Infinite Canvas Lab`; the activated history rows do not receive accidental focus styling.

If any condition fails, do not update product code or broaden the snapshot list; stop and report the mismatch.

- [ ] **Step 5: Verify focused and complete Visual gates**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works portfolio at 390x844|Works implemented item focus state at 1440x900" --workers=1
npm.cmd run test:visual
```

Expected: focused Works Visual passes 2/2 and the complete Windows Chromium Visual suite passes 111/111 without changing any additional files.

- [ ] **Step 6: Review and commit only the refreshed Works baselines**

```powershell
git diff --check
git status --short
git diff --numstat -- tests/visual/home.visual.spec.js-snapshots
git diff --quiet -- tests/visual/home.visual.spec.js
if ($LASTEXITCODE -ne 0) { throw 'Home visual test logic changed' }
git add tests/visual/home.visual.spec.js-snapshots/works-390x844-chromium-win32.png tests/visual/home.visual.spec.js-snapshots/works-item-focus-1440x900-chromium-win32.png
git diff --cached --name-only
git commit -m "test: refresh activated history works visuals"
```

Expected: the commit contains exactly two binary snapshot replacements and no test, product, threshold, or coverage changes.

---

### Task 9: Run full verification, synchronize rules, and create handoff evidence

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md` through `scripts/sync-agent-rules.ps1`
- Create: `docs/superpowers/plans/2026-07-14-portfolio-history-verification.md`

**Interfaces:**

- Produces the Verification commit consumed by the Stage 4 Monitor.
- Does not edit the Monitor, merge the child branch, create S4-B6 product code, or delete the worktree.

- [ ] **Step 1: Update the authoritative project scope**

In `CLAUDE.md`, preserve all predecessor completion lines and replace the current “next unimplemented Stage 4 scope” line with these exact statements, adjusted only if S4-B5B already uses an equivalent completion sentence:

```markdown
- Stage 4 fifth batch C is complete: both interface archive routes and the accessible four-variant Hero Type Playground are implemented and visually matched.
- The next unimplemented Stage 4 scope is finalization; do not begin it without the approved S4-B6 specification and executable plan.
```

Do not edit `AGENTS.md` manually.

- [ ] **Step 2: Regenerate the rule mirror and verify hashes**

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ after sync' }
git diff --check
```

Expected: the two hashes are identical and only the authoritative rule change plus generated mirror appear.

- [ ] **Step 3: Run the full product gate and record literal counts**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
$htmlCount = (Get-ChildItem -Recurse dist -Filter *.html).Count
if ($htmlCount -ne 19) { throw "Expected 19 built HTML entries, found $htmlCount" }
```

Expected: inventory passes; all Unit, non-performance E2E, one Canvas performance test, and all 111 visual tests pass; build succeeds with 19 HTML entries. Record the literal file/test counts and duration from each command.

- [ ] **Step 4: Run scope and content audits**

```powershell
$monitor = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
$lines = Get-Content $monitor
$start = (Select-String -Path $monitor -Pattern '^### S4-B5C ').LineNumber
$end = (Select-String -Path $monitor -Pattern '^### S4-B6 ').LineNumber
$block = $lines[($start - 1)..($end - 2)]
$baseLine = $block | Select-String '^baseCommit: [0-9a-f]{7,40}$' | Select-Object -First 1
if (-not $baseLine) { throw 'S4-B5C baseCommit is missing from the Monitor' }
$base = $baseLine.Line.Split(':',2)[1].Trim()
git diff --name-only "$base...HEAD"
git diff --name-only "$base...HEAD" | Select-String '^(src/(home|canvas|content|dashboards|knowledge-network|design-showcase)/|src/styles/canvas\.css$|src/portfolio/reference-loader\.js$|docs/superpowers/plans/2026-07-14-stage-four-execution-monitor\.md$)'
rg -n "localStorage|sessionStorage|indexedDB|document\.cookie|contenteditable|download=|URLSearchParams|setInterval|requestAnimationFrame" src/history-pages
rg -n 'addEventListener.*scroll|scrollY|rotateY|typewriter|terminal|href=.*#[A-E]' src/history-pages hero-type-playground.html
rg -n "Esther|hiesther|logo|avatar|portrait" src/history-pages interface-archive-v1.html interface-archive-v2.html hero-type-playground.html
npm.cmd run portfolio:inventory:check
```

Expected: changed paths are limited to the approved history module, three HTML entries, tests, Vite, registry/Works if necessary, generated inventory, audit, rule files, and Verification. The forbidden-path and forbidden-capability scans return no matches, including no public Hero scroll, flip, terminal, or A–E anchor recreation. `hiesther.me` may appear only in the committed reference audit source URLs, not product files.

- [ ] **Step 5: Write the Verification document from observed evidence**

Create `docs/superpowers/plans/2026-07-14-portfolio-history-verification.md` with this exact structure and replace prose descriptions with the literal observed results from Steps 2–4:

```markdown
# Portfolio History and Hero Experiments Verification

## Scope

## Launch evidence

## Implemented routes

## Interaction evidence

## Responsive and accessibility evidence

## Visual approval

## Automated gate results

## Build and inventory

## Scope audit

## Rule mirror

## Git evidence

## Monitor handoff
```

The document must state:

- S4-B5B dependency commit and S4-B5C base commit.
- All three route IDs, local routes, and `implemented + matched` status.
- The four Hero variant IDs and keyboard behavior tested.
- 1440×900, 1280×720, and 390×844 overflow and target-size results.
- The names of all nine new approved History snapshots and both refreshed Works snapshots.
- Literal Unit file/test totals, non-performance E2E total, performance total, visual total, build entry total, and command exit results.
- Forbidden-path and forbidden-capability scan results.
- Matching SHA-256 hashes for `CLAUDE.md` and `AGENTS.md`.
- Child branch and final Verification commit relationship.
- `Merge status: not merged; Stage 4 Monitor owns integration.`

- [ ] **Step 6: Scan the plan deliverables for placeholders and inconsistencies**

```powershell
rg -n "TBD|TODO|to be added|fill in|<[^>]+>" docs/learning/history-reference-audit.md docs/superpowers/plans/2026-07-14-portfolio-history-verification.md
git diff --check
npm.cmd run portfolio:inventory:check
```

Expected: no placeholder match, no whitespace error, and no inventory drift.

- [ ] **Step 7: Commit rules and Verification**

```powershell
git status --short
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-history-verification.md
git commit -m "docs: verify portfolio history rollout"
```

Expected: the commit contains only synchronized rules and the completed Verification.

- [ ] **Step 8: Re-run the final evidence checks at child HEAD**

```powershell
git status --short --branch
git log -12 --oneline --decorate
npm.cmd run portfolio:inventory:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'Rule mirror drifted after Verification commit' }
if ((Get-ChildItem -Recurse dist -Filter *.html).Count -ne 19) { throw 'Final build entry count drifted' }
```

Expected: all commands pass at the committed child HEAD, rule hashes match, 19 HTML outputs exist, and `git status --short` is empty. Report the child HEAD and Verification commit to the Monitor; do not merge.

## Completion Checklist

- [ ] Public history references were re-audited without committing copied assets.
- [ ] V1, V2, and Hero entries open independently and share accessible navigation.
- [ ] V1 and V2 remain static, visually distinct, and free of false controls.
- [ ] Hero exposes exactly four approved variants with click, Arrow, Home, End, focus, reduced-motion, and refresh behavior verified.
- [ ] Three history routes are `implemented + matched`; Works links and generated inventory agree.
- [ ] Nine new History Windows Chromium baselines were reviewed and approved; exactly two existing Works baselines were refreshed for the approved history-link activation.
- [ ] 1440×900, 1280×720, and 390×844 are overflow-free and controls meet the 44px target.
- [ ] Infinite Canvas, Home, Works, articles, dashboards, knowledge network, and design showcase regressions pass.
- [ ] Build contains 19 HTML entries.
- [ ] No Stage 5, S4-B6, persistence, editor, export, router, copied content, or unrelated refactor entered the diff.
- [ ] `CLAUDE.md` and `AGENTS.md` hashes match.
- [ ] Verification is committed, the child worktree is clean, and the Monitor remains the only integration owner.
