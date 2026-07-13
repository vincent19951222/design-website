# OS Home Fifth Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Complete Stage 3 with a reversible scroll-driven desktop exit, a Goodbye state, and a deduplicated terminal loop that returns to a fresh Learning OS desktop.

**Architecture:** Add one `exit-transition.js` controller for pure geometry, progress, scroll/Resize lifecycle, and reversible rendering; add one `home-loop.js` controller for Goodbye input, terminal replay, overlay handoff, and cleanup. Keep `home.js` as the state-machine orchestrator and make the smallest possible addition to `desktop.js` for inert suspension and focus restoration.

**Tech Stack:** Vanilla JavaScript ES modules, Vite, DOM/CSS transforms, sticky positioning, Pointer/Wheel/Scroll Events, Vitest, Playwright, and Playwright screenshot assertions.

---

## Implementation precondition

Do not begin Task 1 until the user explicitly approves coding.

At implementation start:

```powershell
Set-Location E:\Projects\design-website
git status --short
git rev-parse --short feature/os-home
git log -1 --oneline feature/os-home
git worktree list
```

Expected: `feature/os-home` contains fourth-batch completion `bdf69f0` or a later accepted commit, and every existing worktree is understood.

Create a fresh implementation branch and worktree from the latest `feature/os-home`. Preserve planning commits `973f535` and the commit containing this plan by cherry-picking them if they are not already ancestors of the implementation base. Recommended names:

```text
branch: feature/os-home-exit-loop-impl
worktree: E:\Projects\design-website\.worktrees\os-home-exit-loop-impl
```

Do not reset, clean, move, stage, or commit another session's worktree. Do not add the untracked master-plan file from the repository root to fifth-batch commits.

## Global constraints

- Implement only master-plan sections 18.13 and 18.14.
- Preserve all third-batch window and fourth-batch star/sticker contracts.
- Do not implement Works, routing, phase five, persistence, audio, or new desktop resources.
- Do not modify `src/canvas/**`, `src/styles/canvas.css`, or Infinite Canvas behavior.
- Use one passive scroll listener and one coalesced exit rAF.
- Keep old desktop DOM alive until Goodbye has fully covered it; rebuild only behind an opaque blue overlay.
- Every behavior change follows failing test → minimal implementation → focused regression → diff review → task-level commit.
- Use generic learning content only.

## File map

### Create

- `src/home/exit-transition.js`
- `src/home/home-loop.js`
- `src/home/exit-transition.css`
- `tests/unit/exit-transition.test.js`
- `tests/unit/home-loop.test.js`
- `tests/e2e/home-exit-loop.spec.js`
- Six Windows Chromium snapshots under `tests/visual/home.visual.spec.js-snapshots/`
- `docs/superpowers/plans/2026-07-13-os-home-fifth-batch-verification.md` in the final task

### Modify

- `CLAUDE.md`
- `AGENTS.md`, regenerated from `CLAUDE.md`
- `src/home/home.js`
- `src/home/desktop.js`
- `src/home/main.js`
- `tests/unit/home-state.test.js`
- `tests/e2e/home-desktop.spec.js`
- `tests/e2e/home-windows.spec.js`
- `tests/e2e/home-desktop-interactions.spec.js`
- `tests/visual/home.visual.spec.js`

### Must not change

- `src/canvas/**`
- `src/styles/canvas.css`
- `src/main.js`
- `src/home/window-manager.js`
- `src/home/window-resources.js`
- `src/home/desktop-icons.js`
- `src/home/desktop-stars.js`
- `src/home/desktop-stickers.js`

---

### Task 1: Extend the state machine and specify exit math

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Modify: `tests/unit/home-state.test.js`
- Create: `tests/unit/exit-transition.test.js`
- Create: `src/home/exit-transition.js`
- Modify: `src/home/home.js`

- [ ] **Step 1: Mark the approved implementation scope**

Change only `CLAUDE.md` so the active scope is the approved fifth-batch implementation. Retain the exclusions, then run:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Expected: hashes match.

- [ ] **Step 2: Write failing state-transition tests**

Append this block inside `describe('home state')` in `tests/unit/home-state.test.js`:

```js
it('allows the reversible exit and one-way loop sequence', () => {
  expect(transitionHomeState(HOME_STATES.DESKTOP, HOME_EVENTS.EXIT_START))
    .toBe(HOME_STATES.EXITING);
  expect(transitionHomeState(HOME_STATES.EXITING, HOME_EVENTS.EXIT_REWIND))
    .toBe(HOME_STATES.DESKTOP);
  expect(transitionHomeState(HOME_STATES.EXITING, HOME_EVENTS.EXIT_COMPLETE))
    .toBe(HOME_STATES.GOODBYE);
  expect(transitionHomeState(HOME_STATES.GOODBYE, HOME_EVENTS.EXIT_REWIND))
    .toBe(HOME_STATES.EXITING);
  expect(transitionHomeState(HOME_STATES.GOODBYE, HOME_EVENTS.LOOP_REQUEST))
    .toBe(HOME_STATES.LOOP_TYPING);
  expect(transitionHomeState(HOME_STATES.LOOP_TYPING, HOME_EVENTS.LOOP_TERMINAL_COMPLETE))
    .toBe(HOME_STATES.LOOP_READY);
  expect(transitionHomeState(HOME_STATES.LOOP_READY, HOME_EVENTS.LOOP_CONFIRM))
    .toBe(HOME_STATES.LOOPING_BACK);
  expect(transitionHomeState(HOME_STATES.LOOPING_BACK, HOME_EVENTS.LOOP_COMPLETE))
    .toBe(HOME_STATES.DESKTOP);
});

it('ignores duplicate and out-of-order exit-loop events', () => {
  expect(transitionHomeState(HOME_STATES.DESKTOP, HOME_EVENTS.EXIT_COMPLETE))
    .toBe(HOME_STATES.DESKTOP);
  expect(transitionHomeState(HOME_STATES.GOODBYE, HOME_EVENTS.EXIT_COMPLETE))
    .toBe(HOME_STATES.GOODBYE);
  expect(transitionHomeState(HOME_STATES.LOOP_TYPING, HOME_EVENTS.LOOP_REQUEST))
    .toBe(HOME_STATES.LOOP_TYPING);
  expect(transitionHomeState(HOME_STATES.LOOP_READY, HOME_EVENTS.LOOP_TERMINAL_COMPLETE))
    .toBe(HOME_STATES.LOOP_READY);
  expect(transitionHomeState(HOME_STATES.LOOPING_BACK, HOME_EVENTS.LOOP_CONFIRM))
    .toBe(HOME_STATES.LOOPING_BACK);
});
```

- [ ] **Step 3: Write failing pure exit tests**

Create `tests/unit/exit-transition.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  calculateExitFrame,
  calculateExitGeometry,
  calculateExitProgress,
  clamp,
  easeInOutCubic,
} from '../../src/home/exit-transition.js';

describe('exit transition math', () => {
  it('clamps scroll progress to zero and one', () => {
    expect(calculateExitProgress({ top: 50, height: 3600, viewportHeight: 900 })).toBe(0);
    expect(calculateExitProgress({ top: -1350, height: 3600, viewportHeight: 900 }))
      .toBe(0.5);
    expect(calculateExitProgress({ top: -4000, height: 3600, viewportHeight: 900 })).toBe(1);
    expect(clamp(-2)).toBe(0);
    expect(clamp(2)).toBe(1);
  });

  it('uses the approved cubic easing anchors', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
  });

  it('fits the viewport into the MacBook screen without stretching', () => {
    expect(calculateExitGeometry({
      viewport: { width: 1440, height: 900 },
      screenRect: { left: 480, top: 245, width: 480, height: 300 },
    })).toEqual({
      targetScale: 1 / 3,
      translateX: 0,
      translateY: -55,
    });
  });

  it('handles a portrait mobile viewport with blue letterboxing', () => {
    const geometry = calculateExitGeometry({
      viewport: { width: 390, height: 844 },
      screenRect: { left: 45, top: 280, width: 300, height: 188 },
    });
    expect(geometry.targetScale).toBeCloseTo(188 / 844, 6);
    expect(geometry.translateX).toBe(0);
    expect(geometry.translateY).toBe(-48);
  });

  it('renders deterministic shrink and Goodbye phases', () => {
    const geometry = { targetScale: 0.4, translateX: 40, translateY: -60 };
    expect(calculateExitFrame(0, geometry)).toMatchObject({
      scale: 1,
      x: 0,
      y: 0,
      desktopOpacity: 1,
      goodbyeOpacity: 0,
      phase: 'desktop',
    });
    expect(calculateExitFrame(0.5, geometry)).toMatchObject({
      scale: 0.4,
      x: 40,
      y: -60,
      phase: 'exiting',
    });
    expect(calculateExitFrame(1, geometry)).toMatchObject({
      scale: 0.4,
      x: 40,
      y: -60,
      desktopOpacity: 0,
      goodbyeOpacity: 1,
      phase: 'goodbye',
    });
  });

  it('uses a discrete crossfade under reduced motion', () => {
    expect(calculateExitFrame(0.1, { targetScale: 0.4, translateX: 40, translateY: -60 }, true))
      .toMatchObject({ desktopOpacity: 1, goodbyeOpacity: 0 });
    expect(calculateExitFrame(0.25, { targetScale: 0.4, translateX: 40, translateY: -60 }, true))
      .toMatchObject({ desktopOpacity: 0, goodbyeOpacity: 1 });
  });
});
```

