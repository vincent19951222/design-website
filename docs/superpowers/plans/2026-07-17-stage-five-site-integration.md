# Stage Five Site Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task with Inline Execution. A fresh sequential execution context may be used for each task, but tasks must not run in parallel. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Integrate the completed OS Home, Works Portfolio, and Infinite Canvas into persistent `/`, `/#works`, and `/#system` routes with accessible Pill Navigation, lazy iframe loading, shared foundational tokens, final responsive/performance verification, and a clean personalization starting point.

**Architecture:** Replace the temporary Home/Works hash bridge with a small Site Router, persistent page-slot controller, Pill Navigation, Scroll Policy, and a lazy System iframe controller. Home, Works, and Canvas retain their existing internal engines; Stage 5 adds only the lifecycle and embed interfaces required for safe composition.

**Tech Stack:** Vanilla JavaScript ES modules, DOM rendering, CSS custom properties, Vite multi-page build, Vitest, Playwright, PowerShell, and Markdown verification.

## Global Constraints

- The approved authority is `docs/superpowers/specs/2026-07-17-stage-five-site-integration-design.md` at commit `8a40b56`.
- Start from the user-approved latest `main`; the planning baseline is `main@49d69a1`, but the literal launch commit must include this Plan and be recorded before implementation.
- Use branch `feature/site-integration` and worktree `E:\Projects\design-website\.worktrees\site-integration`.
- Preserve all 19 Stage 4 source/Vite/dist HTML entries and all 17 `implemented + matched` registry routes.
- Preserve `/works.html` and `/infinite-canvas.html` as independent entries.
- The only main-site routes are `/`, `/#works`, and `/#system`.
- Do not add React, Vue, a Router library, an animation library, or a state-management library.
- Do not rewrite Home state machinery, the Canvas editing engine, Works data, Article, Dashboard, Knowledge Network, Design Showcase, or History modules beyond the approved integration seams.
- Do not add CMS, backend, authentication, analytics, canonical metadata, JSON-LD, theme controls, or new persistence.
- Keep original generic Learning Portfolio content; do not copy Esther's personal text, images, logos, or brand assets.
- Primary viewports are 1440×900, 1280×720, and 390×844; 844×390 is an additional robustness check.
- Every product change starts with a failing test and ends with related verification, `git diff --check`, diff review, and a task-level commit.
- `CLAUDE.md` is authoritative. Never edit `AGENTS.md` directly; regenerate it with `scripts/sync-agent-rules.ps1` only in the final task.
- Do not merge `main` and do not create `feature/personal-design` from this Plan.

## Execution Preflight

- [ ] **Step 1: Verify the planning branch and rule mirror**

Run from `E:\Projects\design-website`:

```powershell
git status --short --branch
git log -8 --oneline --decorate
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ before Stage 5' }
git show --stat --oneline 8a40b56
```

Expected: `main` is clean, Stage 4 merge `49d69a1` and Stage 5 Spec `8a40b56` are present, and the rule hashes match.

- [ ] **Step 2: Create the isolated implementation worktree**

```powershell
git worktree add E:\Projects\design-website\.worktrees\site-integration -b feature/site-integration main
git -C E:\Projects\design-website\.worktrees\site-integration status --short --branch
git -C E:\Projects\design-website\.worktrees\site-integration rev-parse HEAD
```

Expected: the new worktree is clean on `feature/site-integration`. Save the literal `rev-parse HEAD` value for the final Verification.

- [ ] **Step 3: Run the inherited Stage 4 gate before product changes**

Run inside the new worktree:

```powershell
npm.cmd install --package-lock=false
npm.cmd run portfolio:inventory:check
npm.cmd run portfolio:stage-four:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert @performance --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
node scripts/check-stage-four-entries.mjs --dist
```

Expected inherited baseline: 33 Unit files / 218 Unit tests, 280 non-performance E2E, 1 Canvas performance test, 112 Visual tests, 19 built HTML entries, and all inventory/finalization checks pass. If the literal clean baseline differs, update only the numeric expectations in this Plan and the final Verification before product work; if commands or architecture differ materially, stop and refresh the Spec and Plan.

---

### Task 1: Add shared foundational tokens without visual drift

**Files:**

- Create: `src/styles/tokens.css`
- Create: `src/styles/tokens.personal.css`
- Create: `tests/unit/stage-five-tokens.test.js`
- Modify: `src/site/main.js`
- Modify: `src/main.js`
- Modify: `src/home/home.css`
- Modify: `src/home/exit-transition.css`
- Modify: `src/works/works.css`
- Modify: `src/styles/canvas.css`

**Interfaces:**

- Produces the approved `--site-*` foundational variables.
- Loads an intentionally empty personal override layer after the reference tokens.
- Does not change route behavior or intentionally change any existing screenshot.

- [ ] **Step 1: Write the failing token contract**

Create `tests/unit/stage-five-tokens.test.js`:

```js
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path) => fs.readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

describe('Stage 5 foundational tokens', () => {
  it('defines every approved shared token once', () => {
    const css = read('src/styles/tokens.css');
    const required = [
      '--site-navy',
      '--site-blue',
      '--site-yellow',
      '--site-red',
      '--site-paper',
      '--site-cream',
      '--site-ink',
      '--site-muted',
      '--site-line',
      '--site-font-display',
      '--site-font-body',
      '--site-font-mono',
      '--site-radius-pill',
      '--site-shadow-floating',
      '--site-focus-ring',
    ];
    required.forEach((name) => {
      expect(css.match(new RegExp(`${name.replaceAll('-', '\\-')}\\s*:`, 'g'))).toHaveLength(1);
    });
  });

  it('keeps the reference personal override empty', () => {
    expect(read('src/styles/tokens.personal.css')).not.toMatch(/--site-[a-z-]+\s*:/);
  });

  it('loads tokens before both the integrated site and standalone Canvas styles', () => {
    for (const path of ['src/site/main.js', 'src/main.js']) {
      const source = read(path);
      expect(source.indexOf("styles/tokens.css")).toBeGreaterThanOrEqual(0);
      expect(source.indexOf("styles/tokens.personal.css")).toBeGreaterThan(
        source.indexOf("styles/tokens.css"),
      );
    }
  });

  it('maps safe Home, Works, and Canvas foundations to the shared layer', () => {
    expect(read('src/home/home.css')).toContain('var(--site-font-body)');
    expect(read('src/home/home.css')).toContain('var(--site-navy)');
    expect(read('src/home/exit-transition.css')).toContain('var(--site-blue)');
    expect(read('src/works/works.css')).toContain('--works-ink: var(--site-navy)');
    expect(read('src/styles/canvas.css')).toContain('var(--site-font-body)');
    expect(read('src/styles/canvas.css')).toContain('var(--site-focus-ring)');
  });
});
```

- [ ] **Step 2: Run the focused test and verify failure**

```powershell
npx.cmd vitest run tests/unit/stage-five-tokens.test.js
```

Expected: FAIL because the token files and imports do not exist.

- [ ] **Step 3: Create the reference and personal token files**

Create `src/styles/tokens.css`:

```css
:root {
  --site-navy: #112a50;
  --site-blue: #1768e5;
  --site-yellow: #f1c84a;
  --site-red: #dd554d;
  --site-paper: #f3efe5;
  --site-cream: #f5edda;
  --site-ink: #192137;
  --site-muted: #6f7681;
  --site-line: #d8d1c4;
  --site-font-display: 'Fraunces Variable', serif;
  --site-font-body: 'Noto Sans SC Variable', system-ui, sans-serif;
  --site-font-mono: 'Fira Code Variable', monospace;
  --site-radius-pill: 999px;
  --site-shadow-floating: 0 18px 50px rgb(4 30 79 / 24%);
  --site-focus-ring: #fff3a8;
}
```

Create `src/styles/tokens.personal.css`:

```css
/* Reference build: intentionally empty. Personal branches override --site-* values here. */
```

- [ ] **Step 4: Import the two layers in the integrated and standalone entries**

At the top of `src/site/main.js`, before page CSS imports, add:

```js
import '../styles/tokens.css';
import '../styles/tokens.personal.css';
```

At the top of `src/main.js`, before `./styles/canvas.css`, add:

```js
import './styles/tokens.css';
import './styles/tokens.personal.css';
```

- [ ] **Step 5: Apply only exact-value token mappings**

In `src/home/home.css` replace the opening block and the matching navy gradient stop:

```css
:root {
  color: #f6f1e8;
  background: #0d1d39;
  font-family: var(--site-font-body);
  font-synthesis: none;
}

body {
  margin: 0;
  min-width: 320px;
  overflow-x: hidden;
  background:
    radial-gradient(circle at 50% 42%, rgb(40 83 145 / 42%), transparent 34rem),
    linear-gradient(150deg, #071126 0%, var(--site-navy) 58%, #09162b 100%);
}
```

Replace exact `#1768e5` background declarations in `src/home/home.css` with `var(--site-blue)`. Replace exact `#1768e5` declarations in `src/home/exit-transition.css` with `var(--site-blue)`. Do not replace different blues.

Replace the variable block in `src/works/works.css` with:

```css
:root {
  --works-paper: var(--site-paper);
  --works-card: #fffdf8;
  --works-cream: var(--site-cream);
  --works-ink: var(--site-navy);
  --works-muted: var(--site-muted);
  --works-line: var(--site-line);
  --works-yellow: var(--site-yellow);
}
```

In `src/styles/canvas.css`, keep the local Canvas palette and replace only the shared font and focus ring:

```css
:root {
  --cream: #f7f0df;
  --cream-dark: #e7dcc5;
  --ink: #192137;
  --muted: #74766f;
  --blue: #3157d8;
  --yellow: #f2cc45;
  --red: #dd554d;
  --dark: #202334;
  color: var(--ink);
  background: var(--cream);
  font-family: var(--site-font-body);
  font-synthesis: none;
}
```

Replace the focus rule with:

```css
button:focus-visible,
[contenteditable='true']:focus-visible,
input:focus-visible {
  outline: 2px solid var(--site-focus-ring);
  outline-offset: 2px;
}
```

- [ ] **Step 6: Run token, build, and focused visual verification**

```powershell
npx.cmd vitest run tests/unit/stage-five-tokens.test.js
npm.cmd run build
npx.cmd playwright test tests/visual/home.visual.spec.js tests/visual/canvas.visual.spec.js --workers=1
```

Expected: four token tests pass, build passes, and every focused existing screenshot passes unchanged.

- [ ] **Step 7: Review and commit**

