# OS Home Second Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the Learning OS home from launch progress through a precise MacBook zoom into a responsive desktop shell with selectable, draggable icons and single-shot open intents.

**Architecture:** Keep `home.js` as the only home-state coordinator. Put zoom measurement and lifecycle in `zoom-transition.js`, desktop rendering and clock lifecycle in `desktop.js`, and pointer/icon behavior in `desktop-icons.js`; modules communicate through callbacks and bubbling intent events instead of a shared store.

**Tech Stack:** Vanilla JavaScript ES modules, Vite, CSS transforms/transitions, Vitest, Playwright, Playwright screenshot assertions.

---

## File map

### Create

- `src/home/zoom-transition.js`: zoom geometry, interpolation, DOM transition lifecycle, Resize recalculation, inspection seek, and cleanup.
- `src/home/desktop.js`: desktop data, menubar, clock, static stars/stickers, icon markup, window-layer mount point, and lifecycle.
- `src/home/desktop-icons.js`: drag math, selection, pointer capture, responsive constraints, and open-intent dispatch.
- `tests/unit/zoom-transition.test.js`: scale, translate, interpolation, fresh measurement, and transition idempotence.
- `tests/unit/desktop-icons.test.js`: 4px threshold and position constraints.
- `tests/e2e/home-desktop.spec.js`: zoom, desktop, icon, mobile, reduced-motion, overflow, and console acceptance.
- Six Windows Chromium snapshot files under `tests/visual/home.visual.spec.js-snapshots/`.

### Modify

- `src/home/home.js`: add states/events, render transition hosts, listen for completion events, coordinate zoom and desktop lifecycles, and expose inspection methods.
- `src/home/home.css`: add zoom, overlay, desktop, icon, selected/dragging, and responsive styles.
- `tests/unit/home-state.test.js`: cover new legal and illegal transitions.
- `tests/e2e/home-intro.spec.js`: update first-batch terminal assertions that previously stopped at launch completion.
- `tests/visual/home.visual.spec.js`: add deterministic zoom and desktop scenarios.
- `CLAUDE.md` and generated `AGENTS.md`: change planning scope to approved implementation scope only after user approval.

### Must not change

- `src/canvas/**`
- `src/main.js`
- `src/styles/canvas.css`
- Existing Canvas snapshot files
- Any window manager, router, Works, exit-scroll, Goodbye, or looping module

---

### Task 1: Specify the extended state machine and zoom geometry

**Files:**

- Modify: `tests/unit/home-state.test.js`
- Create: `tests/unit/zoom-transition.test.js`
- Modify: `src/home/home.js`
- Create: `src/home/zoom-transition.js`

- [ ] **Step 0: Mark the approved implementation scope in the authoritative rules**

After the user approves this specification and plan, change `The active planning scope` in `CLAUDE.md` to `The active implementation scope`, keep the same second-batch scope and exclusions, then run:

```powershell
.\scripts\sync-agent-rules.ps1
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

Expected: the hashes match. Stage these two rule files with the Task 1 commit; never edit `AGENTS.md` directly.

- [ ] **Step 1: Add failing state-transition tests**

Append inside the `home state` describe block:

```js
it('allows launch completion and zoom completion only in order', () => {
  expect(transitionHomeState(HOME_STATES.LAUNCHING, HOME_EVENTS.LAUNCH_COMPLETE)).toBe(
    HOME_STATES.ZOOMING_IN,
  );
  expect(transitionHomeState(HOME_STATES.ZOOMING_IN, HOME_EVENTS.ZOOM_COMPLETE)).toBe(
    HOME_STATES.DESKTOP,
  );
  expect(transitionHomeState(HOME_STATES.INTRO_READY, HOME_EVENTS.LAUNCH_COMPLETE)).toBe(
    HOME_STATES.INTRO_READY,
  );
  expect(transitionHomeState(HOME_STATES.LAUNCHING, HOME_EVENTS.ZOOM_COMPLETE)).toBe(
    HOME_STATES.LAUNCHING,
  );
});

it('ignores repeated completion events', () => {
  expect(transitionHomeState(HOME_STATES.ZOOMING_IN, HOME_EVENTS.LAUNCH_COMPLETE)).toBe(
    HOME_STATES.ZOOMING_IN,
  );
  expect(transitionHomeState(HOME_STATES.DESKTOP, HOME_EVENTS.ZOOM_COMPLETE)).toBe(
    HOME_STATES.DESKTOP,
  );
});
```

- [ ] **Step 2: Add failing geometry tests**

Create `tests/unit/zoom-transition.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import {
  calculateZoomGeometry,
  interpolateZoomGeometry,
  measureZoomGeometry,
} from '../../src/home/zoom-transition.js';

describe('zoom geometry', () => {
  it('uses the scale that covers both viewport axes', () => {
    const result = calculateZoomGeometry({
      screenRect: { left: 100, top: 80, width: 400, height: 200 },
      wrapperRect: { left: 50, top: 30, width: 500, height: 300 },
      viewportWidth: 1000,
      viewportHeight: 600,
    });
    expect(result).toEqual({ scale: 3, translateX: 200, translateY: 120 });
  });

  it('accounts for a screen center offset from the wrapper center', () => {
    const result = calculateZoomGeometry({
      screenRect: { left: 120, top: 70, width: 400, height: 200 },
      wrapperRect: { left: 50, top: 30, width: 500, height: 300 },
      viewportWidth: 1000,
      viewportHeight: 600,
    });
    expect(result.scale).toBe(3);
    expect(result.translateX).toBe(140);
    expect(result.translateY).toBe(150);
  });

  it('interpolates a stable midpoint and clamps progress', () => {
    const geometry = { scale: 3, translateX: 200, translateY: 120 };
    expect(interpolateZoomGeometry(geometry, 0.5)).toEqual({
      scale: 2,
      translateX: 100,
      translateY: 60,
      progress: 0.5,
    });
    expect(interpolateZoomGeometry(geometry, 2).progress).toBe(1);
  });

  it('reads fresh rects after Resize instead of caching geometry', () => {
    const screen = { getBoundingClientRect: vi.fn() };
    const wrapper = { getBoundingClientRect: vi.fn() };
    const viewport = { innerWidth: 1000, innerHeight: 600 };
    wrapper.getBoundingClientRect.mockReturnValue({ left: 0, top: 0, width: 500, height: 300 });
    screen.getBoundingClientRect
      .mockReturnValueOnce({ left: 50, top: 50, width: 400, height: 200 })
      .mockReturnValueOnce({ left: 40, top: 40, width: 500, height: 250 });
    expect(measureZoomGeometry({ screen, wrapper, viewport }).scale).toBe(3);
    expect(measureZoomGeometry({ screen, wrapper, viewport }).scale).toBe(2.4);
    expect(screen.getBoundingClientRect).toHaveBeenCalledTimes(2);
  });
});
```

- [ ] **Step 3: Run the focused tests and verify failure**

Run:

```powershell
npx vitest run tests/unit/home-state.test.js tests/unit/zoom-transition.test.js
```

Expected: FAIL because the new states/events and zoom module do not exist.

- [ ] **Step 4: Implement the state constants and pure geometry**

Extend the constants in `src/home/home.js`:

```js
export const HOME_STATES = Object.freeze({
  INTRO_TYPING: 'introTyping',
  INTRO_READY: 'introReady',
  LAUNCHING: 'launching',
  ZOOMING_IN: 'zoomingIn',
  DESKTOP: 'desktop',
});