- [ ] **Step 4: Run tests and confirm the expected failures**

```powershell
npx.cmd vitest run tests/unit/home-state.test.js tests/unit/exit-transition.test.js
```

Expected: FAIL because the new states/events and `exit-transition.js` exports do not exist.

- [ ] **Step 5: Implement the state constants and legal transitions**

Add to `HOME_STATES` in `src/home/home.js`:

```js
EXITING: 'exiting',
GOODBYE: 'goodbye',
LOOP_TYPING: 'loopTyping',
LOOP_READY: 'loopReady',
LOOPING_BACK: 'loopingBack',
```

Add to `HOME_EVENTS`:

```js
EXIT_START: 'EXIT_START',
EXIT_REWIND: 'EXIT_REWIND',
EXIT_COMPLETE: 'EXIT_COMPLETE',
LOOP_REQUEST: 'LOOP_REQUEST',
LOOP_TERMINAL_COMPLETE: 'LOOP_TERMINAL_COMPLETE',
LOOP_CONFIRM: 'LOOP_CONFIRM',
LOOP_COMPLETE: 'LOOP_COMPLETE',
```

Add these branches before the final `return state` in `transitionHomeState`:

```js
if (state === HOME_STATES.DESKTOP && event === HOME_EVENTS.EXIT_START) {
  return HOME_STATES.EXITING;
}
if (state === HOME_STATES.EXITING && event === HOME_EVENTS.EXIT_REWIND) {
  return HOME_STATES.DESKTOP;
}
if (state === HOME_STATES.EXITING && event === HOME_EVENTS.EXIT_COMPLETE) {
  return HOME_STATES.GOODBYE;
}
if (state === HOME_STATES.GOODBYE && event === HOME_EVENTS.EXIT_REWIND) {
  return HOME_STATES.EXITING;
}
if (state === HOME_STATES.GOODBYE && event === HOME_EVENTS.LOOP_REQUEST) {
  return HOME_STATES.LOOP_TYPING;
}
if (
  state === HOME_STATES.LOOP_TYPING &&
  event === HOME_EVENTS.LOOP_TERMINAL_COMPLETE
) {
  return HOME_STATES.LOOP_READY;
}
if (state === HOME_STATES.LOOP_READY && event === HOME_EVENTS.LOOP_CONFIRM) {
  return HOME_STATES.LOOPING_BACK;
}
if (state === HOME_STATES.LOOPING_BACK && event === HOME_EVENTS.LOOP_COMPLETE) {
  return HOME_STATES.DESKTOP;
}
```

- [ ] **Step 6: Implement the pure exit module**

Create `src/home/exit-transition.js` with this initial content:

```js
export const EXIT_EPSILON = 0.001;
export const REDUCED_EXIT_THRESHOLD = 0.18;

export function clamp(value, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

export function easeInOutCubic(value) {
  const progress = clamp(value);
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - ((-2 * progress + 2) ** 3) / 2;
}

export function calculateExitProgress({ top, height, viewportHeight }) {
  const distance = Math.max(1, height - viewportHeight);
  return clamp(-top / distance);
}

export function calculateExitGeometry({ viewport, screenRect }) {
  return {
    targetScale: Math.min(
      screenRect.width / viewport.width,
      screenRect.height / viewport.height,
    ),
    translateX: screenRect.left + screenRect.width / 2 - viewport.width / 2,
    translateY: screenRect.top + screenRect.height / 2 - viewport.height / 2,
  };
}

function phaseForProgress(progress) {
  if (progress <= EXIT_EPSILON) return 'desktop';
  if (progress >= 1 - EXIT_EPSILON) return 'goodbye';
  return 'exiting';
}

export function calculateExitFrame(progress, geometry, reducedMotion = false) {
  const bounded = clamp(progress);
  if (reducedMotion) {
    const goodbyeVisible = bounded >= REDUCED_EXIT_THRESHOLD;
    return {
      progress: bounded,
      phase: phaseForProgress(bounded),
      scale: goodbyeVisible ? geometry.targetScale : 1,
      x: goodbyeVisible ? geometry.translateX : 0,
      y: goodbyeVisible ? geometry.translateY : 0,
      desktopOpacity: goodbyeVisible ? 0 : 1,
      goodbyeOpacity: goodbyeVisible ? 1 : 0,
      macbookOpacity: goodbyeVisible ? 1 : 0,
    };
  }

  const shrink = easeInOutCubic(clamp(bounded / 0.5));
  const goodbye = easeInOutCubic(clamp((bounded - 0.3) / 0.3));
  return {
    progress: bounded,
    phase: phaseForProgress(bounded),
    scale: 1 + (geometry.targetScale - 1) * shrink,
    x: geometry.translateX * shrink,
    y: geometry.translateY * shrink,
    desktopOpacity: 1 - goodbye,
    goodbyeOpacity: goodbye,
    macbookOpacity: shrink,
  };
}
```

- [ ] **Step 7: Verify and commit**

```powershell
npx.cmd vitest run tests/unit/home-state.test.js tests/unit/exit-transition.test.js
git diff --check
git diff -- CLAUDE.md AGENTS.md src/home/home.js src/home/exit-transition.js tests/unit/home-state.test.js tests/unit/exit-transition.test.js
git add CLAUDE.md AGENTS.md src/home/home.js src/home/exit-transition.js tests/unit/home-state.test.js tests/unit/exit-transition.test.js
git commit -m "test: specify exit transition math"
```

Expected: both focused files pass and only Task 1 files are committed.

---

### Task 2: Build the reversible exit controller and scene shell

**Files:**

- Modify: `tests/unit/exit-transition.test.js`
- Modify: `src/home/exit-transition.js`
- Modify: `src/home/home.js`
- Create: `src/home/exit-transition.css`
- Modify: `src/home/main.js`

- [ ] **Step 1: Add failing controller lifecycle tests**

Extend `tests/unit/exit-transition.test.js` with `vi` and this test harness:

```js
import { vi } from 'vitest';
import { createExitTransition } from '../../src/home/exit-transition.js';

function createStyle() {
  const values = new Map();
  return {
    setProperty: vi.fn((name, value) => values.set(name, value)),
    removeProperty: vi.fn((name) => values.delete(name)),
    getPropertyValue: (name) => values.get(name) ?? '',
  };
}

function createExitHarness() {
  const listeners = new Map();
  const root = { classList: { add: vi.fn(), remove: vi.fn() }, style: createStyle() };
  const scene = {
    hidden: true,
    getBoundingClientRect: vi.fn(() => ({ top: 0, height: 3600 })),
  };
  const screen = {
    getBoundingClientRect: vi.fn(() => ({ left: 480, top: 245, width: 480, height: 300 })),
  };
  const desktopHost = { style: createStyle() };
  let frame = null;
  const windowRef = {
    innerWidth: 1440,
    innerHeight: 900,
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    requestAnimationFrame: vi.fn((handler) => {
      frame = handler;
      return 7;
    }),
    cancelAnimationFrame: vi.fn(),
  };
  return {
    root,
    scene,
    screen,
    desktopHost,
    windowRef,
    listeners,
    runFrame() {
      const current = frame;
      frame = null;
      current?.();
    },
  };
}

it('coalesces scroll into one frame and emits boundary changes once', () => {
  const harness = createExitHarness();
  const onStart = vi.fn();
  const onRewind = vi.fn();
  const onComplete = vi.fn();
  const transition = createExitTransition({ ...harness, onStart, onRewind, onComplete });
  transition.activate();
  harness.scene.getBoundingClientRect.mockReturnValue({ top: -900, height: 3600 });
  harness.listeners.get('scroll')();
  harness.listeners.get('scroll')();
  expect(harness.windowRef.requestAnimationFrame).toHaveBeenCalledTimes(1);
  harness.runFrame();
  expect(onStart).toHaveBeenCalledTimes(1);
  expect(transition.getSnapshot()).toMatchObject({ active: true, phase: 'exiting' });
  transition.seek(1);
  transition.seek(1);
  expect(onComplete).toHaveBeenCalledTimes(1);
  transition.seek(0.5);
  expect(onRewind).toHaveBeenCalledWith('exiting');
  transition.seek(0);
  expect(onRewind).toHaveBeenLastCalledWith('desktop');
});

it('remeasures after Resize and clears all temporary state on destroy', () => {
  const harness = createExitHarness();
  const transition = createExitTransition({ ...harness });
  transition.activate();
  transition.seek(0.5);
  harness.windowRef.innerWidth = 390;
  harness.windowRef.innerHeight = 844;
  harness.screen.getBoundingClientRect.mockReturnValue({
    left: 45, top: 280, width: 300, height: 188,
  });
  harness.listeners.get('resize')();
  harness.runFrame();
  expect(transition.getSnapshot().geometry.targetScale).toBeCloseTo(188 / 844, 6);
  transition.destroy();
  transition.destroy();
  expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
    'scroll', expect.any(Function),
  );
  expect(harness.root.classList.remove).toHaveBeenCalledWith('is-exit-enabled');
});
```