```powershell
git diff --check
git diff --stat
git diff -- src/styles/tokens.css src/styles/tokens.personal.css src/site/main.js src/main.js src/home/home.css src/home/exit-transition.css src/works/works.css src/styles/canvas.css tests/unit/stage-five-tokens.test.js
git add src/styles/tokens.css src/styles/tokens.personal.css src/site/main.js src/main.js src/home/home.css src/home/exit-transition.css src/works/works.css src/styles/canvas.css tests/unit/stage-five-tokens.test.js
git commit -m "feat: add stage five foundational tokens"
```

Expected: the commit contains only the token layer, exact-value mappings, imports, and its contract test.

---

### Task 2: Replace the minimal hash bridge with the three-route Router

**Files:**

- Create: `src/site/router.js`
- Create: `tests/unit/site-router.test.js`
- Preserve until Task 7: `src/site/hash-works-bridge.js`
- Preserve until Task 7: `tests/unit/hash-works-bridge.test.js`

**Interfaces:**

- Produces `SITE_ROUTES`, `parseSiteRoute(hash)`, `createSiteRouter(options)`.
- Router calls `onRouteChange(nextRoute, previousRoute)` once per real transition.
- Router owns metadata and URL normalization, but not page mounting.

- [ ] **Step 1: Write the failing Router tests**

Create `tests/unit/site-router.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import {
  SITE_ROUTES,
  createSiteRouter,
  parseSiteRoute,
} from '../../src/site/router.js';

function createHarness(path = '/') {
  const listeners = new Map();
  const url = new URL(path, 'https://local.test');
  const description = { content: '' };
  const ogTitle = { content: '' };
  const ogDescription = { content: '' };
  const documentRef = {
    title: '',
    querySelector: vi.fn((selector) => ({
      'meta[name="description"]': description,
      'meta[property="og:title"]': ogTitle,
      'meta[property="og:description"]': ogDescription,
    })[selector] ?? null),
  };
  const update = (next) => {
    const resolved = new URL(next, url);
    url.pathname = resolved.pathname;
    url.search = resolved.search;
    url.hash = resolved.hash;
  };
  const windowRef = {
    location: url,
    history: {
      pushState: vi.fn((_state, _title, next) => update(next)),
      replaceState: vi.fn((_state, _title, next) => update(next)),
    },
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
  };
  const onRouteChange = vi.fn();
  const router = createSiteRouter({ windowRef, documentRef, onRouteChange });
  return { router, windowRef, documentRef, listeners, onRouteChange, description };
}

describe('site route parsing', () => {
  it('maps only the approved hashes', () => {
    expect(parseSiteRoute('')).toEqual({ route: 'home', normalize: false });
    expect(parseSiteRoute('#works')).toEqual({ route: 'works', normalize: false });
    expect(parseSiteRoute('#system')).toEqual({ route: 'system', normalize: false });
    expect(parseSiteRoute('#home')).toEqual({ route: 'home', normalize: true });
    expect(parseSiteRoute('#unknown')).toEqual({ route: 'home', normalize: true });
  });

  it('defines exact canonical route metadata', () => {
    expect(SITE_ROUTES.map(({ id, href }) => [id, href])).toEqual([
      ['home', '/'],
      ['works', '/#works'],
      ['system', '/#system'],
    ]);
    expect(new Set(SITE_ROUTES.map((route) => route.title)).size).toBe(3);
  });
});

describe('site Router', () => {
  it('starts once, applies metadata, and ignores a repeated sync', () => {
    const harness = createHarness('/#works');
    expect(harness.router.start()).toBe(true);
    expect(harness.router.start()).toBe(false);
    expect(harness.onRouteChange).toHaveBeenCalledWith('works', null);
    expect(harness.documentRef.title).toBe('Learning Portfolio');
    expect(harness.router.sync()).toBe(false);
    expect(harness.onRouteChange).toHaveBeenCalledTimes(1);
  });

  it('normalizes aliases and unknown hashes without adding history', () => {
    const harness = createHarness('/#home');
    harness.router.start();
    expect(harness.windowRef.history.replaceState).toHaveBeenCalledWith(null, '', '/');
    expect(harness.windowRef.history.pushState).not.toHaveBeenCalled();
    expect(harness.router.getSnapshot().currentRoute).toBe('home');
  });

  it('navigates with pushState and responds to browser history', () => {
    const harness = createHarness('/');
    harness.router.start();
    expect(harness.router.navigate('system')).toBe(true);
    expect(harness.windowRef.location.hash).toBe('#system');
    expect(harness.onRouteChange).toHaveBeenLastCalledWith('system', 'home');
    harness.windowRef.history.replaceState(null, '', '/#works');
    harness.listeners.get('popstate')();
    expect(harness.onRouteChange).toHaveBeenLastCalledWith('works', 'system');
  });

  it('rejects unknown navigation and cleans listeners once', () => {
    const harness = createHarness('/');
    harness.router.start();
    expect(harness.router.navigate('missing')).toBe(false);
    harness.router.destroy();
    harness.router.destroy();
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'hashchange', expect.any(Function),
    );
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'popstate', expect.any(Function),
    );
  });
});
```

- [ ] **Step 2: Run the focused test and verify failure**

```powershell
npx.cmd vitest run tests/unit/site-router.test.js
```

Expected: FAIL because `src/site/router.js` does not exist.

- [ ] **Step 3: Implement the Router**

Create `src/site/router.js`:

```js
export const SITE_ROUTES = Object.freeze([
  Object.freeze({
    id: 'home',
    hash: '',
    href: '/',
    number: '01',
    label: 'Home',
    title: 'Learning OS Home',
    description: 'A playful local learning operating system with projects, notes, and an independent Infinite Canvas.',
  }),
  Object.freeze({
    id: 'works',
    hash: '#works',
    href: '/#works',
    number: '02',
    label: 'Works',
    title: 'Learning Portfolio',
    description: 'A portfolio of learning systems, interactive tools, visual experiments, and practical notes.',
  }),
  Object.freeze({
    id: 'system',
    hash: '#system',
    href: '/#system',
    number: '03',
    label: 'System',
    title: 'Infinite Canvas System — Learning Portfolio',
    description: 'A persistent spatial learning system for arranging notes, images, ideas, and connections.',
  }),
]);

const ROUTES_BY_ID = new Map(SITE_ROUTES.map((route) => [route.id, route]));

export function parseSiteRoute(hash = '') {
  if (hash === '') return { route: 'home', normalize: false };
  if (hash === '#works') return { route: 'works', normalize: false };
  if (hash === '#system') return { route: 'system', normalize: false };
  return { route: 'home', normalize: true };
}

function setContent(documentRef, selector, content) {
  const element = documentRef.querySelector(selector);
  if (element) element.content = content;
}

export function createSiteRouter({
  windowRef = window,
  documentRef = document,
  onRouteChange = () => {},
} = {}) {
  let started = false;
  let destroyed = false;
  let currentRoute = null;

  const applyMetadata = (routeId) => {
    const route = ROUTES_BY_ID.get(routeId);
    documentRef.title = route.title;
    setContent(documentRef, 'meta[name="description"]', route.description);
    setContent(documentRef, 'meta[property="og:title"]', route.title);
    setContent(documentRef, 'meta[property="og:description"]', route.description);
  };

  const sync = () => {
    if (destroyed) return false;
    const parsed = parseSiteRoute(windowRef.location.hash);
    if (parsed.normalize) windowRef.history.replaceState(null, '', '/');
    const nextRoute = parsed.route;
    if (nextRoute === currentRoute) return false;
    const previousRoute = currentRoute;
    currentRoute = nextRoute;
    applyMetadata(nextRoute);
    onRouteChange(nextRoute, previousRoute);
    return true;
  };

  const onHistoryChange = () => sync();

  return {
    start() {
      if (destroyed || started) return false;
      started = true;
      windowRef.addEventListener('hashchange', onHistoryChange);
      windowRef.addEventListener('popstate', onHistoryChange);
      sync();
      return true;
    },
    sync,
    navigate(routeId) {
      if (destroyed || !ROUTES_BY_ID.has(routeId) || routeId === currentRoute) return false;
      windowRef.history.pushState(null, '', ROUTES_BY_ID.get(routeId).href);
      return sync();
    },
    getSnapshot() {
      return { started, destroyed, currentRoute };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      windowRef.removeEventListener('hashchange', onHistoryChange);
      windowRef.removeEventListener('popstate', onHistoryChange);
    },
  };
}
```

- [ ] **Step 4: Run the new Router tests**

```powershell
npx.cmd vitest run tests/unit/site-router.test.js
```

Expected: 6 tests pass.

- [ ] **Step 5: Verify the old entry remains operational during migration**

```powershell
npx.cmd vitest run tests/unit/site-router.test.js tests/unit/hash-works-bridge.test.js
npm.cmd run build
```

Expected: the new Router contract and the temporary existing bridge both pass. The bridge is removed only when Task 7 switches `src/site/main.js`, so every task-level commit remains buildable.

- [ ] **Step 6: Review and commit**

```powershell
git diff --check
git diff -- src/site/router.js tests/unit/site-router.test.js
git add src/site/router.js tests/unit/site-router.test.js
git commit -m "test: define stage five site routing"
```

Expected: the commit adds the pure three-route Router alongside the still-operational bridge; Task 7 performs the atomic entry switch and bridge deletion.

---

### Task 3: Add persistent page-slot and System state controllers

**Files:**

- Create: `src/site/site-shell.js`
- Create: `src/site/system-page.js`
- Create: `tests/unit/site-shell.test.js`
- Create: `tests/unit/system-page.test.js`

**Interfaces:**

- Produces `renderSiteShell(root)` and `createSiteShell({ slots, factories, onMountError })`.
- Produces `createSystemPageController(elements)`; DOM rendering and iframe message handling are completed in Task 6.
- Each page mounts once, activates repeatedly, and destroys once.

- [ ] **Step 1: Write the failing Site Shell tests**