export const HOME_EVENTS = Object.freeze({
  SKIP_INTRO: 'SKIP_INTRO',
  INTRO_COMPLETE: 'INTRO_COMPLETE',
  LAUNCH: 'LAUNCH',
  LAUNCH_COMPLETE: 'LAUNCH_COMPLETE',
  ZOOM_COMPLETE: 'ZOOM_COMPLETE',
});
```

Add these branches before the final `return state`:

```js
if (state === HOME_STATES.LAUNCHING && event === HOME_EVENTS.LAUNCH_COMPLETE) {
  return HOME_STATES.ZOOMING_IN;
}
if (state === HOME_STATES.ZOOMING_IN && event === HOME_EVENTS.ZOOM_COMPLETE) {
  return HOME_STATES.DESKTOP;
}
```

Create `src/home/zoom-transition.js` with:

```js
export function calculateZoomGeometry({
  screenRect,
  wrapperRect,
  viewportWidth,
  viewportHeight,
}) {
  const scale = Math.max(
    viewportWidth / screenRect.width,
    viewportHeight / screenRect.height,
  );
  const screenCenterX = screenRect.left + screenRect.width / 2;
  const screenCenterY = screenRect.top + screenRect.height / 2;
  const wrapperCenterX = wrapperRect.left + wrapperRect.width / 2;
  const wrapperCenterY = wrapperRect.top + wrapperRect.height / 2;
  const scaledScreenCenterX = wrapperCenterX + (screenCenterX - wrapperCenterX) * scale;
  const scaledScreenCenterY = wrapperCenterY + (screenCenterY - wrapperCenterY) * scale;
  return {
    scale,
    translateX: viewportWidth / 2 - scaledScreenCenterX,
    translateY: viewportHeight / 2 - scaledScreenCenterY,
  };
}

export function interpolateZoomGeometry(geometry, progress) {
  const clamped = Math.min(1, Math.max(0, progress));
  return {
    scale: 1 + (geometry.scale - 1) * clamped,
    translateX: geometry.translateX * clamped,
    translateY: geometry.translateY * clamped,
    progress: clamped,
  };
}

export function measureZoomGeometry({ screen, wrapper, viewport = window }) {
  return calculateZoomGeometry({
    screenRect: screen.getBoundingClientRect(),
    wrapperRect: wrapper.getBoundingClientRect(),
    viewportWidth: viewport.innerWidth,
    viewportHeight: viewport.innerHeight,
  });
}
```

- [ ] **Step 5: Run tests, inspect the diff, and commit**

Run:

```powershell
npx vitest run tests/unit/home-state.test.js tests/unit/zoom-transition.test.js
npm test
git diff --check
git diff -- src/home/home.js src/home/zoom-transition.js tests/unit
```

Expected: focused and full unit suites PASS; only state and zoom-geometry files changed.

Commit:

```powershell
git add CLAUDE.md AGENTS.md src/home/home.js src/home/zoom-transition.js tests/unit/home-state.test.js tests/unit/zoom-transition.test.js
git commit -m "test: specify home zoom geometry and states"
```

---

### Task 2: Add the guarded MacBook zoom transition

**Files:**

- Modify: `src/home/zoom-transition.js`
- Modify: `src/home/home.js`
- Modify: `src/home/home.css`
- Modify: `tests/unit/zoom-transition.test.js`
- Create: `tests/e2e/home-desktop.spec.js`

- [ ] **Step 1: Add a failing transition-idempotence unit test**

Replace the zoom-module import from Task 1 with this import, then append the test:

```js
import {
  calculateZoomGeometry,
  createZoomTransition,
  interpolateZoomGeometry,
  measureZoomGeometry,
} from '../../src/home/zoom-transition.js';

it('starts once and recalculates the target after Resize', () => {
  const listeners = new Map();
  const viewport = {
    innerWidth: 1000,
    innerHeight: 600,
    addEventListener: vi.fn((name, handler) => listeners.set(name, handler)),
    removeEventListener: vi.fn(),
    requestAnimationFrame: (handler) => { handler(); return 1; },
    cancelAnimationFrame: vi.fn(),
    setTimeout: vi.fn(() => 1),
    clearTimeout: vi.fn(),
  };
  const style = { setProperty: vi.fn(), removeProperty: vi.fn() };
  const classes = { add: vi.fn(), remove: vi.fn() };
  const wrapper = {
    style,
    getBoundingClientRect: vi.fn(() => ({ left: 0, top: 0, width: 500, height: 300 })),
  };
  const screen = {
    getBoundingClientRect: vi.fn(() => ({ left: 50, top: 50, width: 400, height: 200 })),
  };
  const transition = createZoomTransition({
    root: { classList: classes, style },
    wrapper,
    screen,
    viewport,
    onCovered: vi.fn(),
    onComplete: vi.fn(),
  });
  expect(transition.start()).toBe(true);
  expect(transition.start()).toBe(false);
  viewport.innerWidth = 800;
  listeners.get('resize')();
  expect(screen.getBoundingClientRect).toHaveBeenCalledTimes(2);
});
```

- [ ] **Step 2: Add failing E2E coverage for the launch-to-zoom handoff**

Create `tests/e2e/home-desktop.spec.js` with:

```js
import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