- [ ] **Step 2: Run the focused test and observe the missing export**

```powershell
npx.cmd vitest run tests/unit/exit-transition.test.js
```

Expected: FAIL because `createExitTransition` is not exported.

- [ ] **Step 3: Implement `createExitTransition`**

Append this controller to `src/home/exit-transition.js`:

```js
export function createExitTransition({
  root,
  scene,
  screen,
  desktopHost,
  reducedMotion = false,
  windowRef = window,
  onStart = () => {},
  onRewind = () => {},
  onComplete = () => {},
}) {
  let active = false;
  let destroyed = false;
  let locked = false;
  let frameId = null;
  let progress = 0;
  let phase = 'desktop';
  let geometry = calculateExitGeometry({
    viewport: { width: windowRef.innerWidth, height: windowRef.innerHeight },
    screenRect: screen.getBoundingClientRect(),
  });

  const measure = () => {
    geometry = calculateExitGeometry({
      viewport: { width: windowRef.innerWidth, height: windowRef.innerHeight },
      screenRect: screen.getBoundingClientRect(),
    });
    return geometry;
  };

  const applyFrame = (nextProgress) => {
    const previousPhase = phase;
    const frame = calculateExitFrame(nextProgress, geometry, reducedMotion);
    progress = frame.progress;
    phase = frame.phase;
    root.style.setProperty('--exit-progress', String(frame.progress));
    root.style.setProperty('--exit-x', `${frame.x}px`);
    root.style.setProperty('--exit-y', `${frame.y}px`);
    root.style.setProperty('--exit-scale', String(frame.scale));
    root.style.setProperty('--exit-desktop-opacity', String(frame.desktopOpacity));
    root.style.setProperty('--exit-goodbye-opacity', String(frame.goodbyeOpacity));
    root.style.setProperty('--exit-macbook-opacity', String(frame.macbookOpacity));

    if (!active || locked || phase === previousPhase) return frame;
    if (previousPhase === 'desktop' && phase !== 'desktop') onStart();
    if (previousPhase !== 'goodbye' && phase === 'goodbye') onComplete();
    if (previousPhase === 'goodbye' && phase !== 'goodbye') onRewind('exiting');
    if (previousPhase !== 'desktop' && phase === 'desktop') onRewind('desktop');
    return frame;
  };

  const renderFromScroll = () => {
    frameId = null;
    if (!active || destroyed || locked) return;
    const rect = scene.getBoundingClientRect();
    applyFrame(calculateExitProgress({
      top: rect.top,
      height: rect.height,
      viewportHeight: windowRef.innerHeight,
    }));
  };

  const schedule = () => {
    if (!active || destroyed || locked || frameId !== null) return;
    frameId = windowRef.requestAnimationFrame(renderFromScroll);
  };

  const onScroll = () => schedule();
  const onResize = () => {
    if (!active || destroyed || frameId !== null) return;
    frameId = windowRef.requestAnimationFrame(() => {
      frameId = null;
      measure();
      applyFrame(progress);
    });
  };

  return {
    activate() {
      if (destroyed || active) return false;
      active = true;
      scene.hidden = false;
      root.classList.add('is-exit-enabled');
      windowRef.addEventListener('scroll', onScroll, { passive: true });
      windowRef.addEventListener('resize', onResize);
      measure();
      applyFrame(progress);
      return true;
    },
    seek(nextProgress) {
      if (destroyed) return false;
      if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
      frameId = null;
      measure();
      applyFrame(nextProgress);
      return true;
    },
    finish() {
      return this.seek(1);
    },
    remeasure() {
      if (destroyed) return false;
      measure();
      applyFrame(progress);
      return true;
    },
    setLocked(nextLocked) {
      locked = Boolean(nextLocked);
      return locked;
    },
    getSnapshot() {
      return {
        active,
        progress,
        phase,
        framePending: frameId !== null,
        geometry: { ...geometry },
      };
    },
    reset() {
      if (destroyed) return false;
      locked = false;
      measure();
      applyFrame(0);
      return true;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      active = false;
      if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
      frameId = null;
      windowRef.removeEventListener('scroll', onScroll);
      windowRef.removeEventListener('resize', onResize);
      root.classList.remove('is-exit-enabled');
      [
        '--exit-progress',
        '--exit-x',
        '--exit-y',
        '--exit-scale',
        '--exit-desktop-opacity',
        '--exit-goodbye-opacity',
        '--exit-macbook-opacity',
      ].forEach((name) => root.style.removeProperty(name));
      desktopHost.style.removeProperty('transform');
      scene.hidden = true;
    },
  };
}
```

- [ ] **Step 4: Add the exact exit shell markup**

In `renderHomeShell`, immediately after `[data-desktop-host]`, add:

```html
<button
  class="exit-cue"
  type="button"
  data-exit-cue
  aria-label="Start closing the learning session"
  hidden
>
  <span>Scroll to close session</span>
  <span aria-hidden="true">↓</span>
</button>
<section class="exit-scene" data-exit-scene hidden aria-label="Close learning session">
  <div class="exit-sticky" data-exit-sticky>
    <div class="exit-macbook" data-exit-macbook aria-label="Learning OS session complete">
      <div class="exit-macbook__lid">
        <div class="exit-macbook__screen" data-exit-screen>
          <div class="exit-screen-blue" aria-hidden="true"></div>
          <section
            class="goodbye-content"
            data-goodbye-content
            aria-labelledby="goodbye-title"
            aria-hidden="true"
          >
            <p>LEARNING OS / SESSION</p>
            <h1 id="goodbye-title">SESSION COMPLETE</h1>
            <p>Pause, reset, and begin another learning loop.</p>
          </section>
          <section class="loop-terminal" data-loop-terminal hidden aria-label="Restart terminal">
            <div class="loop-terminal__chrome" aria-hidden="true">
              <span></span><span></span><span></span><strong>learning-os — restart</strong>
            </div>
            <div class="loop-terminal__body">
              <div data-loop-terminal-lines role="log" aria-live="polite"></div>
              <button type="button" data-loop-return hidden>Press Enter to return</button>
            </div>
          </section>
        </div>
      </div>
      <div class="exit-macbook__hinge" aria-hidden="true"></div>
      <div class="exit-macbook__base" aria-hidden="true"></div>
    </div>
    <div class="exit-actions" data-exit-actions>
      <button type="button" data-back-to-start disabled>Back to Start</button>
      <p>Continue scrolling to restart</p>
    </div>
  </div>
</section>
<div class="loop-overlay" data-loop-overlay aria-hidden="true"></div>
<p class="sr-only" data-loop-live-region aria-live="polite"></p>
```

Add these exact queries to the object returned by `renderHomeShell`:

```js
exitCue: root.querySelector('[data-exit-cue]'),
exitScene: root.querySelector('[data-exit-scene]'),
exitSticky: root.querySelector('[data-exit-sticky]'),
exitMacbook: root.querySelector('[data-exit-macbook]'),
exitScreen: root.querySelector('[data-exit-screen]'),
goodbyeContent: root.querySelector('[data-goodbye-content]'),
exitActions: root.querySelector('[data-exit-actions]'),
backButton: root.querySelector('[data-back-to-start]'),
loopTerminal: root.querySelector('[data-loop-terminal]'),
loopTerminalLines: root.querySelector('[data-loop-terminal-lines]'),
loopReturn: root.querySelector('[data-loop-return]'),
loopOverlay: root.querySelector('[data-loop-overlay]'),
liveRegion: root.querySelector('[data-loop-live-region]'),
```

- [ ] **Step 5: Add the first complete exit stylesheet**

Create `src/home/exit-transition.css` with the approved structural rules:

```css
.exit-scene {
  position: relative;
  height: 340svh;
  background: linear-gradient(180deg, #1768e5 0%, #0b1830 72%, #071126 100%);
}

.home-experience.is-exit-enabled {
  overflow: visible;
}

.desktop-host[inert] {
  pointer-events: none;
}

.exit-sticky {
  position: sticky;
  top: 0;
  height: 100svh;
  overflow: hidden;
  display: grid;
  place-items: center;
  padding: clamp(24px, 5vw, 64px);
}

.exit-cue {
  position: fixed;
  z-index: 35;
  left: 50%;
  bottom: max(18px, env(safe-area-inset-bottom));
  translate: -50% 0;
  display: grid;
  justify-items: center;
  gap: 4px;
  min-width: 180px;
  min-height: 44px;
  border: 0;
  color: rgb(255 255 255 / 88%);
  background: transparent;
  font: 600 0.68rem/1.2 'Fira Code Variable', monospace;
  letter-spacing: 0.08em;
  cursor: pointer;
}

.exit-cue[hidden],
.exit-scene[hidden],
.loop-terminal[hidden],
[data-loop-return][hidden] {
  display: none;
}

.exit-macbook {
  --exit-machine-width: min(720px, calc(100vw - 48px));
  position: relative;
  z-index: 45;
  width: var(--exit-machine-width);
  aspect-ratio: 760 / 520;
  opacity: var(--exit-macbook-opacity, 0);
}

.exit-macbook__lid {
  position: absolute;
  inset: 0 5% 9%;
  padding: 2.8%;
  border-radius: 24px 24px 14px 14px;
  background: transparent;
}

.exit-macbook__screen {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 15px;
  background: transparent;
  box-shadow:
    0 0 0 16px #7a8798,
    0 30px 80px rgb(0 0 0 / 36%),
    inset 0 0 0 1px rgb(255 255 255 / 18%);
}

.exit-macbook__hinge {
  position: absolute;
  left: 19%;
  right: 19%;
  bottom: 7.5%;
  height: 2.4%;
  border-radius: 999px;
  background: #3e4857;
}

.exit-macbook__base {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 10%;
  clip-path: polygon(5% 0, 95% 0, 100% 72%, 82% 100%, 18% 100%, 0 72%);
  background: linear-gradient(#dbe2eb, #7d8998);
}

.is-exit-enabled .desktop-host {
  z-index: 30;
  transform-origin: 50% 50%;
  transform: translate3d(var(--exit-x, 0), var(--exit-y, 0), 0)
    scale(var(--exit-scale, 1));
  opacity: var(--exit-desktop-opacity, 1);
  will-change: transform, opacity;
}

.exit-screen-blue {
  position: absolute;
  inset: 0;
  background: #1768e5;
  opacity: var(--exit-goodbye-opacity, 0);
}

.goodbye-content {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 10px;
  padding: 28px;
  text-align: center;
  color: #f8fbff;
  opacity: var(--exit-goodbye-opacity, 0);
}

.goodbye-content p,
.goodbye-content h1,
.exit-actions p {
  margin: 0;
}

.goodbye-content h1 {
  font: 700 clamp(1.35rem, 4vw, 2.5rem)/1 'Fraunces Variable', serif;
  letter-spacing: 0.05em;
}

.goodbye-content p {
  font: 500 clamp(0.62rem, 1.4vw, 0.86rem)/1.5 'Fira Code Variable', monospace;
}

.exit-actions {
  position: absolute;
  z-index: 50;
  left: 50%;
  bottom: max(24px, env(safe-area-inset-bottom));
  translate: -50% 0;
  display: grid;
  justify-items: center;
  gap: 10px;
  opacity: var(--exit-goodbye-opacity, 0);
}

.exit-actions button,
[data-loop-return] {
  min-width: 156px;
  min-height: 44px;
  border: 1px solid rgb(255 255 255 / 42%);
  border-radius: 999px;
  color: #0b2f70;
  background: #f8d95b;
  font: 700 0.75rem/1 'Fira Code Variable', monospace;
  cursor: pointer;
}

.exit-actions p {
  color: rgb(255 255 255 / 64%);
  font: 500 0.64rem/1.3 'Fira Code Variable', monospace;
}

.loop-overlay {
  position: fixed;
  z-index: 1000;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  background: #1768e5;
  transition: opacity 220ms ease;
}

.loop-overlay.is-covering {
  opacity: 1;
}

.desktop-window__content {
  overscroll-behavior: contain;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 520px) {
  .exit-scene {
    height: 280svh;
  }

  .exit-sticky {
    align-content: center;
    padding: 16px 12px max(92px, calc(env(safe-area-inset-bottom) + 72px));
  }

  .exit-macbook {
    --exit-machine-width: min(360px, calc(100vw - 24px));
  }

  .goodbye-content {
    padding: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .exit-scene {
    height: 160svh;
  }

  .is-exit-enabled .desktop-host,
  .exit-macbook,
  .goodbye-content,
  .exit-actions,
  .loop-overlay {
    transition: opacity 120ms linear;
  }
}
```

- [ ] **Step 6: Import the stylesheet and verify**

Add after `desktop-interactions.css` in `src/home/main.js`:

```js
import './exit-transition.css';
```

Run:

```powershell
npx.cmd vitest run tests/unit/exit-transition.test.js tests/unit/home-state.test.js
npm.cmd run build
git diff --check
git diff -- src/home/exit-transition.js src/home/exit-transition.css src/home/home.js src/home/main.js tests/unit/exit-transition.test.js
git add src/home/exit-transition.js src/home/exit-transition.css src/home/home.js src/home/main.js tests/unit/exit-transition.test.js
git commit -m "feat: add reversible desktop exit scene"
```

Expected: focused unit tests and the dual-entry build pass.

---

### Task 3: Integrate desktop suspension, cue, scroll states, and rewind

**Files:**

- Modify: `src/home/desktop.js`
- Modify: `src/home/home.js`
- Create: `tests/e2e/home-exit-loop.spec.js`
- Modify: `tests/e2e/home-desktop.spec.js`
- Modify: `tests/e2e/home-windows.spec.js`
- Modify: `tests/e2e/home-desktop-interactions.spec.js`

- [ ] **Step 1: Write the failing reversible-exit E2E test**

Create `tests/e2e/home-exit-loop.spec.js` with these helpers and first test:

```js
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
    'data-home-state', 'desktop',
  );
}

test('keeps the desktop live at the top, locks during exit, and restores on rewind', async ({ page }) => {
  await openDesktop(page);
  const icon = page.locator('[data-desktop-icon="learning-notes"]');
  await icon.dblclick();
  await icon.click();
  const sticker = page.locator('[data-desktop-sticker="note"]');
  const stickerBox = await sticker.boundingBox();
  await page.mouse.move(stickerBox.x + 20, stickerBox.y + 20);
  await page.mouse.down();
  await page.mouse.move(stickerBox.x + 110, stickerBox.y + 90);
  await page.mouse.up();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await expect(icon).toHaveClass(/is-selected/);
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
  await expect(page.locator('[data-exit-cue]')).toBeVisible();

  await page.evaluate(() => window.__homeApp.seekExit(0.25));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'exiting',
  );
  await expect(page.locator('[data-desktop-host]')).toHaveAttribute('inert', '');
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await expect(icon).toHaveClass(/is-selected/);
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
  expect(await page.evaluate(() => window.__homeApp.getDesktopStarSnapshot().running))
    .toBe(false);

  await page.evaluate(() => window.__homeApp.seekExit(0));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'desktop',
  );
  await expect(page.locator('[data-desktop-host]')).not.toHaveAttribute('inert', '');
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  await expect(sticker).toHaveAttribute('data-position-mode', 'left');
});

test('uses native blank-desktop scroll and the cue for the same exit scene', async ({ page }) => {
  await openDesktop(page);
  const surface = await page.getByTestId('desktop-surface').boundingBox();
  await page.mouse.move(surface.x + surface.width * 0.62, surface.y + surface.height * 0.72);
  await page.mouse.wheel(0, 450);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'exiting',
  );
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' }));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'desktop',
  );
  await page.locator('[data-exit-cue]').focus();
  await expect(page.locator('[data-exit-cue]')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => window.__homeApp.getState()))
    .toBe('goodbye');
  await page.evaluate(() => window.__homeApp.seekExit(0.5));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'exiting',
  );
  await page.evaluate(() => window.__homeApp.seekExit(0));
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'desktop',
  );
});
```

- [ ] **Step 2: Run the E2E test and observe missing integration**

```powershell
npx.cmd playwright test tests/e2e/home-exit-loop.spec.js --workers=1
```

Expected: FAIL because `seekExit`, state callbacks, inert suspension, and cue activation are absent.

- [ ] **Step 3: Add the minimal desktop suspension API**

In `src/home/desktop.js`, change the desktop surface opening tag to:

```html
<div
  class="desktop-surface"
  data-testid="desktop-surface"
  tabindex="-1"
  aria-label="Learning OS desktop workspace"
>
```

Store `const shell = root.querySelector('.desktop-shell');` and replace the current `setActive` return member with:

```js
setActive: (active) => starField.setActive(active),
setInteractive(active) {
  root.inert = !active;
  shell.classList.toggle('is-suspended', !active);
  starField.setActive(active);
  return active;
},
focusSurface() {
  surface.focus({ preventScroll: true });
  return root.ownerDocument.activeElement === surface;
},
```

- [ ] **Step 4: Wire the exit controller in `createHomeApp`**

Import `createExitTransition`. Add `let exitTransition = null;` and use these exact orchestration functions:

```js
const applyHomeEvent = (event) => {
  const next = transitionHomeState(state, event);
  if (next === state) return false;
  setState(next);
  return true;
};

const onExitStart = () => {
  if (!applyHomeEvent(HOME_EVENTS.EXIT_START)) return false;
  elements.exitCue.hidden = true;
  desktop?.setInteractive(false);
  return true;
};

const onExitRewind = (phase) => {
  elements.goodbyeContent.setAttribute('aria-hidden', 'true');
  if (phase === 'exiting') {
    return applyHomeEvent(HOME_EVENTS.EXIT_REWIND);
  }
  if (!applyHomeEvent(HOME_EVENTS.EXIT_REWIND)) return false;
  elements.exitCue.hidden = false;
  desktop?.setInteractive(true);
  return true;
};

const onExitComplete = () => {
  if (!applyHomeEvent(HOME_EVENTS.EXIT_COMPLETE)) return false;
  elements.goodbyeContent.setAttribute('aria-hidden', 'false');
  elements.liveRegion.textContent = 'Session complete. You can begin another learning loop.';
  return true;
};
```

After desktop reaches `desktop` in `onZoomComplete`, replace `desktop?.setActive(true)` with:

```js
desktop?.setInteractive(true);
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
```

Add cue behavior:

```js
const onExitCueClick = () => {
  if (state !== HOME_STATES.DESKTOP) return;
  const rect = elements.exitScene.getBoundingClientRect();
  const distance = Math.max(0, rect.height - window.innerHeight);
  window.scrollTo({
    top: window.scrollY + rect.top + distance,
    behavior: reducedMotion ? 'auto' : 'smooth',
  });
};
```

Register and remove the cue listener with the existing app listeners. Destroy `exitTransition` before desktop in `destroy()`.

Expose inspection methods:

```js
seekExit: (progress) => exitTransition?.seek(progress) ?? false,
finishExit: () => exitTransition?.finish() ?? false,
getExitSnapshot: () => exitTransition?.getSnapshot() ?? {
  active: false,
  progress: 0,
  phase: 'desktop',
  framePending: false,
  geometry: null,
},
```

- [ ] **Step 5: Add regression assertions to existing suites**

In the existing desktop, window, and interaction E2E files, add one focused assertion per file:

```js
expect(await page.evaluate(() => window.scrollY)).toBe(0);
```

Place it after icon dragging, window-content scrolling, and sticker touch dragging respectively. These assertions fix the contract that existing interactions do not start the exit scene.

- [ ] **Step 6: Verify and commit**

```powershell
npx.cmd playwright test tests/e2e/home-exit-loop.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js tests/e2e/home-desktop-interactions.spec.js --workers=1
npx.cmd vitest run tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/desktop-stars.test.js tests/unit/desktop-stickers.test.js
git diff --check
git diff -- src/home/desktop.js src/home/home.js tests/e2e/home-exit-loop.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js tests/e2e/home-desktop-interactions.spec.js
git add src/home/desktop.js src/home/home.js tests/e2e/home-exit-loop.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js tests/e2e/home-desktop-interactions.spec.js
git commit -m "feat: integrate reversible desktop exit"
```

Expected: exit, desktop, windows, stars, icons, and stickers remain green.

---

### Task 4: Specify Goodbye input and loop lifecycle

**Files:**

- Create: `tests/unit/home-loop.test.js`
- Create: `src/home/home-loop.js`

- [ ] **Step 1: Write failing loop-intent and lifecycle tests**

Create `tests/unit/home-loop.test.js`:

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LOOP_TERMINAL_LINES,
  createLoopIntentTracker,
} from '../../src/home/home-loop.js';

describe('loop intent tracker', () => {
  it('fires once after 96px of positive wheel input', () => {
    const tracker = createLoopIntentTracker();
    expect(tracker.addWheel(40, 0)).toBe(false);
    expect(tracker.addWheel(55, 100)).toBe(false);
    expect(tracker.addWheel(1, 200)).toBe(true);
    expect(tracker.addWheel(200, 250)).toBe(false);
  });

  it('expires old wheel input and resets on reverse input', () => {
    const tracker = createLoopIntentTracker();
    expect(tracker.addWheel(80, 0)).toBe(false);
    expect(tracker.addWheel(20, 700)).toBe(false);
    expect(tracker.addWheel(-10, 710)).toBe(false);
    expect(tracker.getSnapshot().wheelDistance).toBe(0);
  });

  it('fires once after a 48px upward touch gesture', () => {
    const tracker = createLoopIntentTracker();
    tracker.startTouch(500, 0);
    expect(tracker.moveTouch(460, 100)).toBe(false);
    expect(tracker.moveTouch(452, 150)).toBe(true);
    expect(tracker.moveTouch(400, 200)).toBe(false);
  });

  it('resets all state for a new loop', () => {
    const tracker = createLoopIntentTracker();
    tracker.addWheel(96, 0);
    tracker.reset();
    expect(tracker.getSnapshot()).toEqual({
      locked: false,
      wheelDistance: 0,
      touchStartY: null,
      lastInputAt: null,
    });
  });
});

describe('loop terminal data', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('uses the approved generic restart content', () => {
    expect(LOOP_TERMINAL_LINES.map((line) => line.text)).toEqual([
      'learning-os restart --fresh',
      'closing previous workspace — done',
      'clearing transient desktop state — done',
      'mounting a new learning session — done',
      'ready — press Enter to return',
    ]);
  });
});
```

- [ ] **Step 2: Run the test and observe the missing module**

```powershell
npx.cmd vitest run tests/unit/home-loop.test.js
```

Expected: FAIL because `home-loop.js` does not exist.

- [ ] **Step 3: Implement terminal data and the pure tracker**

Create `src/home/home-loop.js`:

```js
export const LOOP_WHEEL_THRESHOLD = 96;
export const LOOP_TOUCH_THRESHOLD = 48;
export const LOOP_INPUT_WINDOW_MS = 600;

export const LOOP_TERMINAL_LINES = Object.freeze([
  { type: 'cmd', prompt: '~', prefix: '$', text: 'learning-os restart --fresh', showCursor: false, delayBefore: 160, delayAfter: 220 },
  { type: 'output', prompt: '', prefix: '', text: 'closing previous workspace — done', showCursor: false, delayBefore: 90, delayAfter: 160 },
  { type: 'output', prompt: '', prefix: '', text: 'clearing transient desktop state — done', showCursor: false, delayBefore: 90, delayAfter: 160 },
  { type: 'output', prompt: '', prefix: '', text: 'mounting a new learning session — done', showCursor: false, delayBefore: 90, delayAfter: 160 },
  { type: 'gold', prompt: '', prefix: '✓', text: 'ready — press Enter to return', showCursor: true, delayBefore: 90, delayAfter: 0 },
]);

export function createLoopIntentTracker({
  wheelThreshold = LOOP_WHEEL_THRESHOLD,
  touchThreshold = LOOP_TOUCH_THRESHOLD,
  inputWindowMs = LOOP_INPUT_WINDOW_MS,
} = {}) {
  let locked = false;
  let wheelDistance = 0;
  let touchStartY = null;
  let lastInputAt = null;

  const expired = (time) => lastInputAt !== null && time - lastInputAt > inputWindowMs;
  const trigger = () => {
    if (locked) return false;
    locked = true;
    return true;
  };

  return {
    addWheel(deltaY, time) {
      if (locked) return false;
      if (expired(time)) wheelDistance = 0;
      lastInputAt = time;
      if (deltaY <= 0) {
        wheelDistance = 0;
        return false;
      }
      wheelDistance = Math.min(wheelThreshold, wheelDistance + deltaY);
      return wheelDistance >= wheelThreshold ? trigger() : false;
    },
    startTouch(clientY, time) {
      if (locked) return false;
      touchStartY = clientY;
      lastInputAt = time;
      return true;
    },
    moveTouch(clientY, time) {
      if (locked || touchStartY === null) return false;
      if (expired(time)) {
        touchStartY = clientY;
        lastInputAt = time;
        return false;
      }
      lastInputAt = time;
      const distance = touchStartY - clientY;
      if (distance < 0) {
        touchStartY = clientY;
        return false;
      }
      return distance >= touchThreshold ? trigger() : false;
    },
    lock() {
      locked = true;
    },
    reset() {
      locked = false;
      wheelDistance = 0;
      touchStartY = null;
      lastInputAt = null;
    },
    getSnapshot() {
      return { locked, wheelDistance, touchStartY, lastInputAt };
    },
  };
}
```

- [ ] **Step 4: Verify and commit**

```powershell
npx.cmd vitest run tests/unit/home-loop.test.js
git diff --check
git diff -- src/home/home-loop.js tests/unit/home-loop.test.js
git add src/home/home-loop.js tests/unit/home-loop.test.js
git commit -m "test: specify home loop lifecycle"
```

---

### Task 5: Implement Goodbye, terminal replay, overlay handoff, and fresh desktop

**Files:**

- Modify: `tests/unit/home-loop.test.js`
- Modify: `src/home/home-loop.js`
- Modify: `src/home/home.js`
- Modify: `src/home/exit-transition.css`
- Modify: `tests/e2e/home-exit-loop.spec.js`

- [ ] **Step 1: Add failing controller tests**

Add `createHomeLoop` to the import from `home-loop.js`, then add this complete harness before the tests:

```js
function createFakeNode(documentRef) {
  const listeners = new Map();
  return {
    ownerDocument: documentRef,
    hidden: false,
    disabled: false,
    children: [],
    className: '',
    textContent: '',
    classList: {
      add: vi.fn(),
      remove: vi.fn(),
    },
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    append(...nodes) {
      this.children.push(...nodes);
    },
    replaceChildren(...nodes) {
      this.children = [...nodes];
    },
    setAttribute: vi.fn(),
    focus: vi.fn(),
    closest: vi.fn(() => null),
    dispatch(type, event = {}) {
      listeners.get(type)?.({ currentTarget: this, target: this, ...event });
    },
  };
}