Create `tests/unit/site-shell.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import { createSiteShell } from '../../src/site/site-shell.js';

const slot = () => ({ hidden: true, inert: true, dataset: {}, setAttribute: vi.fn() });

describe('persistent Site Shell', () => {
  it('mounts a page once and toggles activity without destroying it', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const home = { setActive: vi.fn(), destroy: vi.fn() };
    const works = { setActive: vi.fn(), destroy: vi.fn() };
    const factories = {
      home: vi.fn(() => home),
      works: vi.fn(() => works),
      system: vi.fn(() => ({ destroy: vi.fn() })),
    };
    const shell = createSiteShell({ slots, factories });
    expect(shell.activate('home')).toBe(true);
    expect(shell.activate('works')).toBe(true);
    expect(shell.activate('home')).toBe(true);
    expect(factories.home).toHaveBeenCalledTimes(1);
    expect(factories.works).toHaveBeenCalledTimes(1);
    expect(home.setActive).toHaveBeenNthCalledWith(1, true);
    expect(home.setActive).toHaveBeenNthCalledWith(2, false);
    expect(home.setActive).toHaveBeenNthCalledWith(3, true);
    expect(home.destroy).not.toHaveBeenCalled();
  });

  it('sets hidden, inert, and aria-hidden on inactive slots', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const shell = createSiteShell({
      slots,
      factories: {
        home: () => ({}), works: () => ({}), system: () => ({}),
      },
    });
    shell.activate('system');
    expect(slots.system).toMatchObject({ hidden: false, inert: false });
    expect(slots.system.setAttribute).toHaveBeenLastCalledWith('aria-hidden', 'false');
    expect(slots.home).toMatchObject({ hidden: true, inert: true });
    expect(slots.home.setAttribute).toHaveBeenLastCalledWith('aria-hidden', 'true');
  });

  it('isolates a mount failure and keeps other routes available', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const onMountError = vi.fn();
    const shell = createSiteShell({
      slots,
      factories: {
        home: () => { throw new Error('home failed'); },
        works: () => ({ destroy: vi.fn() }),
        system: () => ({}),
      },
      onMountError,
    });
    expect(shell.activate('home')).toBe(true);
    expect(onMountError).toHaveBeenCalledWith('home', expect.any(Error), slots.home);
    expect(shell.activate('works')).toBe(true);
    expect(shell.getSnapshot().slots.works.mounted).toBe(true);
  });

  it('ignores repeated activation and destroys mounted controllers once', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const home = { destroy: vi.fn() };
    const shell = createSiteShell({
      slots,
      factories: { home: () => home, works: () => ({}), system: () => ({}) },
    });
    shell.activate('home');
    expect(shell.activate('home')).toBe(false);
    shell.destroy();
    shell.destroy();
    expect(home.destroy).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Write the failing System state tests**

Create `tests/unit/system-page.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import { createSystemPageController } from '../../src/site/system-page.js';