async function launchHome(page) {
  await page.clock.install();
  await openFreshHome(page);
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
}

test('starts one Zoom only after all twelve progress cells complete', async ({ page }) => {
  await launchHome(page);
  await page.clock.runFor(959);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'launching');
  await page.clock.runFor(1);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'zoomingIn');
  await page.evaluate(() => {
    const app = document.querySelector('[data-testid="home-experience"]');
    app.dispatchEvent(new CustomEvent('home:launch-complete', { bubbles: true }));
    app.dispatchEvent(new CustomEvent('home:launch-complete', { bubbles: true }));
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'zoomingIn');
  await expect(page.locator('[data-zoom-overlay]')).toHaveCount(1);
});

test('reaches desktop after the Zoom completes', async ({ page }) => {
  await launchHome(page);
  await page.clock.runFor(2760);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'desktop');
  await expect(page.locator('[data-home-hero]')).toBeHidden();
  await expect(page.locator('[data-desktop-host]')).toBeVisible();
});
```

- [ ] **Step 3: Run the focused tests and verify failure**

Run:

```powershell
npx vitest run tests/unit/zoom-transition.test.js tests/unit/home-state.test.js
npx playwright test tests/e2e/home-desktop.spec.js --workers=1
```

Expected: unit test FAILS because `createZoomTransition` is absent; E2E remains in `launching`.

- [ ] **Step 4: Implement the Zoom controller**

Add to `src/home/zoom-transition.js`:

```js
export function createZoomTransition({
  root,
  wrapper,
  screen,
  viewport = window,
  reducedMotion = false,
  onCovered,
  onComplete,
}) {
  let started = false;
  let covered = false;
  let completed = false;
  let geometry = null;
  let inspectionProgress = null;
  let resizeFrame = null;
  const timers = new Set();
  const coverMs = reducedMotion ? 60 : 1500;
  const completeMs = reducedMotion ? 120 : 1800;

  const applyTarget = () => {
    geometry = measureZoomGeometry({ screen, wrapper, viewport });
    root.style.setProperty('--zoom-x', `${geometry.translateX}px`);
    root.style.setProperty('--zoom-y', `${geometry.translateY}px`);
    root.style.setProperty('--zoom-scale', String(geometry.scale));
  };
  const applyInspection = () => {
    const value = interpolateZoomGeometry(geometry, inspectionProgress);
    const overlayProgress = Math.max(0, (value.progress - 0.65) / 0.35);
    wrapper.style.transform = `translate(${value.translateX}px, ${value.translateY}px) scale(${value.scale})`;
    root.style.setProperty('--zoom-inspection-progress', String(value.progress));
    root.style.setProperty('--zoom-terminal-opacity', String(1 - value.progress));
    root.style.setProperty('--zoom-terminal-blur', `${5 * value.progress}px`);
    root.style.setProperty('--zoom-overlay-opacity', String(overlayProgress));
  };
  const clearTimers = () => {
    timers.forEach((timer) => viewport.clearTimeout(timer));
    timers.clear();
  };
  const cover = () => {
    if (covered) return;
    covered = true;
    root.classList.add('is-desktop-revealed');
    onCovered();
  };
  const complete = () => {
    if (completed) return;
    cover();
    completed = true;
    onComplete();
  };
  const onResize = () => {
    if (resizeFrame !== null) return;
    resizeFrame = viewport.requestAnimationFrame(() => {
      resizeFrame = null;
      applyTarget();
      if (inspectionProgress !== null) applyInspection();
    });
  };
  const schedule = (handler, delay) => {
    const timer = viewport.setTimeout(() => {
      timers.delete(timer);
      handler();
    }, delay);
    timers.add(timer);
  };
  const cleanup = () => {
    clearTimers();
    viewport.removeEventListener('resize', onResize);
    if (resizeFrame !== null) viewport.cancelAnimationFrame(resizeFrame);
    resizeFrame = null;
    wrapper.style.transform = '';
    root.style.removeProperty('--zoom-x');
    root.style.removeProperty('--zoom-y');
    root.style.removeProperty('--zoom-scale');
    root.style.removeProperty('--zoom-inspection-progress');
    root.style.removeProperty('--zoom-terminal-opacity');
    root.style.removeProperty('--zoom-terminal-blur');
    root.style.removeProperty('--zoom-overlay-opacity');
    root.classList.remove('is-zooming', 'is-zoom-running', 'is-zoom-inspection', 'is-desktop-revealed');
  };

  return {
    start() {
      if (started) return false;
      started = true;
      applyTarget();
      root.classList.add('is-zooming');
      viewport.addEventListener('resize', onResize);
      viewport.requestAnimationFrame(() => root.classList.add('is-zoom-running'));
      schedule(cover, coverMs);
      schedule(complete, completeMs);
      return true;
    },
    seek(progress) {
      if (!started) return false;
      clearTimers();
      inspectionProgress = Math.min(1, Math.max(0, progress));
      root.classList.add('is-zoom-inspection');
      applyTarget();
      applyInspection();
      return true;
    },
    finish() {
      if (!started) return false;
      clearTimers();
      complete();
      cleanup();
      return true;
    },
    destroy() {
      cleanup();
    },
  };
}
```

- [ ] **Step 5: Wire completion events and transition hosts in `home.js`**

Import `createZoomTransition`. Wrap the existing eyebrow and MacBook stage in `[data-home-hero]`, add one `[data-zoom-overlay]`, and add one hidden `[data-desktop-host]` inside `.home-experience`. Return `hero`, `screen`, `overlay`, and `desktopHost` from `renderHomeShell`.

Add these controller variables and handlers inside `createHomeApp`:

```js
let zoomTransition = null;