function createLoopHarness() {
  const windowListeners = new Map();
  const documentRef = { createElement: null };
  documentRef.createElement = vi.fn(() => createFakeNode(documentRef));
  const sticky = createFakeNode(documentRef);
  const goodbyeContent = createFakeNode(documentRef);
  const terminal = createFakeNode(documentRef);
  const terminalLines = createFakeNode(documentRef);
  const backButton = createFakeNode(documentRef);
  const returnButton = createFakeNode(documentRef);
  const overlay = createFakeNode(documentRef);
  const liveRegion = createFakeNode(documentRef);
  const windowRef = {
    setTimeout,
    clearTimeout,
    requestAnimationFrame: (callback) => setTimeout(callback, 0),
    addEventListener: vi.fn((type, handler) => windowListeners.set(type, handler)),
    removeEventListener: vi.fn((type) => windowListeners.delete(type)),
  };
  return {
    sticky,
    goodbyeContent,
    terminal,
    terminalLines,
    backButton,
    returnButton,
    overlay,
    liveRegion,
    windowRef,
    windowListeners,
  };
}
```

Then add this test:

```js
it('deduplicates request, terminal completion, confirm, and return completion', async () => {
  const onRequest = vi.fn();
  const onGoodbyeCovered = vi.fn();
  const onTerminalComplete = vi.fn();
  const onConfirm = vi.fn();
  const onReturnCovered = vi.fn();
  const onComplete = vi.fn();
  const harness = createLoopHarness();
  const loop = createHomeLoop({
    ...harness,
    onRequest,
    onGoodbyeCovered,
    onTerminalComplete,
    onConfirm,
    onReturnCovered,
    onComplete,
  });
  loop.setGoodbyeActive(true);
  expect(loop.request()).toBe(true);
  expect(loop.request()).toBe(false);
  await vi.runAllTimersAsync();
  expect(onRequest).toHaveBeenCalledTimes(1);
  expect(onGoodbyeCovered).toHaveBeenCalledTimes(1);
  expect(onTerminalComplete).toHaveBeenCalledTimes(1);
  expect(loop.confirm()).toBe(true);
  expect(loop.confirm()).toBe(false);
  await vi.runAllTimersAsync();
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(onReturnCovered).toHaveBeenCalledTimes(1);
  expect(onComplete).toHaveBeenCalledTimes(1);
});
```

Use `vi.useFakeTimers()` in `beforeEach` and `vi.useRealTimers()` in `afterEach` so the timing is deterministic.

- [ ] **Step 2: Run the test and observe the missing controller**

```powershell
npx.cmd vitest run tests/unit/home-loop.test.js
```

Expected: FAIL because `createHomeLoop` is not exported.

- [ ] **Step 3: Implement `createHomeLoop`**

Add this import at the top of `src/home/home-loop.js`:

```js
import { appendTerminalLine, createTerminalSequence } from './terminal.js';
```

Then append this controller:

```js
export function createHomeLoop({
  sticky,
  goodbyeContent,
  terminal,
  terminalLines,
  backButton,
  returnButton,
  overlay,
  liveRegion,
  reducedMotion = false,
  windowRef = window,
  onRequest = () => {},
  onGoodbyeCovered = () => {},
  onTerminalComplete = () => {},
  onConfirm = () => {},
  onReturnCovered = () => {},
  onComplete = () => {},
}) {
  const tracker = createLoopIntentTracker();
  const timers = new Set();
  let goodbyeActive = false;
  let requested = false;
  let ready = false;
  let confirming = false;
  let destroyed = false;
  let sequence = null;
  let terminalStarted = false;

  const setTimer = (callback, delay) => {
    const id = windowRef.setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
    return id;
  };

  const startTerminal = () => {
    if (destroyed || terminalStarted) return;
    terminalStarted = true;
    onGoodbyeCovered();
    goodbyeContent.hidden = true;
    terminal.hidden = false;
    terminalLines.replaceChildren();
    sequence = createTerminalSequence({
      lines: reducedMotion
        ? LOOP_TERMINAL_LINES.map((line) => ({ ...line, delayBefore: 10, delayAfter: 10 }))
        : LOOP_TERMINAL_LINES,
      onReveal: (line) => appendTerminalLine(terminalLines, line),
      onComplete() {
        if (destroyed || ready) return;
        ready = true;
        returnButton.hidden = false;
        returnButton.focus({ preventScroll: true });
        onTerminalComplete();
      },
      completionDelay: reducedMotion ? 10 : 240,
    });
    sequence.start();
  };

  const request = () => {
    if (destroyed || !goodbyeActive || requested) return false;
    requested = true;
    tracker.lock();
    backButton.disabled = true;
    sticky.classList.add('is-loop-requested');
    onRequest();
    setTimer(startTerminal, reducedMotion ? 80 : 240);
    return true;
  };

  const confirm = () => {
    if (destroyed || !ready || confirming) return false;
    confirming = true;
    onConfirm();
    overlay.classList.add('is-covering');
    setTimer(() => {
      onReturnCovered();
      windowRef.requestAnimationFrame(() => {
        overlay.classList.remove('is-covering');
        setTimer(onComplete, reducedMotion ? 80 : 180);
      });
    }, reducedMotion ? 80 : 220);
    return true;
  };

  const onBackClick = () => request();
  const onReturnClick = () => confirm();
  const onWheel = (event) => {
    if (!goodbyeActive || requested) return;
    if (tracker.addWheel(event.deltaY, event.timeStamp)) request();
  };
  const onPointerDown = (event) => {
    if (!goodbyeActive || requested || event.pointerType !== 'touch') return;
    if (event.target.closest?.('button, a, input, textarea, select, iframe')) return;
    tracker.startTouch(event.clientY, event.timeStamp);
  };
  const onPointerMove = (event) => {
    if (!goodbyeActive || requested || event.pointerType !== 'touch') return;
    if (tracker.moveTouch(event.clientY, event.timeStamp)) request();
  };

  backButton.addEventListener('click', onBackClick);
  returnButton.addEventListener('click', onReturnClick);
  windowRef.addEventListener('wheel', onWheel, { passive: true });
  sticky.addEventListener('pointerdown', onPointerDown);
  sticky.addEventListener('pointermove', onPointerMove);

  const reset = () => {
    timers.forEach((id) => windowRef.clearTimeout(id));
    timers.clear();
    sequence?.cancel();
    sequence = null;
    tracker.reset();
    goodbyeActive = false;
    requested = false;
    ready = false;
    confirming = false;
    terminalStarted = false;
    sticky.classList.remove('is-loop-requested');
    overlay.classList.remove('is-covering');
    goodbyeContent.hidden = false;
    terminal.hidden = true;
    returnButton.hidden = true;
    backButton.disabled = true;
    terminalLines.replaceChildren();
    goodbyeContent.setAttribute('aria-hidden', 'true');
    liveRegion.textContent = '';
    return true;
  };

  return {
    setGoodbyeActive(active) {
      goodbyeActive = Boolean(active) && !requested;
      backButton.disabled = !goodbyeActive;
      goodbyeContent.setAttribute('aria-hidden', goodbyeActive ? 'false' : 'true');
      if (goodbyeActive) liveRegion.textContent = 'Session complete. You can restart.';
      return goodbyeActive;
    },
    request,
    finishTyping() {
      if (!requested || ready) return false;
      if (!terminalStarted) startTerminal();
      sequence.finish();
      return true;
    },
    confirm,
    getSnapshot() {
      return {
        goodbyeActive,
        requested,
        ready,
        confirming,
        intent: tracker.getSnapshot(),
      };
    },
    reset,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      reset();
      backButton.removeEventListener('click', onBackClick);
      returnButton.removeEventListener('click', onReturnClick);
      windowRef.removeEventListener('wheel', onWheel);
      sticky.removeEventListener('pointerdown', onPointerDown);
      sticky.removeEventListener('pointermove', onPointerMove);
    },
  };
}
```

- [ ] **Step 4: Orchestrate the loop in `home.js`**

Import `createHomeLoop`. Add `let homeLoop = null;` and a `mountDesktop()` helper:

```js
const mountDesktop = () => {
  elements.desktopHost.replaceChildren();
  desktop = createDesktop(elements.desktopHost, {
    ...options.desktopOptions,
    reducedMotion: options.desktopOptions?.reducedMotion ?? reducedMotion,
  });
  return desktop;
};
```

Use `mountDesktop()` instead of the direct `createDesktop` call in `onLaunchComplete`.

Create the loop once after `renderHomeShell`:

```js
homeLoop = createHomeLoop({
  sticky: elements.exitSticky,
  goodbyeContent: elements.goodbyeContent,
  terminal: elements.loopTerminal,
  terminalLines: elements.loopTerminalLines,
  backButton: elements.backButton,
  returnButton: elements.loopReturn,
  overlay: elements.loopOverlay,
  liveRegion: elements.liveRegion,
  reducedMotion,
  onRequest() {
    if (!applyHomeEvent(HOME_EVENTS.LOOP_REQUEST)) return;
    exitTransition?.setLocked(true);
  },
  onGoodbyeCovered() {
    desktop?.destroy();
    desktop = null;
    elements.desktopHost.replaceChildren();
  },
  onTerminalComplete() {
    applyHomeEvent(HOME_EVENTS.LOOP_TERMINAL_COMPLETE);
  },
  onConfirm() {
    applyHomeEvent(HOME_EVENTS.LOOP_CONFIRM);
  },
  onReturnCovered() {
    exitTransition?.reset();
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    mountDesktop();
    desktop.setInteractive(false);
  },
  onComplete() {
    if (!applyHomeEvent(HOME_EVENTS.LOOP_COMPLETE)) return;
    homeLoop.reset();
    exitTransition?.setLocked(false);
    desktop?.setInteractive(true);
    desktop?.focusSurface();
    elements.exitCue.hidden = false;
  },
});
```

In `onExitComplete`, call `homeLoop.setGoodbyeActive(true)`. In `onExitRewind`, call `homeLoop.setGoodbyeActive(false)` before changing state.

Extend the existing keydown handler:

```js
if (state === HOME_STATES.LOOP_READY && event.key === 'Enter') {
  event.preventDefault();
  homeLoop.confirm();
}
```

Expose:

```js
finishLoopTyping: () => homeLoop?.finishTyping() ?? false,
confirmLoop: () => homeLoop?.confirm() ?? false,
getLoopSnapshot: () => homeLoop?.getSnapshot() ?? {
  goodbyeActive: false,
  requested: false,
  ready: false,
  confirming: false,
  intent: null,
},
```

Destroy `homeLoop` before exit transition and desktop.

- [ ] **Step 5: Add exact loop visual states**

Append to `src/home/exit-transition.css`:

```css
.exit-sticky.is-loop-requested .goodbye-content,
.exit-sticky.is-loop-requested .exit-actions {
  opacity: 0;
  transition: opacity 240ms ease;
}