function createHarness() {
  const iframe = {
    src: '',
    dataset: { src: '/infinite-canvas.html?embed=site' },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  return {
    iframe,
    loading: { hidden: true },
    failure: { hidden: true },
    retry: { addEventListener: vi.fn(), removeEventListener: vi.fn() },
  };
}

describe('System page controller', () => {
  it('loads the iframe only on the first activation', () => {
    const elements = createHarness();
    const controller = createSystemPageController(elements);
    controller.setActive(true);
    expect(elements.iframe.src).toBe('/infinite-canvas.html?embed=site');
    elements.iframe.src = '/identity-preserved';
    controller.setActive(false);
    controller.setActive(true);
    expect(elements.iframe.src).toBe('/identity-preserved');
    expect(controller.getSnapshot()).toMatchObject({ loading: true, active: true });
  });

  it('moves from loading to loaded and exposes failure state', () => {
    const elements = createHarness();
    const controller = createSystemPageController(elements);
    controller.setActive(true);
    controller.handleLoad();
    expect(controller.getSnapshot()).toMatchObject({ loaded: true, loading: false, failed: false });
    controller.handleError();
    expect(controller.getSnapshot()).toMatchObject({ loaded: false, loading: false, failed: true });
  });

  it('retries on the same iframe and destroys listeners once', () => {
    const elements = createHarness();
    const controller = createSystemPageController(elements);
    controller.setActive(true);
    controller.handleError();
    expect(controller.retry()).toBe(true);
    expect(elements.iframe.src).toBe('/infinite-canvas.html?embed=site');
    controller.destroy();
    controller.destroy();
    expect(elements.iframe.removeEventListener).toHaveBeenCalledTimes(2);
  });
});
```

- [ ] **Step 3: Run both files and verify failure**

```powershell
npx.cmd vitest run tests/unit/site-shell.test.js tests/unit/system-page.test.js
```

Expected: FAIL because both modules are missing.

- [ ] **Step 4: Implement the page-slot controller and shell markup**

Create `src/site/site-shell.js`:

```js
const ROUTE_IDS = Object.freeze(['home', 'works', 'system']);

export function renderSiteShell(root) {
  root.innerHTML = `
    <div class="site-shell" data-site-shell>
      <div class="site-pages">
        <section class="site-page site-page--home" data-site-page="home" aria-hidden="true" hidden></section>
        <section class="site-page site-page--works" data-site-page="works" aria-hidden="true" hidden></section>
        <section class="site-page site-page--system" data-site-page="system" aria-hidden="true" hidden></section>
      </div>
      <div data-site-navigation-host></div>
      <p class="site-announcer" data-site-announcer aria-live="polite"></p>
    </div>
  `;
  return {
    shell: root.querySelector('[data-site-shell]'),
    navigationHost: root.querySelector('[data-site-navigation-host]'),
    announcer: root.querySelector('[data-site-announcer]'),
    slots: Object.fromEntries(ROUTE_IDS.map((id) => [
      id,
      root.querySelector(`[data-site-page="${id}"]`),
    ])),
  };
}

export function createSiteShell({
  slots,
  factories,
  onMountError = () => {},
} = {}) {
  let currentRoute = null;
  let destroyed = false;
  const records = Object.fromEntries(ROUTE_IDS.map((id) => [id, {
    mounted: false,
    active: false,
    controller: null,
    error: null,
  }]));

  const setSlotActive = (id, active) => {
    const element = slots[id];
    const record = records[id];
    element.hidden = !active;
    element.inert = !active;
    element.setAttribute('aria-hidden', String(!active));
    record.active = active;
    record.controller?.setActive?.(active);
  };

  const mount = (id) => {
    const record = records[id];
    if (record.mounted) return record;
    record.mounted = true;
    try {
      record.controller = factories[id](slots[id]) ?? null;
    } catch (error) {
      record.error = error;
      onMountError(id, error, slots[id]);
    }
    return record;
  };

  return {
    activate(routeId) {
      if (destroyed || !ROUTE_IDS.includes(routeId) || routeId === currentRoute) return false;
      mount(routeId);
      for (const id of ROUTE_IDS) setSlotActive(id, id === routeId);
      currentRoute = routeId;
      return true;
    },
    getController(routeId) {
      return records[routeId]?.controller ?? null;
    },
    getSnapshot() {
      return {
        currentRoute,
        slots: Object.fromEntries(ROUTE_IDS.map((id) => [id, {
          mounted: records[id].mounted,
          active: records[id].active,
          failed: records[id].error !== null,
        }])),
      };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      ROUTE_IDS.forEach((id) => records[id].controller?.destroy?.());
    },
  };
}
```

- [ ] **Step 5: Implement the System state controller**

Create `src/site/system-page.js`:

```js
export function createSystemPageController({ iframe, loading, failure, retry }) {
  let loaded = false;
  let loadingState = false;
  let failed = false;
  let active = false;
  let destroyed = false;
  let requested = false;

  const render = () => {
    loading.hidden = !loadingState;
    failure.hidden = !failed;
  };

  const request = () => {
    if (destroyed) return false;
    requested = true;
    loaded = false;
    failed = false;
    loadingState = true;
    iframe.src = iframe.dataset.src;
    render();
    return true;
  };

  const handleLoad = () => {
    if (destroyed) return false;
    loaded = true;
    loadingState = false;
    failed = false;
    render();
    return true;
  };

  const handleError = () => {
    if (destroyed) return false;
    loaded = false;
    loadingState = false;
    failed = true;
    render();
    return true;
  };

  const onRetry = () => request();
  iframe.addEventListener('load', handleLoad);
  iframe.addEventListener('error', handleError);
  retry.addEventListener('click', onRetry);
  render();

  return {
    setActive(nextActive) {
      if (destroyed) return false;
      active = Boolean(nextActive);
      if (active && !requested) request();
      return true;
    },
    handleLoad,
    handleError,
    retry: request,
    getSnapshot() {
      return { loaded, loading: loadingState, failed, active, requested };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      iframe.removeEventListener('load', handleLoad);
      iframe.removeEventListener('error', handleError);
      retry.removeEventListener('click', onRetry);
    },
  };
}
```

- [ ] **Step 6: Run focused tests and commit**

```powershell
npx.cmd vitest run tests/unit/site-shell.test.js tests/unit/system-page.test.js
git diff --check
git diff -- src/site/site-shell.js src/site/system-page.js tests/unit/site-shell.test.js tests/unit/system-page.test.js
git add src/site/site-shell.js src/site/system-page.js tests/unit/site-shell.test.js tests/unit/system-page.test.js
git commit -m "test: add persistent site page controllers"
```

Expected: 7 focused tests pass and the commit contains no route assembly, CSS, iframe DOM, or product-page modifications.

---

### Task 4: Add Home activation lifecycle without changing its state machine

**Files:**

- Modify: `src/home/home.js`
- Modify: `src/home/exit-transition.js`
- Modify: `src/home/home-loop.js`
- Modify: `tests/unit/home-state.test.js`
- Modify: `tests/unit/exit-transition.test.js`
- Modify: `tests/unit/home-loop.test.js`

**Interfaces:**

- Adds `transitionHomeStateWithEffect(state, event, onStateChange)`.
- Adds `homeController.setActive(active)`.
- Adds `exitTransition.setActive(active)` and `homeLoop.setActive(active)`.
- Preserves all existing Home states, events, public test helpers, and narrative behavior.

- [ ] **Step 1: Add failing state callback and inactive-controller tests**

In `tests/unit/home-state.test.js`, import `transitionHomeStateWithEffect` and add:

```js
it('notifies exactly once for a legal transition', () => {
  const onStateChange = vi.fn();
  expect(
    transitionHomeStateWithEffect(
      HOME_STATES.INTRO_READY,
      HOME_EVENTS.LAUNCH,
      onStateChange,
    ),
  ).toBe(HOME_STATES.LAUNCHING);
  expect(onStateChange).toHaveBeenCalledWith(
    HOME_STATES.LAUNCHING,
    HOME_STATES.INTRO_READY,
  );
});

it('does not notify for a repeated or illegal event', () => {
  const onStateChange = vi.fn();
  expect(
    transitionHomeStateWithEffect(
      HOME_STATES.LAUNCHING,
      HOME_EVENTS.LAUNCH,
      onStateChange,
    ),
  ).toBe(HOME_STATES.LAUNCHING);
  expect(onStateChange).not.toHaveBeenCalled();
});
```

Add `vi` to the existing Vitest import in that file.

In `tests/unit/exit-transition.test.js`, append inside `describe('exit transition controller')`:

```js
it('disconnects global listeners while the Home route is inactive', () => {
  const harness = createExitHarness();
  const transition = createExitTransition({ ...harness });
  transition.activate();
  expect(harness.listeners.has('scroll')).toBe(true);
  transition.setActive(false);
  expect(harness.listeners.has('scroll')).toBe(false);
  expect(transition.getSnapshot()).toMatchObject({ active: true, siteActive: false });
  transition.setActive(true);
  expect(harness.listeners.has('scroll')).toBe(true);
  expect(transition.getSnapshot()).toMatchObject({ active: true, siteActive: true });
});
```

In `tests/unit/home-loop.test.js`, append inside `describe('home loop controller')`:

```js
it('ignores restart input while the Home route is inactive', () => {
  const onRequest = vi.fn();
  const harness = createLoopHarness();
  const loop = createHomeLoop({ ...harness, onRequest });
  loop.setGoodbyeActive(true);
  loop.setActive(false);
  expect(loop.request()).toBe(false);
  harness.windowListeners.get('wheel')({ deltaY: 120, timeStamp: 10 });
  expect(onRequest).not.toHaveBeenCalled();
  loop.setActive(true);
  expect(loop.request()).toBe(true);
});
```

- [ ] **Step 2: Run the focused tests and verify failure**

```powershell
npx.cmd vitest run tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/home-loop.test.js
```

Expected: FAIL because the new effect and activation methods do not exist.

- [ ] **Step 3: Add the pure state effect helper and Home callback**

In `src/home/home.js`, directly after `transitionHomeState`, add:

```js
export function transitionHomeStateWithEffect(
  state,
  event,
  onStateChange = () => {},
) {
  const next = transitionHomeState(state, event);
  if (next !== state) onStateChange(next, state);
  return next;
}
```

Inside `createHomeApp`, add `siteActive` and the callback:

```js
  const onStateChange = options.onStateChange ?? (() => {});
  let state = HOME_STATES.INTRO_TYPING;
  let siteActive = true;
```

Replace `setState` with:

```js
  const setState = (next) => {
    const previous = state;
    state = next;
    elements.app.dataset.homeState = state;
    onStateChange(state, previous);
  };
```

Keep `applyHomeEvent`, `enterReady`, `requestLaunch`, `onLaunchComplete`, and `onZoomComplete` using the existing `transitionHomeState` plus `setState`; this ensures one callback for each real transition and zero callbacks for ignored events.

After all Home listeners are installed and before the visited/reduced-motion startup branch, add:

```js
  onStateChange(state, null);
```

- [ ] **Step 4: Gate Home-global input and expose `setActive`**

Replace the three direct UI handlers with:

```js
  const onMacBookClick = () => {
    if (siteActive) finishIntro();
  };
  const onLaunchClick = (event) => {
    event.stopPropagation();
    if (siteActive) requestLaunch();
  };
  const onExitCueClick = () => {
    if (!siteActive || state !== HOME_STATES.DESKTOP) return;
    const rect = elements.exitScene.getBoundingClientRect();
    const distance = Math.max(0, rect.height - window.innerHeight);
    window.scrollTo({
      top: window.scrollY + rect.top + distance,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  };
```

Start `onKeyDown` with:

```js
    if (!siteActive) return;
```

Add this method to the returned Home controller immediately after `getState`:

```js
    setActive(nextActive) {
      if (destroyed) return false;
      const normalized = Boolean(nextActive);
      if (normalized === siteActive) return false;
      siteActive = normalized;
      exitTransition?.setActive(siteActive);
      homeLoop?.setActive(siteActive);
      if (siteActive) exitTransition?.remeasure();
      desktop?.setInteractive(siteActive && state === HOME_STATES.DESKTOP);
      return true;
    },
```

In `onZoomComplete`, replace the unconditional desktop activation and final transition activation with:

```js
    desktop?.setInteractive(siteActive);
    elements.exitCue.hidden = false;
    exitTransition = createExitTransition({
      root: elements.app,
      scene: elements.exitScene,
      screen: elements.exitScreen,
      desktopHost: elements.desktopHost,
      reducedMotion,
      onStart: onExitStart,
      onRewind: onExitRewind,
      onComplete: onExitComplete,
    });
    exitTransition.activate();
    exitTransition.setActive(siteActive);
    return true;
```

This covers the valid case where Launch/Zoom finishes while Home is hidden.

In the Home Loop `onComplete` callback, preserve the hidden-page suspension:

```js
    onComplete() {
      if (!applyHomeEvent(HOME_EVENTS.LOOP_COMPLETE)) return;
      homeLoop.reset();
      exitTransition?.setLocked(false);
      desktop?.setInteractive(siteActive);
      if (siteActive) desktop?.focusSurface();
      elements.exitCue.hidden = false;
    },
```

- [ ] **Step 5: Suspend and resume Exit Transition listeners**

In `src/home/exit-transition.js`, add controller state:

```js
  let active = false;
  let siteActive = true;
  let listening = false;
```

Add these helpers before `renderFromScroll`:

```js
  const connect = () => {
    if (destroyed || !active || !siteActive || listening) return false;
    listening = true;
    windowRef.addEventListener('scroll', onScroll, { passive: true });
    windowRef.addEventListener('resize', onResize);
    return true;
  };

  const disconnect = () => {
    if (!listening) return false;
    listening = false;
    windowRef.removeEventListener('scroll', onScroll);
    windowRef.removeEventListener('resize', onResize);
    return true;
  };
```

Because `connect` references the handlers, define `onScroll` and `onResize` before `connect`. Update the scheduling guards to include `!siteActive`:

```js
    if (!active || !siteActive || destroyed || locked) return;
```

and:

```js
    if (!active || !siteActive || destroyed || locked || frameId !== null) return;
```

Replace the listener registration inside `activate()` with:

```js
      connect();
```

Add to the returned controller after `activate()`:

```js
    setActive(nextActive) {
      if (destroyed) return false;
      siteActive = Boolean(nextActive);
      if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
      frameId = null;
      if (siteActive) {
        connect();
        measure();
        applyFrame(progress);
      } else {
        disconnect();
      }
      return true;
    },
```

Include `siteActive` in `getSnapshot()`. In `destroy()`, replace the two direct `removeEventListener` calls with `disconnect()`.

- [ ] **Step 6: Gate Home Loop input while inactive**

In `src/home/home-loop.js`, add:

```js
  let siteActive = true;
```

Update the guards:

```js
  const request = () => {
    if (destroyed || !siteActive || !goodbyeActive || requested) return false;
```

```js
  const confirm = () => {
    if (destroyed || !siteActive || !ready || confirming) return false;
```

Start `onWheel`, `onPointerDown`, and `onPointerMove` with a `!siteActive` guard. Add to the returned controller before `setGoodbyeActive`:

```js
    setActive(nextActive) {
      if (destroyed) return false;
      siteActive = Boolean(nextActive);
      return true;
    },
```

Include `siteActive` in `getSnapshot()`.

- [ ] **Step 7: Run Home Unit and E2E regression**

```powershell
npx.cmd vitest run tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/home-loop.test.js tests/unit/desktop-stars.test.js
npx.cmd playwright test tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-exit-loop.spec.js --workers=1
```

Expected: all existing tests plus 4 new lifecycle tests pass; the complete Home intro, desktop, exit, Goodbye, and loop behavior remains unchanged while active.

- [ ] **Step 8: Review and commit**

```powershell
git diff --check
git diff -- src/home/home.js src/home/exit-transition.js src/home/home-loop.js tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/home-loop.test.js
git add src/home/home.js src/home/exit-transition.js src/home/home-loop.js tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/home-loop.test.js
git commit -m "feat: add Home route lifecycle"
```

Expected: the diff adds only activation/callback seams and their tests; no Home state, timing, copy, or layout is redesigned.

---

### Task 5: Add Pill Navigation and Scroll Policy

**Files:**

- Create: `src/site/pill-navigation.js`
- Create: `src/site/scroll-policy.js`
- Create: `tests/unit/pill-navigation.test.js`
- Create: `tests/unit/scroll-policy.test.js`

**Interfaces:**

- Produces `renderPillNavigation(root, routes)` and `createPillNavigation(options)`.
- Produces `scrollModeFor(route, homeState)` and `createScrollController(options)`.

- [ ] **Step 1: Write the failing Pill tests**

Create `tests/unit/pill-navigation.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import { createPillNavigation } from '../../src/site/pill-navigation.js';

function link(route) {
  const listeners = new Map();
  return {
    dataset: { siteRoute: route },
    attributes: new Map(),
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    setAttribute(name, value) { this.attributes.set(name, value); },
    removeAttribute(name) { this.attributes.delete(name); },
    click() {
      const preventDefault = vi.fn();
      listeners.get('click')({ preventDefault, currentTarget: this });
      return preventDefault;
    },
  };
}

describe('Pill Navigation', () => {
  it('unlocks once and never relocks during the document lifetime', () => {
    const nav = { hidden: true, inert: true, dataset: {} };
    const links = [link('home'), link('works'), link('system')];
    const pill = createPillNavigation({ nav, links });
    expect(pill.setUnlocked(true)).toBe(true);
    expect(nav).toMatchObject({ hidden: false, inert: false });
    expect(pill.setUnlocked(false)).toBe(false);
    expect(nav.hidden).toBe(false);
  });

  it('sets one aria-current item and delegates real link clicks', () => {
    const nav = { hidden: false, inert: false, dataset: {} };
    const links = [link('home'), link('works'), link('system')];
    const onNavigate = vi.fn();
    const pill = createPillNavigation({ nav, links, onNavigate });
    pill.setRoute('works');
    expect(links[1].attributes.get('aria-current')).toBe('page');
    expect(links[0].attributes.has('aria-current')).toBe(false);
    const prevented = links[2].click();
    expect(prevented).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith('system');
  });

  it('cleans link listeners once', () => {
    const nav = { hidden: true, inert: true, dataset: {} };
    const links = [link('home'), link('works'), link('system')];
    const pill = createPillNavigation({ nav, links });
    pill.destroy();
    pill.destroy();
    links.forEach((item) => expect(item.removeEventListener).toHaveBeenCalledTimes(1));
  });
});
```

- [ ] **Step 2: Write the failing Scroll Policy tests**

Create `tests/unit/scroll-policy.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import { createScrollController, scrollModeFor } from '../../src/site/scroll-policy.js';

describe('site scroll policy', () => {
  it('locks only pre-desktop Home and the System parent', () => {
    for (const state of ['introTyping', 'introReady', 'launching', 'zoomingIn']) {
      expect(scrollModeFor('home', state)).toBe('locked');
    }
    for (const state of [
      'desktop', 'exiting', 'goodbye', 'loopTyping', 'loopReady', 'loopingBack',
    ]) {
      expect(scrollModeFor('home', state)).toBe('scrollable');
    }
    expect(scrollModeFor('works', 'introTyping')).toBe('scrollable');
    expect(scrollModeFor('system', 'desktop')).toBe('locked');
  });

  it('applies classes and performs the approved two-frame top reset', () => {
    const classes = new Set();
    const classList = {
      toggle: vi.fn((name, active) => active ? classes.add(name) : classes.delete(name)),
    };
    const frames = [];
    const windowRef = {
      requestAnimationFrame: vi.fn((callback) => { frames.push(callback); return frames.length; }),
      cancelAnimationFrame: vi.fn(),
      scrollTo: vi.fn(),
    };
    const controller = createScrollController({
      windowRef,
      documentRef: { documentElement: { classList }, body: { classList } },
    });
    controller.apply('locked');
    expect(classes.has('site-scroll-locked')).toBe(true);
    frames.shift()();
    frames.shift()();
    expect(windowRef.scrollTo).toHaveBeenCalledTimes(2);
    expect(windowRef.scrollTo).toHaveBeenLastCalledWith({
      top: 0, left: 0, behavior: 'auto',
    });
  });
});
```

- [ ] **Step 3: Run both files and verify failure**

```powershell
npx.cmd vitest run tests/unit/pill-navigation.test.js tests/unit/scroll-policy.test.js
```

Expected: FAIL because the modules do not exist.

- [ ] **Step 4: Implement Pill Navigation**

Create `src/site/pill-navigation.js`:

```js
export function renderPillNavigation(root, routes) {
  const documentRef = root.ownerDocument;
  const nav = documentRef.createElement('nav');
  nav.className = 'site-pill';
  nav.dataset.sitePill = '';
  nav.setAttribute('aria-label', 'Primary');
  nav.hidden = true;
  nav.inert = true;
  const list = documentRef.createElement('div');
  list.className = 'site-pill__list';
  for (const route of routes) {
    const link = documentRef.createElement('a');
    link.className = 'site-pill__link';
    link.href = route.href;
    link.dataset.siteRoute = route.id;
    link.innerHTML = `<span class="site-pill__number">${route.number}</span><span>${route.label}</span>`;
    list.append(link);
  }
  nav.append(list);
  root.replaceChildren(nav);
  return { nav, links: [...nav.querySelectorAll('[data-site-route]')] };
}

export function createPillNavigation({
  nav,
  links,
  onNavigate = () => {},
} = {}) {
  let unlocked = false;
  let route = null;
  let destroyed = false;

  const onClick = (event) => {
    event.preventDefault();
    onNavigate(event.currentTarget.dataset.siteRoute);
  };
  links.forEach((link) => link.addEventListener('click', onClick));

  return {
    setUnlocked(nextUnlocked) {
      if (destroyed || unlocked || !nextUnlocked) return false;
      unlocked = true;
      nav.hidden = false;
      nav.inert = false;
      nav.dataset.unlocked = 'true';
      return true;
    },
    setRoute(nextRoute) {
      if (destroyed || route === nextRoute) return false;
      route = nextRoute;
      links.forEach((link) => {
        if (link.dataset.siteRoute === route) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      return true;
    },
    getSnapshot() {
      return { unlocked, route };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      links.forEach((link) => link.removeEventListener('click', onClick));
    },
  };
}
```

- [ ] **Step 5: Implement Scroll Policy**

Create `src/site/scroll-policy.js`:

```js
const LOCKED_HOME_STATES = new Set([
  'introTyping',
  'introReady',
  'launching',
  'zoomingIn',
]);

export function scrollModeFor(route, homeState) {
  if (route === 'system') return 'locked';
  if (route === 'home' && LOCKED_HOME_STATES.has(homeState)) return 'locked';
  return 'scrollable';
}

export function createScrollController({
  windowRef = window,
  documentRef = document,
} = {}) {
  let firstFrame = null;
  let secondFrame = null;
  let destroyed = false;

  const cancelFrames = () => {
    if (firstFrame !== null) windowRef.cancelAnimationFrame(firstFrame);
    if (secondFrame !== null) windowRef.cancelAnimationFrame(secondFrame);
    firstFrame = null;
    secondFrame = null;
  };

  const resetTop = () => {
    cancelFrames();
    firstFrame = windowRef.requestAnimationFrame(() => {
      firstFrame = null;
      windowRef.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      secondFrame = windowRef.requestAnimationFrame(() => {
        secondFrame = null;
        windowRef.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      });
    });
  };

  return {
    apply(mode) {
      if (destroyed) return false;
      const locked = mode === 'locked';
      documentRef.documentElement.classList.toggle('site-scroll-locked', locked);
      documentRef.body.classList.toggle('site-scroll-locked', locked);
      resetTop();
      return true;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelFrames();
      documentRef.documentElement.classList.toggle('site-scroll-locked', false);
      documentRef.body.classList.toggle('site-scroll-locked', false);
    },
  };
}
```

- [ ] **Step 6: Run focused tests and the temporary bridge regression**

```powershell
npx.cmd vitest run tests/unit/pill-navigation.test.js tests/unit/scroll-policy.test.js tests/unit/hash-works-bridge.test.js
npm.cmd run build
```

Expected: 5 new Unit tests pass, the temporary bridge remains green, and the project still builds before the atomic Task 7 entry switch.

- [ ] **Step 7: Review and commit**

```powershell
git diff --check
git diff -- src/site/pill-navigation.js src/site/scroll-policy.js tests/unit/pill-navigation.test.js tests/unit/scroll-policy.test.js
git add src/site/pill-navigation.js src/site/scroll-policy.js tests/unit/pill-navigation.test.js tests/unit/scroll-policy.test.js
git commit -m "feat: add site navigation policies"
```

Expected: the commit adds only navigation and scroll primitives; it does not yet switch the production entry or alter Works behavior.

---

### Task 6: Add the lazy System iframe and restricted Canvas embed bridge

**Files:**

- Create: `src/site/iframe-bridge.js`
- Create: `src/canvas/embed-bridge.js`
- Create: `tests/unit/iframe-bridge.test.js`
- Create: `tests/unit/canvas-embed-bridge.test.js`
- Modify: `src/site/system-page.js`
- Modify: `src/main.js`
- Modify: `src/styles/canvas.css`

**Interfaces:**

- Produces `isAllowedSiteMessage(event, iframe, origin)` and `createSiteIframeBridge(options)`.
- Produces `isSiteEmbed(search)` and `createCanvasEmbedBridge(options)`.
- Produces `mountSystemPage(root, options)` with one persistent iframe and local fallback UI.

- [ ] **Step 1: Write the failing message-validation tests**

Create `tests/unit/iframe-bridge.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import { createSiteIframeBridge, isAllowedSiteMessage } from '../../src/site/iframe-bridge.js';

describe('Site iframe message validation', () => {
  const frameWindow = {};
  const iframe = { contentWindow: frameWindow };
  const valid = {
    origin: 'https://local.test',
    source: frameWindow,
    data: { type: 'site:navigate', route: 'works' },
  };

  it('accepts only the same-origin Works intent from the owned iframe', () => {
    expect(isAllowedSiteMessage(valid, iframe, 'https://local.test')).toBe(true);
    expect(isAllowedSiteMessage({ ...valid, origin: 'https://other.test' }, iframe, 'https://local.test')).toBe(false);
    expect(isAllowedSiteMessage({ ...valid, source: {} }, iframe, 'https://local.test')).toBe(false);
    expect(isAllowedSiteMessage({ ...valid, data: { type: 'site:navigate', route: 'home' } }, iframe, 'https://local.test')).toBe(false);
    expect(isAllowedSiteMessage({ ...valid, data: null }, iframe, 'https://local.test')).toBe(false);
  });

  it('navigates once for a valid message and cleans the listener', () => {
    const listeners = new Map();
    const windowRef = {
      location: { origin: 'https://local.test' },
      addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
      removeEventListener: vi.fn((type) => listeners.delete(type)),
    };
    const onNavigate = vi.fn();
    const bridge = createSiteIframeBridge({ windowRef, iframe, onNavigate });
    listeners.get('message')(valid);
    expect(onNavigate).toHaveBeenCalledWith('works');
    bridge.destroy();
    bridge.destroy();
    expect(windowRef.removeEventListener).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Write the failing Canvas embed tests**

Create `tests/unit/canvas-embed-bridge.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import { createCanvasEmbedBridge, isSiteEmbed } from '../../src/canvas/embed-bridge.js';

function createLink() {
  const listeners = new Map();
  return {
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    dispatch() {
      const preventDefault = vi.fn();
      listeners.get('click')({ preventDefault });
      return preventDefault;
    },
  };
}

describe('Canvas Site embed bridge', () => {
  it('recognizes only embed=site', () => {
    expect(isSiteEmbed('?embed=site')).toBe(true);
    expect(isSiteEmbed('?embed=other')).toBe(false);
    expect(isSiteEmbed('')).toBe(false);
  });

  it('leaves the standalone Back to Works link untouched', () => {
    const link = createLink();
    const bridge = createCanvasEmbedBridge({
      windowRef: { location: { search: '', origin: 'https://local.test' } },
      documentRef: { body: { classList: { add: vi.fn(), remove: vi.fn() } }, querySelector: () => link },
    });
    expect(bridge.getSnapshot()).toEqual({ embedded: false, active: false });
    expect(link.addEventListener).not.toHaveBeenCalled();
  });

  it('posts one restricted Works intent in Site embed mode', () => {
    const link = createLink();
    const postMessage = vi.fn();
    const bodyClassList = { add: vi.fn(), remove: vi.fn() };
    const bridge = createCanvasEmbedBridge({
      windowRef: {
        location: { search: '?embed=site', origin: 'https://local.test' },
        parent: { postMessage },
      },
      documentRef: { body: { classList: bodyClassList }, querySelector: () => link },
    });
    expect(link.dispatch()).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith(
      { type: 'site:navigate', route: 'works' },
      'https://local.test',
    );
    bridge.destroy();
    expect(bodyClassList.remove).toHaveBeenCalledWith('is-site-embedded');
  });
});
```

- [ ] **Step 3: Run the focused tests and verify failure**

```powershell
npx.cmd vitest run tests/unit/iframe-bridge.test.js tests/unit/canvas-embed-bridge.test.js
```

Expected: FAIL because both bridge modules are missing.

- [ ] **Step 4: Implement the parent message bridge**

Create `src/site/iframe-bridge.js`:

```js
function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

export function isAllowedSiteMessage(event, iframe, origin) {
  return event.origin === origin
    && event.source === iframe.contentWindow
    && isPlainObject(event.data)
    && event.data.type === 'site:navigate'
    && event.data.route === 'works';
}

export function createSiteIframeBridge({
  windowRef = window,
  iframe,
  onNavigate = () => {},
} = {}) {
  let destroyed = false;
  const onMessage = (event) => {
    if (!isAllowedSiteMessage(event, iframe, windowRef.location.origin)) return;
    onNavigate('works');
  };
  windowRef.addEventListener('message', onMessage);
  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      windowRef.removeEventListener('message', onMessage);
    },
  };
}
```

- [ ] **Step 5: Implement the Canvas-side embed bridge**

Create `src/canvas/embed-bridge.js`:

```js
export function isSiteEmbed(search = '') {
  return new URLSearchParams(search).get('embed') === 'site';
}

export function createCanvasEmbedBridge({
  windowRef = window,
  documentRef = document,
} = {}) {
  const embedded = isSiteEmbed(windowRef.location.search);
  const link = documentRef.querySelector('[data-back-to-works]');
  let destroyed = false;

  const onClick = (event) => {
    event.preventDefault();
    windowRef.parent.postMessage(
      { type: 'site:navigate', route: 'works' },
      windowRef.location.origin,
    );
  };

  if (embedded && link) {
    documentRef.body.classList.add('is-site-embedded');
    link.addEventListener('click', onClick);
  }

  return {
    getSnapshot() {
      return { embedded, active: embedded && Boolean(link) && !destroyed };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (embedded && link) {
        link.removeEventListener('click', onClick);
        documentRef.body.classList.remove('is-site-embedded');
      }
    },
  };
}
```

- [ ] **Step 6: Add System DOM rendering and assembly**

At the top of `src/site/system-page.js`, add:

```js
import { createSiteIframeBridge } from './iframe-bridge.js';
```

Append:

```js
export function renderSystemPage(root) {
  root.innerHTML = `
    <main class="system-page" data-testid="system-page">
      <p class="system-page__loading" data-system-loading role="status">Loading Infinite Canvas…</p>
      <div class="system-page__failure" data-system-failure role="alert" hidden>
        <p>Infinite Canvas could not be loaded in the integrated view.</p>
        <div>
          <button type="button" data-system-retry>Retry</button>
          <a href="/infinite-canvas.html" target="_blank" rel="noopener">Open standalone</a>
        </div>
      </div>
      <iframe
        class="system-page__frame"
        data-system-frame
        data-src="/infinite-canvas.html?embed=site"
        title="Infinite Canvas System"
      ></iframe>
    </main>
  `;
  return {
    iframe: root.querySelector('[data-system-frame]'),
    loading: root.querySelector('[data-system-loading]'),
    failure: root.querySelector('[data-system-failure]'),
    retry: root.querySelector('[data-system-retry]'),
  };
}

export function mountSystemPage(root, {
  windowRef = window,
  onNavigate = () => {},
} = {}) {
  const elements = renderSystemPage(root);
  const controller = createSystemPageController(elements);
  const bridge = createSiteIframeBridge({
    windowRef,
    iframe: elements.iframe,
    onNavigate,
  });
  return {
    setActive: (active) => controller.setActive(active),
    getSnapshot: () => controller.getSnapshot(),
    getFrame: () => elements.iframe,
    destroy() {
      bridge.destroy();
      controller.destroy();
      root.replaceChildren();
    },
  };
}
```

- [ ] **Step 7: Activate the Canvas bridge in the standalone Canvas entry**

In `src/main.js`, import:

```js
import { createCanvasEmbedBridge } from './canvas/embed-bridge.js';
```

Replace the final mount lines with:

```js
const root = document.querySelector('#app');
const canvas = createCanvasApp(root);
const embedBridge = createCanvasEmbedBridge();
window.addEventListener('pagehide', () => embedBridge.destroy(), { once: true });
if (import.meta.env.DEV) {
  window.__canvasApp = canvas;
  window.__canvasEmbedBridge = embedBridge;
}
```

- [ ] **Step 8: Add the approved compact Canvas integration breakpoints**

Before the existing `@media (max-width: 400px)` block in `src/styles/canvas.css`, add:

```css
@media (max-width: 900px) {
  .canvas-app {
    min-width: 0;
    grid-template-columns: 180px minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
  }

  .canvas-toolbar {
    height: auto;
    min-height: 56px;
    flex-wrap: wrap;
  }

  .brand {
    width: 150px;
  }

  .toolbar-button {
    min-height: 44px;
  }
}
```

Inside the existing `@media (max-width: 400px)` block, after `.zoom-dock`, add:

```css
  .is-site-embedded .zoom-dock {
    bottom: 76px;
  }
```

Inside the existing reduced-motion block, do not add animation. The 1024×720, 1280×720, and 1440×900 standalone layouts remain on their existing paths; the compact rule fixes 844×390 and the existing 390×844 layout remains governed by the narrower block.

- [ ] **Step 9: Run focused Unit, standalone Canvas, and build verification**

```powershell
npx.cmd vitest run tests/unit/iframe-bridge.test.js tests/unit/canvas-embed-bridge.test.js tests/unit/system-page.test.js
npx.cmd playwright test tests/e2e/canvas-shell.spec.js tests/e2e/viewport.spec.js tests/e2e/persistence.spec.js --workers=1
npm.cmd run build
```

Expected: 8 focused Unit tests pass, standalone Canvas Back to Works remains a normal link, Canvas editing/persistence passes, and all 19 entries build.

- [ ] **Step 10: Review and commit**

```powershell
git diff --check
git diff -- src/site/iframe-bridge.js src/site/system-page.js src/canvas/embed-bridge.js src/main.js src/styles/canvas.css tests/unit/iframe-bridge.test.js tests/unit/canvas-embed-bridge.test.js
git add src/site/iframe-bridge.js src/site/system-page.js src/canvas/embed-bridge.js src/main.js src/styles/canvas.css tests/unit/iframe-bridge.test.js tests/unit/canvas-embed-bridge.test.js
git commit -m "feat: add persistent Canvas system embed"
```

Expected: the commit adds one restricted message path and one lazy iframe implementation; no generic RPC, arbitrary URL navigation, or second Canvas entry is introduced.

---

### Task 7: Assemble the production Site Shell and complete integrated UX coverage

**Files:**

- Create: `src/site/site.css`
- Create: `tests/e2e/site-integration.spec.js`
- Modify: `src/site/main.js`
- Modify: `tests/e2e/works.spec.js`
- Delete: `src/site/hash-works-bridge.js`
- Delete: `tests/unit/hash-works-bridge.test.js`

**Interfaces:**

- Makes the new Router, persistent Shell, Pill, Scroll Policy, Home lifecycle, and System page the production `/` entry.
- Preserves `window.__homeApp` and `window.__worksApp` in development and adds `window.__siteApp` for deterministic integration tests.
- Leaves visual approval to the next task so this production switch can be reviewed independently.

- [ ] **Step 1: Write the final integrated E2E contract first**

Create `tests/e2e/site-integration.spec.js`:

```js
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
```

- [ ] **Step 2: Run the integrated E2E file and verify failure**

```powershell
npx.cmd playwright test tests/e2e/site-integration.spec.js --workers=1
```

Expected: FAIL because the production entry still uses the two-route bridge and has no Site Shell, Pill, or System route.

- [ ] **Step 3: Create the integrated Site CSS**

Create `src/site/site.css`:

```css
html,
body,
#app {
  width: 100%;
  min-height: 100%;
}

html.site-scroll-locked,
body.site-scroll-locked {
  height: 100dvh;
  overflow: hidden;
}

body {
  margin: 0;
  min-width: 320px;
}

.site-shell {
  position: relative;
  min-height: 100svh;
  color: var(--site-ink);
  font-family: var(--site-font-body);
}

.site-pages,
.site-page {
  min-height: 100svh;
}

.site-page[hidden] {
  display: none;
}

.site-page--home {
  color: #f6f1e8;
  background:
    radial-gradient(circle at 50% 42%, rgb(40 83 145 / 42%), transparent 34rem),
    linear-gradient(150deg, #071126 0%, var(--site-navy) 58%, #09162b 100%);
}

.site-page--works {
  background: var(--site-paper);
}

.site-page--works > .works-document,
.site-page--works .works-page {
  min-height: 100svh;
}

.site-page--works .works-page {
  padding-bottom: 112px;
}

.site-page--system {
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  background: var(--site-cream);
}

.system-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.system-page__frame {
  width: 100%;
  height: 100%;
  border: 0;
  background: #f7f0df;
}

.system-page__loading,
.system-page__failure {
  position: absolute;
  z-index: 2;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  width: min(440px, calc(100% - 32px));
  margin: 0;
  padding: 22px;
  border: 1px solid var(--site-line);
  border-radius: 18px;
  color: var(--site-navy);
  background: rgb(255 253 248 / 94%);
  box-shadow: var(--site-shadow-floating);
  text-align: center;
}

.system-page__failure div {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 14px;
}

.system-page__failure button,
.system-page__failure a {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border: 1px solid var(--site-navy);
  border-radius: var(--site-radius-pill);
  color: var(--site-navy);
  background: var(--site-yellow);
  font: 700 0.75rem/1 var(--site-font-mono);
  text-decoration: none;
}

.site-mount-error {
  min-height: 100svh;
  display: grid;
  place-content: center;
  gap: 12px;
  padding: 24px;
  color: var(--site-navy);
  background: var(--site-paper);
  text-align: center;
}

.site-mount-error > * {
  margin: 0;
}

.site-pill {
  position: fixed;
  z-index: 900;
  left: 50%;
  bottom: max(24px, env(safe-area-inset-bottom));
  translate: -50% 0;
  padding: 6px;
  border: 1px solid rgb(17 42 80 / 14%);
  border-radius: var(--site-radius-pill);
  background: rgb(255 253 248 / 82%);
  box-shadow: var(--site-shadow-floating);
  backdrop-filter: blur(16px);
}

.site-pill[hidden] {
  display: none;
}

.site-pill__list {
  display: flex;
  align-items: center;
  gap: 4px;
}

.site-pill__link {
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 17px;
  border-radius: var(--site-radius-pill);
  color: var(--site-navy);
  font: 700 0.78rem/1 var(--site-font-body);
  text-decoration: none;
  transition: color 160ms ease, background-color 160ms ease, transform 160ms ease;
}

.site-pill__number {
  color: currentColor;
  font-family: var(--site-font-mono);
  font-size: 0.68rem;
  opacity: 0.62;
}

.site-pill__link[aria-current='page'] {
  color: white;
  background: var(--site-blue);
}

.site-pill__link:focus-visible,
.system-page__failure button:focus-visible,
.system-page__failure a:focus-visible {
  outline: 3px solid var(--site-focus-ring);
  outline-offset: 3px;
}

.site-announcer {
  position: fixed;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
}

.site-shell.is-navigation-unlocked .exit-cue,
.site-shell.is-navigation-unlocked .exit-actions {
  bottom: max(88px, calc(env(safe-area-inset-bottom) + 72px));
}

@media (max-width: 768px) {
  .site-pill__link {
    padding-inline: 14px;
  }

  .system-page__failure {
    padding: 18px;
  }
}

@media (max-width: 600px) {
  .site-pill {
    bottom: max(16px, env(safe-area-inset-bottom));
    max-width: calc(100vw - 24px);
  }

  .site-pill__link {
    min-width: 76px;
    justify-content: center;
    padding-inline: 12px;
  }

  .site-pill__number {
    display: none;
  }

  .site-page--works .works-page {
    padding-bottom: 96px;
  }
}

@media (max-height: 430px) and (orientation: landscape) {
  .site-pill {
    bottom: max(8px, env(safe-area-inset-bottom));
  }

  .site-pill__link {
    min-height: 44px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-pill__link {
    transition: none;
  }
}
```

- [ ] **Step 4: Atomically switch the production entry to the new Site architecture**

Replace `src/site/main.js` completely with:

```js
import '../styles/tokens.css';
import '../styles/tokens.personal.css';
import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import { HOME_STATES } from '../home/home.js';
import { mountHome } from '../home/main.js';
import { createWorksPage } from '../works/works.js';
import { mountSystemPage } from './system-page.js';
import { SITE_ROUTES, createSiteRouter } from './router.js';
import { createSiteShell, renderSiteShell } from './site-shell.js';
import { createPillNavigation, renderPillNavigation } from './pill-navigation.js';
import { createScrollController, scrollModeFor } from './scroll-policy.js';
import './site.css';

const root = document.querySelector('#app');
const elements = renderSiteShell(root);
const pillElements = renderPillNavigation(elements.navigationHost, SITE_ROUTES);
const scrollController = createScrollController();
let router = null;
let shell = null;
let homeState = HOME_STATES.INTRO_TYPING;

const pill = createPillNavigation({
  ...pillElements,
  onNavigate(route) {
    router.navigate(route);
  },
});

const unlockNavigation = () => {
  if (!pill.setUnlocked(true)) return false;
  elements.shell.classList.add('is-navigation-unlocked');
  return true;
};

const onHomeStateChange = (nextState) => {
  homeState = nextState;
  if (nextState !== HOME_STATES.INTRO_TYPING) unlockNavigation();
  if (shell?.getSnapshot().currentRoute === 'home') {
    scrollController.apply(scrollModeFor('home', homeState));
  }
};

const renderMountError = (route, error, slot) => {
  const main = document.createElement('main');
  main.className = 'site-mount-error';
  main.setAttribute('role', 'alert');
  const heading = document.createElement('h1');
  heading.textContent = `${route} could not be opened.`;
  const message = document.createElement('p');
  message.textContent = error instanceof Error ? error.message : 'Unknown mount error';
  const reload = document.createElement('a');
  reload.href = '/';
  reload.textContent = 'Reload the site';
  main.append(heading, message, reload);
  slot.replaceChildren(main);
};

shell = createSiteShell({
  slots: elements.slots,
  onMountError: renderMountError,
  factories: {
    home(slot) {
      const controller = mountHome(slot, { onStateChange: onHomeStateChange });
      if (import.meta.env.DEV) window.__homeApp = controller;
      return controller;
    },
    works(slot) {
      const controller = createWorksPage(slot, { mode: 'embedded' });
      if (import.meta.env.DEV) window.__worksApp = controller;
      return controller;
    },
    system(slot) {
      return mountSystemPage(slot, {
        onNavigate(route) {
          router.navigate(route);
        },
      });
    },
  },
});

const onRouteChange = (route) => {
  if (route !== 'home') unlockNavigation();
  shell.activate(route);
  pill.setRoute(route);
  elements.shell.dataset.siteRoute = route;
  elements.announcer.textContent = `${SITE_ROUTES.find((item) => item.id === route).label} page`;
  scrollController.apply(scrollModeFor(route, homeState));
};

router = createSiteRouter({ onRouteChange });

const onNavigationIntent = (event) => {
  const route = event.detail?.route ?? event.detail?.target;
  if (route === 'home' || route === 'works' || route === 'system') router.navigate(route);
};

document.addEventListener('home:navigation-intent', onNavigationIntent);
document.addEventListener('site:navigation-intent', onNavigationIntent);
router.start();

const siteApp = {
  navigate: (route) => router.navigate(route),
  getSnapshot() {
    return {
      router: router.getSnapshot(),
      shell: shell.getSnapshot(),
      pill: pill.getSnapshot(),
      homeState,
      system: shell.getController('system')?.getSnapshot?.() ?? null,
    };
  },
  destroy() {
    document.removeEventListener('home:navigation-intent', onNavigationIntent);
    document.removeEventListener('site:navigation-intent', onNavigationIntent);
    router.destroy();
    pill.destroy();
    scrollController.destroy();
    shell.destroy();
  },
};

if (import.meta.env.DEV) window.__siteApp = siteApp;
window.addEventListener('pagehide', () => siteApp.destroy(), { once: true });
```

In the same atomic task, update `src/works/works.js` so the persistent embedded page does not leave a body class behind or reload the document. Replace the initial body class write with:

```js
  const documentClassTarget = mode === 'standalone' ? documentRef.body : root;
  documentClassTarget.classList.add('works-document');
```

Replace the Home link setup with:

```js
  const homeLink = node(documentRef, 'a', 'works-masthead__home', '← Learning OS');
  homeLink.href = '/';
  if (mode === 'embedded') homeLink.dataset.siteRoute = 'home';
```

After rendering, register:

```js
  const onHomeClick = (event) => {
    if (mode !== 'embedded') return;
    event.preventDefault();
    homeLink.dispatchEvent(new CustomEvent('site:navigation-intent', {
      bubbles: true,
      detail: { route: 'home' },
    }));
  };
  homeLink.addEventListener('click', onHomeClick);
```

Replace its `destroy()` method with:

```js
    destroy() {
      homeLink.removeEventListener('click', onHomeClick);
      root.replaceChildren();
      documentClassTarget.classList.remove('works-document');
    },
```

Delete the obsolete files now that the production entry no longer imports them:

```text
src/site/hash-works-bridge.js
tests/unit/hash-works-bridge.test.js
```

- [ ] **Step 5: Update the embedded Works E2E expectation**

In `tests/e2e/works.spec.js`, keep all existing standalone expectations. Update the embedded masthead test so it also proves the same Home controller survives a Works round trip:

```js
test('returns to the persistent Home from embedded Works and to / from standalone Works', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.locator('[data-site-route="works"]').click();
  await page.locator('.works-masthead__home').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId('home-experience')).toBeVisible();

  await page.goto('/works.html');
  await expect(page.locator('.works-masthead__home')).toHaveAttribute('href', '/');
});
```

Replace the old test with this exact test; do not duplicate it.

- [ ] **Step 6: Run Unit, integrated E2E, Home, Works, and Canvas regressions**

```powershell
npx.cmd vitest run tests/unit/site-router.test.js tests/unit/site-shell.test.js tests/unit/system-page.test.js tests/unit/pill-navigation.test.js tests/unit/scroll-policy.test.js tests/unit/iframe-bridge.test.js tests/unit/canvas-embed-bridge.test.js tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/home-loop.test.js
npx.cmd playwright test tests/e2e/site-integration.spec.js tests/e2e/works.spec.js tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-exit-loop.spec.js tests/e2e/canvas-shell.spec.js tests/e2e/viewport.spec.js --workers=1
npm.cmd run portfolio:stage-four:check
npm.cmd run build
```

Expected: the integrated route suite passes, existing core page behavior passes, Stage 4 checkers still report 19 entries / 38 core baselines, and build still produces 19 entries.

- [ ] **Step 7: Review and commit the production integration**

```powershell
git diff --check
git diff --stat
git diff -- src/site/main.js src/site/site.css src/site/hash-works-bridge.js src/works/works.js tests/unit/hash-works-bridge.test.js tests/e2e/site-integration.spec.js tests/e2e/works.spec.js
git status --short
git add src/site/main.js src/site/site.css src/works/works.js tests/e2e/site-integration.spec.js tests/e2e/works.spec.js
git rm src/site/hash-works-bridge.js tests/unit/hash-works-bridge.test.js
git commit -m "feat: integrate the Stage Five site shell"
```

Expected: the commit atomically switches production to the new architecture and contains no visual baseline changes or unrelated page refactor.

---

### Task 8: Approve the integrated responsive and visual matrix

**Files:**

- Create: `tests/visual/site-integration.visual.spec.js`
- Create: `tests/visual/site-integration.visual.spec.js-snapshots/*.png` for 7 approved cases
- Modify: `tests/visual/home.visual.spec.js-snapshots/*.png` only where the approved visible Pill changes an existing Home state

**Interfaces:**

- Adds 7 Visual tests; if the inherited total is still 112, the new total is 119.
- Approves only the Pill, Site Shell, System iframe, and required safe-area differences.
- Does not replace standalone Works or Canvas baselines.

- [ ] **Step 1: Create the 7-case integrated visual spec**

Create `tests/visual/site-integration.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

test.skip(
  process.platform !== 'win32',
  'Visual baselines are approved only for bundled Chromium on Windows.',
);

async function ready(page, route, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript(() => localStorage.clear());
  await page.goto(route);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`embedded Works with active Pill at ${viewport.name}`, async ({ page }) => {
    await ready(page, '/#works', viewport);
    await expect(page.getByTestId('works-page')).toBeVisible();
    await expect(page).toHaveScreenshot(`site-works-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}

test('System loading with active Pill at 1440x900', async ({ page }) => {
  let release;
  await page.route('**/infinite-canvas.html?embed=site', async (route) => {
    await new Promise((resolve) => { release = resolve; });
    await route.continue();
  });
  await ready(page, '/#works', { width: 1440, height: 900 });
  await page.evaluate(() => window.__siteApp.navigate('system'));
  await expect(page.locator('[data-system-loading]')).toBeVisible();
  try {
    await expect(page).toHaveScreenshot('site-system-loading-1440x900.png', {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  } finally {
    release?.();
  }
});

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`System Canvas with active Pill at ${viewport.name}`, async ({ page }) => {
    await ready(page, '/#system', viewport);
    await expect(page.frameLocator('[data-system-frame]').getByTestId('canvas-viewport')).toBeVisible();
    await page.frameLocator('[data-system-frame]').locator('[data-zoom-label]').evaluate(async () => {
      await document.fonts.ready;
    });
    await expect(page).toHaveScreenshot(`site-system-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}
```

- [ ] **Step 2: Capture and review approved visual changes**

```powershell
npx.cmd playwright test tests/visual/site-integration.visual.spec.js --update-snapshots --workers=1
npx.cmd playwright test tests/visual/home.visual.spec.js --update-snapshots --workers=1
```

Review at original size:

- all 7 new Site screenshots;
- every changed existing Home screenshot;
- `home-macbook-*` Intro Typing screenshots must remain unchanged because the Pill is hidden;
- changed Home screenshots may differ only by the approved Pill, its safe-area spacing, and necessary Exit/Goodbye control avoidance;
- standalone Works and Canvas screenshots must not be updated in this step.

If Token, Home, Works, or Canvas content shifts beyond the approved integration surfaces, fix the CSS and recapture instead of accepting the drift.

- [ ] **Step 3: Run the complete visual suite and Canvas performance**

```powershell
npm.cmd run test:visual
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
```

Expected: inherited Visual count plus 7 passes; if the launch baseline remained 112, exactly 119 Visual tests pass. Canvas performance remains within the existing approved gate.

- [ ] **Step 4: Review and commit the visual approval**

```powershell
git diff --check
git diff --stat
git diff -- tests/visual/site-integration.visual.spec.js
git status --short
git add tests/visual/site-integration.visual.spec.js tests/visual/site-integration.visual.spec.js-snapshots tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve Stage Five integrated visuals"
```

Expected: the commit contains the 7 new baselines and only the approved Home baseline updates. Standalone Works and Canvas baselines remain unchanged. If visual review exposes a product defect, return to the owning Task 6 or Task 7 code change, rerun its focused gate, and amend that task before approving baselines.

---

### Task 9: Run the final Stage 5 gate and create the personalization handoff

**Files:**

- Create: `docs/learning/personalization-start.md`
- Create: `docs/superpowers/plans/2026-07-17-stage-five-site-integration-verification.md`
- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md` through `scripts/sync-agent-rules.ps1`
- Verify only: all source, route, test, visual, audit, and build files

**Interfaces:**

- Produces the final Stage 5 reference-integration evidence commit.
- Produces an inactive, documented personalization override starting point.
- Adds no new product behavior after Task 7.

- [ ] **Step 1: Write the exact personalization guide**

Create `docs/learning/personalization-start.md`:

```markdown
# Personalization Starting Point

The Stage 5 reference integration is the stable learning baseline. Personal work begins only after this branch is reviewed and merged to `main`, then `feature/personal-design` is created from that merged commit.

## Safe sequence

1. Edit only `src/styles/tokens.personal.css` and compare the same interactions under a new palette.
2. Replace generic written content without changing layout or route behavior.
3. Replace project-owned placeholder images and stickers with original personal assets.
4. Change the display, body, and monospace font variables together with visual regression.
5. Adjust card, window, icon, and Canvas template language one subsystem at a time.
6. Change information architecture only after content and visual layers are stable.

## Reference boundary

- Do not edit `src/styles/tokens.css` for personal preferences.
- Do not fork the Home state machine, Site Router, window manager, or Canvas engine for visual-only changes.
- Keep `/`, `/#works`, `/#system`, `/works.html`, and `/infinite-canvas.html` operational while personalizing.
- Preserve keyboard, touch, reduced-motion, responsive, and performance contracts.
- Add original content and assets only; do not copy another person's private writing, portraits, logos, or brand materials.

## First personal commit

The first commit on `feature/personal-design` should modify only `src/styles/tokens.personal.css` and its approved visual baselines. This isolates brand-layer learning from product behavior.
```

- [ ] **Step 2: Run Stage 4 compatibility and Stage 5 focused checks**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd run portfolio:stage-four:report
npm.cmd run portfolio:stage-four:check
npx.cmd vitest run tests/unit/stage-five-tokens.test.js tests/unit/site-router.test.js tests/unit/site-shell.test.js tests/unit/system-page.test.js tests/unit/pill-navigation.test.js tests/unit/scroll-policy.test.js tests/unit/iframe-bridge.test.js tests/unit/canvas-embed-bridge.test.js
npx.cmd playwright test tests/e2e/site-integration.spec.js --workers=1
npx.cmd playwright test tests/visual/site-integration.visual.spec.js --workers=1
```

Expected: inventory and Stage 4 checkers pass with 17 routes, 19 entries, and 38 core baselines; all Stage 5 focused Unit tests, 16 integrated E2E tests, and 7 integrated Visual tests pass.

- [ ] **Step 3: Run the complete Unit gate**

```powershell
npm.cmd test
```

Expected when the inherited baseline remains unchanged: 40 Unit files and 243 tests pass. The calculation is inherited 33 / 218, eight new Unit files containing 27 tests, removal of the six-test bridge file, and four new lifecycle tests added to existing files. Record the literal output and duration in Verification.

- [ ] **Step 4: Run complete E2E and Canvas performance**

```powershell
npx.cmd playwright test tests/e2e --grep-invert @performance --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
```

Expected when the inherited baseline remains unchanged: 296 non-performance E2E tests and 1 Canvas performance test pass. Record literal counts, durations, elapsed Canvas interaction time, mutation count, and maximum long task.

- [ ] **Step 5: Run the complete visual gate**

```powershell
npm.cmd run test:visual
```

Expected when the inherited baseline remains unchanged: 119 Visual tests pass. Confirm all 7 new Site snapshots are committed, Home Intro Typing baselines remain unchanged, approved Home states include the Pill, and no standalone Works/Canvas baseline changed without cause.

- [ ] **Step 6: Run production build and dist audits**

```powershell
npm.cmd run build
node scripts/check-stage-four-entries.mjs --dist
$htmlCount = (Get-ChildItem dist -Recurse -Filter *.html).Count
if ($htmlCount -ne 19) { throw "Expected 19 built HTML entries, found $htmlCount" }
```

Expected: Vite build passes, dist audit passes, and exactly 19 HTML files exist. `/#system` remains a Hash route served by `index.html`, not a twentieth entry.

- [ ] **Step 7: Run final scope, security, and lifecycle audits**

```powershell
$base = git merge-base HEAD main
git diff --name-only $base HEAD
git diff --check $base HEAD
rg -n "hiesther\.me|Esther|eval\(|new Function|fetch\(|https?://" src/site src/canvas/embed-bridge.js src/styles/tokens*.css docs/learning/personalization-start.md
rg -n "React|Vue|createRouter|redux|zustand|canonical|application/ld\+json" src/site src/canvas/embed-bridge.js
rg -n "postMessage" src/site/iframe-bridge.js src/canvas/embed-bridge.js
git status --short
```

Expected:

- changed paths are limited to the approved Stage 5 integration scope;
- no copied reference-domain or personal-brand content appears;
- no framework/router/state dependency appears;
- the only `postMessage` payload is the same-origin allowlisted Works intent;
- no unrelated work is staged or modified.

- [ ] **Step 8: Update the authoritative project scope and synchronize rules**

In `CLAUDE.md`, replace the line that forbids beginning Stage 5 with these exact completion statements:

```markdown
- Stage 5 is complete: `/`, `/#works`, and `/#system` form one persistent integrated experience with accessible Pill Navigation, lazy state-preserving Infinite Canvas iframe loading, shared foundational tokens, responsive and reduced-motion behavior, and complete regression verification.
- The five-stage Learning Rebuild reference version is complete. Do not begin personal content, asset, brand, or information-architecture changes on `main`; create `feature/personal-design` from the user-approved merged Stage 5 commit.
```

Preserve every prior Stage 3 and Stage 4 completion statement. Run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ after Stage 5' }
```

- [ ] **Step 9: Write the literal Verification document**

Create `docs/superpowers/plans/2026-07-17-stage-five-site-integration-verification.md` with these exact sections:

```markdown
# Stage Five Site Integration Verification

## Scope and launch baseline

## Route and persistent lifecycle result

## Pill Navigation and scroll-policy result

## System iframe and Canvas embed result

## Token and personalization-boundary result

## Responsive and reduced-motion result

## Unit result

## E2E and Canvas performance result

## Visual regression result

## Stage 4 compatibility and production build result

## Content, security, and scope policy

## Git evidence

## Remaining risks
```

Populate every section with literal command output from this task. The document must explicitly contain:

- the literal implementation base commit and final child commit;
- `feature/site-integration` and the worktree path;
- all three canonical main routes;
- 19 source/Vite/dist entries and 17 `implemented + matched` routes;
- Home/Works/System mount-once evidence;
- one System iframe request and preserved iframe identity/state;
- same-origin Works-only message validation;
- Pill visibility, active, touch, focus, and scroll-policy results;
- 1440×900, 1280×720, 390×844, and 844×390 results;
- literal Unit, E2E, performance, Visual, and build totals/durations;
- the seven new Site visual baselines and approved Home baseline updates;
- task commit hashes and subjects;
- identical CLAUDE.md / AGENTS.md hashes;
- no `main` merge and no `feature/personal-design` branch creation.

Do not include `TBD`, `TODO`, `record later`, estimated counts, or unverified claims.

- [ ] **Step 10: Final review and Verification commit**

```powershell
rg -n 'TBD|TODO|record later|not-recorded|not-created|unknown later|fill in' docs/learning/personalization-start.md docs/superpowers/plans/2026-07-17-stage-five-site-integration-verification.md
git diff --check
git diff --stat
git diff -- CLAUDE.md AGENTS.md docs/learning/personalization-start.md docs/superpowers/plans/2026-07-17-stage-five-site-integration-verification.md
git status --short
git add CLAUDE.md AGENTS.md docs/learning/personalization-start.md docs/superpowers/plans/2026-07-17-stage-five-site-integration-verification.md
git commit -m "docs: verify stage five completion"
git status --short --branch
```

Expected: the placeholder scan has no matches, the worktree is clean, and the final branch contains complete literal evidence. Stop and report the preview command; do not merge `main` and do not create the personal branch.

---

## Completion Checklist

- [ ] Implementation started from the approved latest `main` and the inherited gate passed.
- [ ] `/`, `/#works`, and `/#system` are the only main Hash routes.
- [ ] `/#home` and unknown hashes normalize to `/` without adding history.
- [ ] Home, Works, and System mount only when first needed and are retained afterward.
- [ ] Hidden Home global input, Exit listeners, and Stars rAF are suspended.
- [ ] Pill unlock, active, focus, touch, and safe-area behavior pass.
- [ ] Home, Works, and System scroll policies pass.
- [ ] System loads exactly one Canvas iframe on first activation.
- [ ] System iframe identity and Canvas state persist across route changes.
- [ ] Canvas embedded Back to Works uses the restricted same-origin message path.
- [ ] Standalone Works, Canvas, and all Stage 4 detail entries remain operational.
- [ ] Shared tokens and the empty personal override layer are committed.
- [ ] 1440×900, 1280×720, 390×844, and 844×390 have no uncontrolled overflow.
- [ ] Reduced Motion remains fully reachable.
- [ ] All inherited Visual tests remain in the suite; 7 Site visuals are added and approved Home changes are reviewed.
- [ ] Full Unit, E2E, Canvas Performance, Visual, inventory, Stage 4 checks, and build pass.
- [ ] Verification, personalization guide, and synchronized rule files are committed.
- [ ] The worktree is clean.
- [ ] `main` was not merged and `feature/personal-design` was not created.