const onLaunchComplete = () => {
  const next = transitionHomeState(state, HOME_EVENTS.LAUNCH_COMPLETE);
  if (next === state) return false;
  setState(next);
  zoomTransition = createZoomTransition({
    root: elements.app,
    wrapper: elements.macbook,
    screen: elements.screen,
    reducedMotion,
    onCovered() {
      elements.hero.hidden = true;
      elements.desktopHost.hidden = false;
    },
    onComplete() {
      elements.app.dispatchEvent(new CustomEvent('home:zoom-complete', { bubbles: true }));
    },
  });
  return zoomTransition.start();
};

const onZoomComplete = () => {
  const next = transitionHomeState(state, HOME_EVENTS.ZOOM_COMPLETE);
  if (next === state) return false;
  setState(next);
  zoomTransition?.destroy();
  return true;
};
```

Keep the existing progress callback as the sole dispatch site for `home:launch-complete`. Register both completion listeners on `elements.app`, remove them in `destroy()`, and add:

```js
seekZoom: (progress) => zoomTransition?.seek(progress) ?? false,
finishZoom: () => zoomTransition?.finish() ?? false,
```

to the returned development inspection API.

- [ ] **Step 6: Add the Zoom CSS**

Replace the existing `.home-experience` layout rule with the first two rules below, move the mobile padding override from `.home-experience` to `.home-hero`, and add the remaining focused rules:

```css
.home-experience { position: relative; min-height: 100svh; overflow: hidden; }
.home-hero { min-height: 100svh; display: grid; grid-template-rows: auto 1fr; gap: 1rem; padding: clamp(1rem, 3vw, 2.5rem); }
.macbook { transform-origin: 50% 50%; will-change: transform; }
.zoom-overlay { position: fixed; inset: 0; z-index: 40; pointer-events: none; opacity: 0; background: #1768e5; }
.desktop-host { position: fixed; inset: 0; z-index: 10; background: #1768e5; }
.home-experience.is-zooming .macbook { transition: transform 1500ms cubic-bezier(.7, 0, .2, 1); }
.home-experience.is-zoom-running .macbook { transform: translate(var(--zoom-x), var(--zoom-y)) scale(var(--zoom-scale)); }
.home-experience.is-zooming .terminal { transition: opacity 1050ms ease, filter 1050ms ease, transform 1050ms ease; }
.home-experience.is-zoom-running .terminal { opacity: 0; filter: blur(5px); transform: scale(1.035); }
.home-experience.is-zooming .zoom-overlay { transition: opacity 300ms ease 1200ms; }
.home-experience.is-zoom-running .zoom-overlay { opacity: 1; }
.home-experience.is-zooming.is-desktop-revealed .zoom-overlay { opacity: 0; transition-delay: 0ms; }
.home-experience.is-zoom-inspection .macbook,
.home-experience.is-zoom-inspection .terminal,
.home-experience.is-zoom-inspection .zoom-overlay { transition: none; }
.home-experience.is-zoom-inspection .terminal { opacity: var(--zoom-terminal-opacity); filter: blur(var(--zoom-terminal-blur)); }
.home-experience.is-zoom-inspection .zoom-overlay { opacity: var(--zoom-overlay-opacity); }
@media (prefers-reduced-motion: reduce) {
  .home-experience.is-zooming .macbook { transition: none; }
  .home-experience.is-zooming .terminal,
  .home-experience.is-zooming .zoom-overlay { transition-duration: 60ms !important; transition-delay: 0ms !important; }
  .home-experience.is-zoom-running .macbook { transform: none; }
}
```

- [ ] **Step 7: Run focused tests, repeat the handoff, review, and commit**

Run:

```powershell
npx vitest run tests/unit/home-state.test.js tests/unit/zoom-transition.test.js
1..3 | ForEach-Object { npx playwright test tests/e2e/home-desktop.spec.js --workers=1 }
git diff --check
git diff -- src/home tests/unit tests/e2e/home-desktop.spec.js
```

Expected: all runs PASS; one overlay exists; duplicate completion events do not restart Zoom.

Commit:

```powershell
git add src/home tests/unit/zoom-transition.test.js tests/e2e/home-desktop.spec.js
git commit -m "feat: add guarded macbook zoom transition"
```

**Inline checkpoint 1:** Report the commit, focused tests, three-run result, measured 1440×900 target geometry, and any plan deviation. Do not continue if the state order or Resize recalculation is unstable.

---

### Task 3: Build the responsive OS desktop shell

**Files:**

- Create: `src/home/desktop.js`
- Modify: `src/home/home.js`
- Modify: `src/home/home.css`
- Modify: `tests/e2e/home-desktop.spec.js`

- [ ] **Step 1: Add failing desktop-shell E2E assertions**

Append a test that launches and advances 2760ms, then asserts:

```js
await expect(page.getByRole('banner', { name: 'Learning OS menu bar' })).toBeVisible();
await expect(page.getByTestId('desktop-surface')).toBeVisible();
await expect(page.getByTestId('desktop-clock')).not.toHaveText('');
await expect(page.locator('[data-desktop-icon]')).toHaveCount(4);
await expect(page.locator('[data-desktop-star]')).toHaveCount(18);
await expect(page.locator('[data-desktop-sticker]')).toHaveCount(2);
await expect(page.locator('[data-window-layer]')).toBeEmpty();
```

- [ ] **Step 2: Run the desktop E2E and verify failure**

Run:

```powershell
npx playwright test tests/e2e/home-desktop.spec.js --workers=1
```

Expected: FAIL because the desktop host is empty.

- [ ] **Step 3: Create `desktop.js`**

Create `src/home/desktop.js` with the fixed data and renderer below. Keep the icon tile glyphs generic and CSS-rendered; they are not third-party assets.

```js
export const DESKTOP_ICONS = Object.freeze([
  { id: 'learning-notes', label: 'Learning Notes', kind: 'file', icon: 'NT', position: { right: 24, top: 34, mobileRight: 100, mobileTop: 26 }, windowTemplateId: 'learning-notes' },
  { id: 'project-library', label: 'Project Library', kind: 'folder', icon: 'PL', position: { right: 24, top: 146, mobileRight: 14, mobileTop: 26 }, windowTemplateId: 'project-library' },
  { id: 'canvas-lab', label: 'Canvas Lab', kind: 'app', icon: '∞', position: { right: 24, top: 258, mobileRight: 100, mobileTop: 124 }, resourceUrl: '/infinite-canvas.html' },
  { id: 'reading-list', label: 'Reading List', kind: 'file', icon: 'RL', position: { right: 24, top: 370, mobileRight: 14, mobileTop: 124 }, windowTemplateId: 'reading-list' },
]);

export const DESKTOP_STARS = Object.freeze([
  [7, 12, 2, .55], [16, 29, 3, .72], [29, 9, 2, .48], [38, 42, 2, .62],
  [48, 18, 3, .8], [57, 34, 2, .5], [68, 11, 2, .68], [78, 27, 3, .75],
  [89, 8, 2, .5], [10, 61, 3, .7], [22, 79, 2, .52], [34, 57, 2, .66],
  [45, 86, 3, .78], [59, 69, 2, .48], [71, 91, 2, .64], [82, 58, 3, .7],
  [91, 77, 2, .55], [53, 51, 2, .6],
].map(([x, y, size, opacity]) => Object.freeze({ x, y, size, opacity })));

export function formatDesktopClock(date, locale) {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function createDesktop(root, options = {}) {
  const now = options.now ?? (() => new Date());
  const setTimer = options.setTimer ?? window.setTimeout.bind(window);
  const clearTimer = options.clearTimer ?? window.clearTimeout.bind(window);
  const locale = options.locale;
  let clockTimer = null;
  root.innerHTML = `
    <section class="desktop-shell" aria-label="Learning OS desktop">
      <header class="desktop-menubar" role="banner" aria-label="Learning OS menu bar">
        <strong>Learning OS</strong>
        <span class="desktop-menubar__workspace">Study Workspace</span>
        <time data-testid="desktop-clock"></time>
      </header>
      <div class="desktop-surface" data-testid="desktop-surface">
        <div class="desktop-stars" aria-hidden="true">
          ${DESKTOP_STARS.map((star) => `
            <i data-desktop-star style="--star-x:${star.x}%;--star-y:${star.y}%;--star-size:${star.size}px;--star-opacity:${star.opacity}"></i>
          `).join('')}
        </div>
        <div class="desktop-sticker desktop-sticker--note" data-desktop-sticker aria-hidden="true">build / test / learn</div>
        <div class="desktop-sticker desktop-sticker--grid" data-desktop-sticker aria-hidden="true"></div>
        <div class="desktop-icons" aria-label="Desktop items">
          ${DESKTOP_ICONS.map((item) => `
            <button
              class="desktop-icon desktop-icon--${item.kind}"
              type="button"
              aria-pressed="false"
              data-desktop-icon="${item.id}"
              style="--icon-right:${item.position.right}px;--icon-top:${item.position.top}px;--icon-mobile-right:${item.position.mobileRight}px;--icon-mobile-top:${item.position.mobileTop}px"
            >
              <span class="desktop-icon__tile" aria-hidden="true">${item.icon}</span>
              <span class="desktop-icon__label">${item.label}</span>
            </button>
          `).join('')}
        </div>
        <div class="desktop-window-layer" data-window-layer></div>
      </div>
    </section>
  `;
  const clock = root.querySelector('[data-testid="desktop-clock"]');
  const updateClock = () => {
    const value = now();
    clock.textContent = formatDesktopClock(value, locale);
    const delay = 60000 - (value.getSeconds() * 1000 + value.getMilliseconds());
    clockTimer = setTimer(updateClock, delay);
  };
  updateClock();
  const surface = root.querySelector('[data-testid="desktop-surface"]');
  const icons = [...root.querySelectorAll('[data-desktop-icon]')];
  return {
    surface,
    icons,
    destroy() {
      if (clockTimer !== null) clearTimer(clockTimer);
    },
  };
}
```

Do not insert window content or bind sticker/star pointer listeners.

- [ ] **Step 4: Mount and destroy the desktop from `home.js`**

Import `createDesktop`, create it once when Zoom enters `zoomingIn`, keep the host hidden until `onCovered`, and call `desktop?.destroy()` from the app `destroy()` path. Do not let `desktop.js` change home state.

- [ ] **Step 5: Add desktop and responsive CSS**

Implement:

- 32px desktop menubar and `calc(100svh - 32px)` surface on desktop.
- Original blue layered background with static grid/radial accents.
- Fixed-position star points using their data-driven CSS variables.
- A right-side single icon column at 1440×900 and 1280×720.
- Two non-interactive sticker placeholders.
- An absolute empty window layer with `pointer-events: none` until third batch.
- At 390×844: 44px menubar, hidden center label, two-column icon layout, one visually hidden secondary sticker, touch targets at least 64×72px, and no fixed desktop-width values.

- [ ] **Step 6: Run three viewport checks and commit**

Run:

```powershell
npx playwright test tests/e2e/home-desktop.spec.js --workers=1
npx playwright test tests/e2e/home-intro.spec.js tests/e2e/entries.spec.js --workers=1
git diff --check
```

Manually inspect 1440×900, 1280×720, and 390×844 in Playwright screenshots before committing. Confirm the window layer is empty.

Commit:

```powershell
git add src/home/desktop.js src/home/home.js src/home/home.css tests/e2e/home-desktop.spec.js
git commit -m "feat: add responsive os desktop shell"
```

---

### Task 4: Specify icon drag math

**Files:**

- Create: `tests/unit/desktop-icons.test.js`
- Create: `src/home/desktop-icons.js`

- [ ] **Step 1: Write failing threshold and constraint tests**

Create `tests/unit/desktop-icons.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { clampIconPosition, exceedsDragThreshold } from '../../src/home/desktop-icons.js';

describe('desktop icon drag math', () => {
  it('starts dragging at the 4px threshold', () => {
    expect(exceedsDragThreshold({ x: 0, y: 0 }, { x: 3, y: 0 })).toBe(false);
    expect(exceedsDragThreshold({ x: 0, y: 0 }, { x: 4, y: 0 })).toBe(true);
    expect(exceedsDragThreshold({ x: 0, y: 0 }, { x: 3, y: 3 })).toBe(true);
  });

  it('keeps icons inside the padded surface', () => {
    const bounds = { width: 300, height: 200 };
    const icon = { width: 64, height: 72 };
    expect(clampIconPosition({ x: -20, y: -10 }, bounds, icon)).toEqual({ x: 8, y: 8 });
    expect(clampIconPosition({ x: 500, y: 500 }, bounds, icon)).toEqual({ x: 228, y: 120 });
  });

  it('returns the only operable position when the icon exceeds the surface', () => {
    expect(clampIconPosition(
      { x: 40, y: 40 },
      { width: 50, height: 50 },
      { width: 64, height: 72 },
    )).toEqual({ x: 8, y: 8 });
  });
});
```

- [ ] **Step 2: Run and verify the missing-module failure**

Run:

```powershell
npx vitest run tests/unit/desktop-icons.test.js
```

Expected: FAIL because `desktop-icons.js` does not exist.

- [ ] **Step 3: Implement the pure helpers**

Create `src/home/desktop-icons.js`:

```js
export const ICON_DRAG_THRESHOLD = 4;

export function exceedsDragThreshold(start, current, threshold = ICON_DRAG_THRESHOLD) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return dx * dx + dy * dy >= threshold * threshold;
}

export function clampIconPosition(position, bounds, iconSize, padding = 8) {
  const maxX = Math.max(padding, bounds.width - iconSize.width - padding);
  const maxY = Math.max(padding, bounds.height - iconSize.height - padding);
  return {
    x: Math.min(maxX, Math.max(padding, position.x)),
    y: Math.min(maxY, Math.max(padding, position.y)),
  };
}
```

- [ ] **Step 4: Run unit regression and commit**

Run:

```powershell
npx vitest run tests/unit/desktop-icons.test.js
npm test
git diff --check
```

Commit:

```powershell
git add src/home/desktop-icons.js tests/unit/desktop-icons.test.js
git commit -m "test: specify desktop icon drag math"
```

---

### Task 5: Add icon selection, dragging, and open intents

**Files:**

- Modify: `src/home/desktop-icons.js`
- Modify: `src/home/desktop.js`
- Modify: `src/home/home.css`
- Modify: `tests/e2e/home-desktop.spec.js`

- [ ] **Step 1: Add failing E2E tests**

Add tests for all of these exact outcomes:

```text
mouse click → selected class and aria-pressed=true
surface blank click → no selected icon
pointer move 3px → no left/top conversion
pointer move beyond 4px → data-position-mode=left and changed position
large drag → final rect remains within surface rect plus 1px tolerance
drag → zero home:desktop-open-intent events
mouse dblclick → exactly one open intent with inputType=mouse
390×844 first tap → select only; second tap → exactly one intent with inputType=touch
```

Capture intents before the action:

```js
await page.evaluate(() => {
  window.__desktopOpenIntents = [];
  document.addEventListener('home:desktop-open-intent', (event) => {
    window.__desktopOpenIntents.push(event.detail);
  });
});
```

- [ ] **Step 2: Run the focused E2E and verify failure**

Run:

```powershell
npx playwright test tests/e2e/home-desktop.spec.js --workers=1
```

Expected: shell tests PASS; selection, drag, and intent tests FAIL.

- [ ] **Step 3: Implement `createDesktopIconController`**

Append this controller to `desktop-icons.js`:

```js
export function createDesktopIconController({ surface, icons, items, viewport = window }) {
  const itemById = new Map(items.map((item) => [item.id, item]));
  let selectedId = null;
  let gesture = null;
  let touchArmedId = null;
  let resizeFrame = null;
  let suppressOpen = null;
  let lastPointerType = 'mouse';

  const getIcon = (target) => target.closest?.('[data-desktop-icon]') ?? null;
  const select = (id) => {
    selectedId = id;
    icons.forEach((icon) => {
      const selected = icon.dataset.desktopIcon === id;
      icon.classList.toggle('is-selected', selected);
      icon.setAttribute('aria-pressed', String(selected));
    });
  };
  const clearSelection = () => {
    touchArmedId = null;
    select(null);
  };
  const now = () => viewport.performance?.now?.() ?? Date.now();
  const isSuppressed = (id) => (
    suppressOpen?.id === id && suppressOpen.until >= now()
  );
  const emitOpen = (icon, inputType) => {
    const item = itemById.get(icon.dataset.desktopIcon);
    if (!item || isSuppressed(item.id)) return false;
    icon.dispatchEvent(new CustomEvent('home:desktop-open-intent', {
      bubbles: true,
      detail: {
        id: item.id,
        label: item.label,
        kind: item.kind,
        resourceUrl: item.resourceUrl ?? null,
        windowTemplateId: item.windowTemplateId ?? null,
        inputType,
      },
    }));
    return true;
  };
  const convertToLeftTop = (icon) => {
    const iconRect = icon.getBoundingClientRect();
    const surfaceRect = surface.getBoundingClientRect();
    const position = clampIconPosition(
      { x: iconRect.left - surfaceRect.left, y: iconRect.top - surfaceRect.top },
      { width: surface.clientWidth, height: surface.clientHeight },
      { width: iconRect.width, height: iconRect.height },
    );
    icon.style.left = `${position.x}px`;
    icon.style.top = `${position.y}px`;
    icon.style.right = 'auto';
    icon.dataset.positionMode = 'left';
    return position;
  };
  const onPointerDown = (event) => {
    const icon = getIcon(event.target);
    if (!icon) {
      clearSelection();
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const id = icon.dataset.desktopIcon;
    lastPointerType = event.pointerType;
    if (event.pointerType !== 'touch') touchArmedId = null;
    gesture = {
      id,
      icon,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      start: { x: event.clientX, y: event.clientY },
      origin: null,
      dragged: false,
      wasSelected: selectedId === id,
    };
    select(id);
    icon.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const current = { x: event.clientX, y: event.clientY };
    if (!gesture.dragged && !exceedsDragThreshold(gesture.start, current)) return;
    if (!gesture.dragged) {
      gesture.dragged = true;
      gesture.origin = convertToLeftTop(gesture.icon);
      gesture.icon.classList.add('is-dragging');
      touchArmedId = null;
    }
    const iconRect = gesture.icon.getBoundingClientRect();
    const position = clampIconPosition(
      {
        x: gesture.origin.x + current.x - gesture.start.x,
        y: gesture.origin.y + current.y - gesture.start.y,
      },
      { width: surface.clientWidth, height: surface.clientHeight },
      { width: iconRect.width, height: iconRect.height },
    );
    gesture.icon.style.left = `${position.x}px`;
    gesture.icon.style.top = `${position.y}px`;
  };
  const finishPointer = (event, cancelled = false) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const finished = gesture;
    gesture = null;
    finished.icon.classList.remove('is-dragging');
    if (finished.icon.hasPointerCapture?.(finished.pointerId)) {
      finished.icon.releasePointerCapture(finished.pointerId);
    }
    if (finished.dragged) {
      suppressOpen = { id: finished.id, until: now() + 350 };
      return;
    }
    if (!cancelled && finished.pointerType === 'touch') {
      event.preventDefault();
      if (finished.wasSelected && touchArmedId === finished.id) {
        emitOpen(finished.icon, 'touch');
        touchArmedId = null;
      } else {
        touchArmedId = finished.id;
      }
    }
  };
  const onClick = (event) => {
    const icon = getIcon(event.target);
    if (!icon || lastPointerType === 'touch' || isSuppressed(icon.dataset.desktopIcon)) return;
    select(icon.dataset.desktopIcon);
  };
  const onDoubleClick = (event) => {
    const icon = getIcon(event.target);
    if (!icon || lastPointerType === 'touch') return;
    event.preventDefault();
    emitOpen(icon, 'mouse');
  };
  const onKeyDown = (event) => {
    const icon = getIcon(event.target);
    if (!icon) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      emitOpen(icon, 'keyboard');
    } else if (event.key === ' ') {
      select(icon.dataset.desktopIcon);
    }
  };
  const clampConvertedIcons = () => {
    icons.filter((icon) => icon.dataset.positionMode === 'left').forEach((icon) => {
      const rect = icon.getBoundingClientRect();
      const position = clampIconPosition(
        { x: Number.parseFloat(icon.style.left), y: Number.parseFloat(icon.style.top) },
        { width: surface.clientWidth, height: surface.clientHeight },
        { width: rect.width, height: rect.height },
      );
      icon.style.left = `${position.x}px`;
      icon.style.top = `${position.y}px`;
    });
  };
  const onResize = () => {
    if (resizeFrame !== null) return;
    resizeFrame = viewport.requestAnimationFrame(() => {
      resizeFrame = null;
      clampConvertedIcons();
    });
  };
  const listeners = [
    ['pointerdown', onPointerDown],
    ['pointermove', onPointerMove],
    ['pointerup', (event) => finishPointer(event)],
    ['pointercancel', (event) => finishPointer(event, true)],
    ['lostpointercapture', (event) => finishPointer(event, true)],
    ['click', onClick],
    ['dblclick', onDoubleClick],
    ['keydown', onKeyDown],
  ];
  listeners.forEach(([name, handler]) => surface.addEventListener(name, handler));
  viewport.addEventListener('resize', onResize);

  return {
    getSelectedId: () => selectedId,
    destroy() {
      listeners.forEach(([name, handler]) => surface.removeEventListener(name, handler));
      viewport.removeEventListener('resize', onResize);
      if (resizeFrame !== null) viewport.cancelAnimationFrame(resizeFrame);
    },
  };
}
```

Do not add persistence, snapping, collision detection, or window creation.

- [ ] **Step 4: Mount the icon controller from `desktop.js`**

Add this import to `desktop.js`:

```js
import { createDesktopIconController } from './desktop-icons.js';
```

After rendering, call:

```js
const iconController = createDesktopIconController({
  surface,
  icons: [...root.querySelectorAll('[data-desktop-icon]')],
  items: DESKTOP_ICONS,
});
```

Add `iconController.destroy();` as the final statement in the desktop `destroy()` method.

- [ ] **Step 5: Add interaction CSS**

Add visible selected, focus, press, and drag states without changing the static layout:

```css
.desktop-icon { touch-action: none; user-select: none; cursor: default; }
.desktop-icon.is-selected { background: rgb(255 255 255 / 22%); box-shadow: 0 0 0 1px rgb(255 255 255 / 46%) inset; }
.desktop-icon:focus-visible { outline: 3px solid #fff3a8; outline-offset: 2px; }
.desktop-icon.is-dragging { z-index: 30; cursor: grabbing; filter: drop-shadow(0 14px 18px rgb(0 25 75 / 32%)); }
```

- [ ] **Step 6: Repeat desktop and touch interaction tests, review, and commit**

Run:

```powershell
1..3 | ForEach-Object { npx playwright test tests/e2e/home-desktop.spec.js --workers=1 }
npx vitest run tests/unit/desktop-icons.test.js
git diff --check
```

Expected: three clean runs; every open action emits exactly one intent; drag emits zero.

Commit:

```powershell
git add src/home/desktop-icons.js src/home/desktop.js src/home/home.css tests/e2e/home-desktop.spec.js
git commit -m "feat: add desktop icon selection and dragging"
```

**Inline checkpoint 2:** Report desktop-shell and interaction commits, three-run results, the chosen touch behavior, and confirmation that `[data-window-layer]` remains empty.

---

### Task 6: Complete behavior, reduced-motion, Resize, overflow, and console acceptance

**Files:**

- Modify: `tests/e2e/home-desktop.spec.js`
- Modify: `tests/e2e/home-intro.spec.js`
- Modify: `src/home/home.js`
- Modify: `src/home/zoom-transition.js`
- Modify: `src/home/home.css`

- [ ] **Step 1: Add the remaining failing E2E acceptance cases**

Cover:

```text
Resize while zoomingIn changes the inspected transform but keeps progress at 0.5
reduced-motion reaches zoomingIn after the existing 120ms progress path and desktop within another 120ms
1440×900, 1280×720, and 390×844 have document/body overflow <= 0
390×844 can enter desktop, drag an icon, clear selection, and emit one touch intent
pageerror count is 0 and console messages of type error count is 0
first-batch launch-complete assertions now continue to zoomingIn instead of expecting a terminal end state
```

Use `window.__homeApp.seekZoom(0.5)` for midpoint and viewport changes; do not use `waitForTimeout`.

- [ ] **Step 2: Run focused suites and verify any uncovered failures**

Run:

```powershell
npx playwright test tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js --workers=1
```

Expected: newly added acceptance tests expose any missing cleanup, Resize, or reduced-motion behavior.

- [ ] **Step 3: Make only the minimal acceptance fixes**

Allowed fixes are limited to:

- preserving inspection progress during Resize;
- ensuring cover and complete callbacks stay single-shot;
- ensuring reduced motion keeps the same state events;
- clamping converted icons on Resize;
- removing transient inline styles after Zoom;
- eliminating horizontal overflow at the three approved viewports;
- updating first-batch assertions to the extended state flow.

Do not add new desktop features.

- [ ] **Step 4: Run Home regression and commit**

Run:

```powershell
npx vitest run tests/unit/home-state.test.js tests/unit/zoom-transition.test.js tests/unit/desktop-icons.test.js tests/unit/terminal.test.js tests/unit/launch-transition.test.js
npx playwright test tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js tests/e2e/entries.spec.js --workers=1
git diff --check
```

Commit:

```powershell
git add src/home tests/unit tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js
git commit -m "test: verify os desktop interaction slice"
```

---

### Task 7: Add and approve the six visual regression states

**Files:**

- Modify: `tests/visual/home.visual.spec.js`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-zoom-midpoint-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-desktop-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-desktop-1280x720-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-desktop-390x844-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-desktop-selected-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-desktop-dragged-1440x900-chromium-win32.png`

- [ ] **Step 1: Add deterministic visual helpers and scenarios**

Extend `openVisualHome` to freeze the clock at `2026-07-12T09:41:00+08:00`. Add a helper that launches, advances 960ms, and either calls `seekZoom(0.5)` or `finishZoom()`.

Add the six required screenshot tests with `animations: 'disabled'` and `maxDiffPixels: 100`. The selected state clicks `learning-notes`; the dragged state uses pointer events to move `learning-notes` by a fixed 180px left and 120px down before capture.

- [ ] **Step 2: Run and verify missing baselines**

Run:

```powershell
npx playwright test tests/visual/home.visual.spec.js --workers=1
```

Expected: the existing five Home visual tests PASS and the six new Home cases FAIL only because baselines are missing. The full project currently has nine visual tests, so final success should total fifteen unless an approved test split changes the count.

- [ ] **Step 3: Inspect every new actual image**

Verify:

- Zoom midpoint centers the enlarged screen and shows partial terminal fade/blur without a seam.
- 1440×900 and 1280×720 use the right icon column and readable menubar.
- 390×844 uses a mobile composition, not a scaled desktop, and has no clipped touch target.
- Selected state is visible without resembling an open window.
- Dragged icon remains inside the surface and the original slot is empty.
- Stars and clock are deterministic across reruns.

- [ ] **Step 4: Approve baselines and commit**

Run:

```powershell
npx playwright test tests/visual/home.visual.spec.js --update-snapshots --workers=1
npm run test:visual
git diff --check
```

Commit:

```powershell
git add tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve os desktop visual states"
```

**Inline checkpoint 3:** Report all six reviewed states, visual test total, screenshot issues corrected before approval, and the visual commit.

---

### Task 8: Run the full project gate and mark the batch complete

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Create: `docs/superpowers/plans/2026-07-12-os-home-second-batch-verification.md`

- [ ] **Step 1: Run the full verification ladder**

Run in this order:

```powershell
npm test
npx playwright test tests/e2e --grep-invert @performance --workers=4
npx playwright test tests/e2e/performance.spec.js --workers=1
npm run test:visual
npm run build
git diff --check
```

Expected:

- all unit tests PASS, including Zoom geometry/state and icon math;
- all Home and Canvas E2E tests PASS;
- the Canvas performance gate PASSes;
- all existing and six new visual tests PASS;
- Vite emits both `index.html` and `infinite-canvas.html`;
- no console or page errors occur in the new desktop scenarios.

- [ ] **Step 2: Audit scope and history**

Run:

```powershell
git status --short
git diff --stat b1aa616...HEAD
git diff --name-only b1aa616...HEAD
git log --oneline --decorate b1aa616..HEAD
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

Confirm:

- no `src/canvas/**` implementation file changed;
- no window manager, router, Works, exit-scroll, Goodbye, or looping file exists;
- no copied personal or brand asset exists;
- the window layer is still empty at runtime;
- rules hashes match;
- commits remain task-scoped.

- [ ] **Step 3: Write the verification record**

Create `docs/superpowers/plans/2026-07-12-os-home-second-batch-verification.md` containing the exact commands, pass counts, build outputs, commit list, viewport/visual review notes, zero-error result, and any approved deviation. Do not claim a result that was not observed.

- [ ] **Step 4: Update the authoritative project scope and mirror**

In `CLAUDE.md`, change the active scope sentence to state that the OS home second batch is complete and the next unimplemented scope is the third batch. Keep the explicit exclusions. Run:

```powershell
.\scripts\sync-agent-rules.ps1
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

Expected: hashes match.

- [ ] **Step 5: Commit the completion record**

Run:

```powershell
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-12-os-home-second-batch-verification.md
git commit -m "docs: mark os home desktop batch complete"
git status --short --branch
```

Expected: the worktree is clean on `feature/os-home-desktop`.

**Inline checkpoint 4:** Report every final pass count, build result, clean status, rule hashes, final commit range, and any deviation. Do not merge, reset, rebase, or modify another worktree.

---

## Inline Execution protocol

The user has selected Inline Execution. After approval, execute this plan in the current task with `superpowers:executing-plans`, one task at a time, and stop at the four checkpoints above. At every task boundary:

1. Show the intended failing test and observe the failure.
2. Implement only the minimum code required by that task.
3. Run focused tests and the stated regression check.
4. Run `git diff --check` and inspect the task diff.
5. Commit with the exact task-level message unless an observed fact requires a clearly reported change.

Do not begin Task 1 until the user explicitly approves both this plan and `docs/superpowers/specs/2026-07-12-os-home-second-batch-design.md`.