.loop-terminal {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-rows: 34px 1fr;
  color: #dbeafe;
  background: #071126;
  font: 500 clamp(0.58rem, 1.3vw, 0.76rem)/1.55 'Fira Code Variable', monospace;
}

.loop-terminal__chrome {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 0 12px;
  background: #101f38;
}

.loop-terminal__chrome span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f8d95b;
}

.loop-terminal__chrome strong {
  margin-left: 4px;
  color: rgb(219 234 254 / 64%);
  font-weight: 500;
}

.loop-terminal__body {
  min-height: 0;
  display: grid;
  align-content: center;
  gap: 14px;
  padding: clamp(14px, 3vw, 28px);
  overflow: hidden;
}

[data-loop-terminal-lines] {
  display: grid;
  gap: 5px;
}

[data-loop-return] {
  justify-self: start;
}
```

- [ ] **Step 6: Add complete loop E2E coverage**

Append tests to `tests/e2e/home-exit-loop.spec.js` that perform these exact assertions:

```js
test('reaches Goodbye and deduplicates Back to Start', async ({ page }) => {
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'goodbye',
  );
  await expect(page.locator('[data-loop-live-region]'))
    .toContainText('Session complete');
  const back = page.locator('[data-back-to-start]');
  await back.click();
  await back.click({ force: true });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'loopTyping',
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
    'data-home-state', 'loopTyping',
  );
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'loopReady',
  );
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.clock.runFor(500);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'desktop',
  );
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await expect(page.locator('[data-desktop-icon][aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('[data-desktop-sticker="note"]'))
    .not.toHaveAttribute('data-position-mode', 'left');
  await expect(page.getByTestId('desktop-surface')).toBeFocused();
});
```

Add these two exact tests:

```js
test('starts one loop after 96px of continued wheel input', async ({ page }) => {
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.evaluate(() => {
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 48 }));
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 48 }));
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 200 }));
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'loopTyping',
  );
  expect(await page.evaluate(() => window.__homeApp.getLoopSnapshot().requested)).toBe(true);
});

test('starts one loop after a 48px Goodbye touch continuation', async ({ page }) => {
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-exit-sticky]').evaluate((element) => {
    element.dispatchEvent(new PointerEvent('pointerdown', {
      bubbles: true,
      pointerType: 'touch',
      pointerId: 4,
      clientY: 300,
    }));
    element.dispatchEvent(new PointerEvent('pointermove', {
      bubbles: true,
      pointerType: 'touch',
      pointerId: 4,
      clientY: 252,
    }));
    element.dispatchEvent(new PointerEvent('pointermove', {
      bubbles: true,
      pointerType: 'touch',
      pointerId: 4,
      clientY: 180,
    }));
  });
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'loopTyping',
  );
  expect(await page.evaluate(() => window.__homeApp.getLoopSnapshot().requested)).toBe(true);
});
```

- [ ] **Step 7: Verify and commit**

```powershell
npx.cmd vitest run tests/unit/home-loop.test.js tests/unit/home-state.test.js tests/unit/exit-transition.test.js
npx.cmd playwright test tests/e2e/home-exit-loop.spec.js --workers=1
git diff --check
git diff -- src/home/home-loop.js src/home/home.js src/home/exit-transition.css tests/unit/home-loop.test.js tests/e2e/home-exit-loop.spec.js
git add src/home/home-loop.js src/home/home.js src/home/exit-transition.css tests/unit/home-loop.test.js tests/e2e/home-exit-loop.spec.js
git commit -m "feat: add goodbye and restart loop"
```

---

### Task 6: Complete responsive, reduced-motion, repeat-loop, and regression coverage

**Files:**

- Modify: `tests/e2e/home-exit-loop.spec.js`
- Modify: `src/home/exit-transition.css`
- Modify fifth-batch implementation only when a new failing test demonstrates a defect

- [ ] **Step 1: Add the failing full-flow matrix**

Add this shared helper:

```js
async function completeLoop(page) {
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await page.keyboard.press('Enter');
  await page.clock.runFor(500);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'desktop',
  );
}
```

Then add the two-loop test:

```js
test('completes two full exit and restart loops', async ({ page }) => {
  await openDesktop(page);
  await completeLoop(page);
  await completeLoop(page);
  expect(await page.evaluate(() => window.__homeApp.getState())).toBe('desktop');
  await expect(page.locator('[data-desktop-window]')).toHaveCount(0);
  await expect(page.locator('[data-exit-cue]')).toBeVisible();
});
```

Add the reduced-motion test:

```js
test('uses a discrete Goodbye crossfade under reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openDesktop(page);
  await page.evaluate(() => window.__homeApp.seekExit(0.1));
  expect(await page.getByTestId('home-experience').evaluate((element) => ({
    desktopOpacity: element.style.getPropertyValue('--exit-desktop-opacity'),
    goodbyeOpacity: element.style.getPropertyValue('--exit-goodbye-opacity'),
  }))).toEqual({ desktopOpacity: '1', goodbyeOpacity: '0' });
  await page.evaluate(() => window.__homeApp.seekExit(0.25));
  expect(await page.getByTestId('home-experience').evaluate((element) => ({
    desktopOpacity: element.style.getPropertyValue('--exit-desktop-opacity'),
    goodbyeOpacity: element.style.getPropertyValue('--exit-goodbye-opacity'),
  }))).toEqual({ desktopOpacity: '0', goodbyeOpacity: '1' });
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await page.locator('[data-loop-return]').click();
  await page.clock.runFor(220);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state', 'desktop',
  );
});
```

Add the touch-enabled mobile block:

```js
test.describe('mobile exit and loop', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('keeps cue, Goodbye, touch restart, and fresh desktop operable', async ({ page }) => {
    await openDesktop(page);
    await expect(page.locator('[data-exit-cue]')).toBeVisible();
    await page.evaluate(() => window.__homeApp.finishExit());
    const backBox = await page.locator('[data-back-to-start]').boundingBox();
    expect(backBox.height).toBeGreaterThanOrEqual(44);
    await page.locator('[data-exit-sticky]').evaluate((element) => {
      element.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 8,
        clientY: 340,
      }));
      element.dispatchEvent(new PointerEvent('pointermove', {
        bubbles: true,
        pointerType: 'touch',
        pointerId: 8,
        clientY: 292,
      }));
    });
    await page.evaluate(() => window.__homeApp.finishLoopTyping());
    const returnBox = await page.locator('[data-loop-return]').boundingBox();
    expect(returnBox.height).toBeGreaterThanOrEqual(44);
    await page.locator('[data-loop-return]').click();
    await page.clock.runFor(500);
    await expect(page.getByTestId('home-experience')).toHaveAttribute(
      'data-home-state', 'desktop',
    );
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
});
```

Add the 1280×720 overflow test:

```js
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
```

Add the post-loop regression test:

```js
test('keeps window, icon, star, and sticker behavior after a completed loop', async ({ page }) => {
  await openDesktop(page);
  await completeLoop(page);
  const icon = page.locator('[data-desktop-icon="learning-notes"]');
  await icon.click();
  await expect(icon).toHaveClass(/is-selected/);
  await icon.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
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
```

Add the error audit:

```js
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
```

- [ ] **Step 2: Run the matrix and observe failures**

```powershell
npx.cmd playwright test tests/e2e/home-exit-loop.spec.js --workers=1
```

Expected: new cases fail until responsive spacing, timing, reset, or input isolation is complete.

- [ ] **Step 3: Apply the responsive and safety rules required by the matrix**

Append these exact rules to `src/home/exit-transition.css`:

```css
.exit-actions {
  width: min(420px, calc(100vw - 24px));
}

.desktop-icon,
.desktop-sticker,
[data-window-titlebar],
[data-window-resize],
[data-window-close],
[data-window-external] {
  overscroll-behavior: contain;
}

@media (max-width: 520px) {
  .exit-actions {
    bottom: max(16px, env(safe-area-inset-bottom));
  }

  .exit-actions p {
    max-width: 28ch;
    text-align: center;
  }

  .loop-terminal__body {
    padding: 12px;
  }

  [data-loop-return] {
    min-height: 44px;
  }
}

@media (max-height: 740px) and (min-width: 521px) {
  .exit-sticky {
    padding-block: 18px 76px;
  }

  .exit-macbook {
    --exit-machine-width: min(610px, calc(100vw - 48px));
  }
}
```

If a matrix test still fails, fix only the demonstrated fifth-batch reset, threshold, focus, or Resize defect and add a focused failing unit assertion before changing implementation. Do not refactor existing icon, window, star, or sticker controllers.

- [ ] **Step 4: Run complete home regression**

```powershell
npx.cmd vitest run tests/unit/home-state.test.js tests/unit/exit-transition.test.js tests/unit/home-loop.test.js tests/unit/window-manager.test.js tests/unit/window-resources.test.js tests/unit/desktop-icons.test.js tests/unit/desktop-stars.test.js tests/unit/desktop-stickers.test.js
npx.cmd playwright test tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js tests/e2e/home-desktop-interactions.spec.js tests/e2e/home-exit-loop.spec.js --workers=1
git diff --check
git diff -- src/home tests/unit tests/e2e
git add src/home tests/unit tests/e2e
git commit -m "test: verify complete home narrative loop"
```

Expected: all Home batches pass together, including two consecutive loops.

---

### Task 7: Add and approve six deterministic visual states

**Files:**

- Modify: `tests/visual/home.visual.spec.js`
- Create: six PNG files under `tests/visual/home.visual.spec.js-snapshots/`

- [ ] **Step 1: Add exact visual scenarios**

Reuse the existing fixed clock and desktop-entry helper. Add:

```js
test('home exit at 25 percent on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.evaluate(() => window.__homeApp.seekExit(0.25));
  await expect(page).toHaveScreenshot('home-exit-25-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('home exit at 50 percent on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.evaluate(() => window.__homeApp.seekExit(0.5));
  await expect(page).toHaveScreenshot('home-exit-50-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});
```

Add the remaining four tests:

```js
test('home Goodbye on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page).toHaveScreenshot('home-goodbye-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('home loop terminal ready on 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await page.locator('[data-back-to-start]').click();
  await page.evaluate(() => window.__homeApp.finishLoopTyping());
  await expect(page).toHaveScreenshot('home-loop-ready-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('home Goodbye on 1280x720', async ({ page }) => {
  await openVisualHome(page, { width: 1280, height: 720 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page).toHaveScreenshot('home-goodbye-1280x720.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('home Goodbye on 390x844', async ({ page }) => {
  await openVisualHome(page, { width: 390, height: 844 });
  await enterVisualZoom(page);
  await page.evaluate(() => window.__homeApp.finishExit());
  await expect(page).toHaveScreenshot('home-goodbye-390x844.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});
```

Fix time, fonts, exit progress, open-window state, and terminal readiness before every screenshot. Do not use arbitrary `waitForTimeout` to catch a transition midpoint.

- [ ] **Step 2: Generate candidate baselines**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --update-snapshots --workers=1
```

- [ ] **Step 3: Inspect every new and changed image**

Verify:

- the real open window remains visible during 25% and 50% shrink;
- desktop proportions are not stretched;
- MacBook chassis and screen align;
- Goodbye hierarchy and CTA are clear;
- loop terminal text fits without clipping;
- 1280×720 and 390×844 keep CTA and safe area visible;
- no horizontal overflow or accidental old-desktop frame appears.

If any existing snapshot changes unintentionally, fix the implementation and regenerate only the affected baseline.

- [ ] **Step 4: Run visual regression without update mode and commit**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --workers=1
git diff --check
git add tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve exit and loop visuals"
```

---

### Task 8: Run the full gate and record verification

**Files:**

- Create: `docs/superpowers/plans/2026-07-13-os-home-fifth-batch-verification.md`
- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`

- [ ] **Step 1: Run all unit tests**

```powershell
npm.cmd test
```

Record exact file count, test count, and duration.

- [ ] **Step 2: Run full E2E and independent performance**

```powershell
npm.cmd run test:e2e
```

Record non-performance count, performance count, duration, Canvas layer mutations, and long-task result.

- [ ] **Step 3: Run all visual regression**

```powershell
npm.cmd run test:visual
```

Record exact total and the six new approved snapshot names.

- [ ] **Step 4: Build both entries**

```powershell
npm.cmd run build
Get-ChildItem dist
```

Expected: `dist/index.html` and `dist/infinite-canvas.html` exist.

- [ ] **Step 5: Audit rules, scope, and repository state**

```powershell
git diff --check
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
git diff --name-status feature/os-home...HEAD
git diff --name-only feature/os-home...HEAD -- src/canvas src/styles/canvas.css src/main.js
git status --short
```

Expected: no Canvas implementation changes, no Works/router/phase-five files, and only fifth-batch files plus approved docs/rules.

- [ ] **Step 6: Write the verification record**

Create `docs/superpowers/plans/2026-07-13-os-home-fifth-batch-verification.md` containing:

- implementation base and final commit;
- exact unit, E2E, performance, visual, and build results;
- two-complete-loop result;
- Back, wheel, touch, keyboard, cue, rewind, and fresh-desktop results;
- reduced-motion result;
- 1440×900, 1280×720, and 390×844 results;
- pageerror and console-error result;
- six visual baseline names and manual review result;
- Infinite Canvas regression and performance result;
- matching `CLAUDE.md`/`AGENTS.md` SHA-256;
- explicit confirmation that Works, routing, phase five, persistence, audio, and new desktop resources remain unimplemented.

- [ ] **Step 7: Mark Stage 3 complete in the rule mirror**

Only after every gate passes, update `CLAUDE.md` to state that OS Home Stage 3 batches one through five are complete and that no new scope may begin without the next approved specification and plan. Regenerate `AGENTS.md`:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

- [ ] **Step 8: Commit final verification**

```powershell
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-13-os-home-fifth-batch-verification.md
git commit -m "docs: mark os home fifth batch complete"
git status --short
```

Expected: worktree clean. Do not merge into `feature/os-home` without explicit user approval.

## Completion gate

The fifth batch is complete only when:

- 18.13 and 18.14 have direct implementation and test coverage.
- Exit is reversible before loop start and preserves the live pre-exit desktop.
- Old desktop is inert during exit and fully restored at progress zero.
- Goodbye button, wheel, and touch entries deduplicate into one loop request.
- Loop terminal, Enter/CTA confirm, old-desktop destroy, new-desktop create, and loop completion each happen once.
- A fresh default desktop appears without replaying intro, progress, or zoom-in.
- Two consecutive complete loops pass.
- Reduced motion, keyboard, 1440×900, 1280×720, and 390×844 pass.
- Unit, E2E, visual, performance, and dual-entry build gates pass.
- Infinite Canvas and all previous OS Home batches remain green.
- Rules are mirrored, scope is clean, and the worktree is clean.

Stop after this gate and request explicit approval before merging or beginning Works/routing/phase-five work.
