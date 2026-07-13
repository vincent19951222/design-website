# OS Home Fourth Batch Implementation Plan

> **For agentic workers:** Execute this plan task-by-task with the approved inline-execution workflow. Keep each checkbox observable, run the named verification before continuing, review the diff, and commit at every task boundary.

**Goal:** Upgrade the existing OS desktop with one lifecycle-aware DOM star field and two bounded draggable stickers while preserving the completed icon system and third-batch window system.

**Architecture:** Keep star motion and sticker dragging in separate controllers. `desktop-stars.js` owns deterministic star math, one shared pointer state, one `requestAnimationFrame`, transient stars, visibility, reduced motion, and cleanup. `desktop-stickers.js` owns thresholded Pointer Event dragging, initial-position conversion, bounds, Resize reclamping, and cleanup. `desktop.js` only assembles controllers and forwards lifecycle and inspection methods; `home.js` activates them only after the home state reaches `desktop`.

**Tech Stack:** Vanilla JavaScript ES modules, Vite, DOM/CSS transforms, Pointer Events, Vitest, Playwright, and Playwright screenshot assertions.

## Hard implementation precondition

Do not begin Task 1 until all of the following are true:

- The third-batch window system has been implemented, fully verified, and fully incorporated into `feature/os-home`.
- `feature/os-home` contains the approved third-batch spec and plan as well as its final implementation commits.
- The fourth-batch implementation branch and worktree have been recreated from that latest `feature/os-home`; do not implement directly on the current planning branch based on `090999e`.
- The final third-batch DOM selectors, public controller APIs, and z-index values have been compared with the fourth-batch design spec. If they differ, update this spec and plan before product code.
- The third-batch worktree has not been reset, overwritten, staged, or committed by the fourth-batch session.

Recommended preparation after the user explicitly approves implementation:

```powershell
Set-Location E:\Projects\design-website
git status --short
git rev-parse --short feature/os-home
git log -1 --oneline feature/os-home
git worktree list
```

Expected: `feature/os-home` points at the accepted third-batch result and all worktrees are understood. Preserve the two planning commits when recreating the implementation branch; use the repository's agreed merge or cherry-pick workflow rather than discarding them.

## Global constraints

- Cover only master-plan sections 18.11 and 18.12.
- Do not implement 18.13 exit scrolling, `zoomingOut`, 18.14 Goodbye, Back to Start, looping, Works pages, Hash Router, or phase-five integration.
- Do not modify `src/canvas/**`, `src/styles/canvas.css`, or Infinite Canvas behavior.
- Do not change home state names or transitions.
- Do not change desktop icon selection, dragging, touch-open, or open-intent contracts.
- Do not add window features or alter trusted window resource behavior.
- Use the 18 existing DOM stars and the 2 existing sticker elements; do not add Canvas/WebGL, a particle engine, persistence, snapping, inertia, sticker creation, sticker editing, or sticker Resize.
- Use one shared star pointer state and one star animation loop. Never add one listener or one animation loop per star.
- Every behavior change follows failing test → minimal implementation → focused regression → diff review → task-level commit.
- Use generic learning content and do not copy Esther's personal text, images, or brand assets.

## File map

### Create

- `src/home/desktop-stars.js`
- `src/home/desktop-stickers.js`
- `src/home/desktop-interactions.css`
- `tests/unit/desktop-stars.test.js`
- `tests/unit/desktop-stickers.test.js`
- `tests/e2e/home-desktop-interactions.spec.js`
- Five Windows Chromium snapshots under `tests/visual/home.visual.spec.js-snapshots/`

### Modify

- `CLAUDE.md`
- `AGENTS.md`, regenerated from `CLAUDE.md`
- `src/home/main.js`
- `src/home/home.js`
- `src/home/desktop.js`
- `tests/e2e/home-desktop.spec.js`
- `tests/e2e/home-windows.spec.js`
- `tests/visual/home.visual.spec.js`
- `docs/superpowers/plans/2026-07-13-os-home-fourth-batch-verification.md`, created only in the final task

### Must not change

- `src/canvas/**`
- `src/styles/canvas.css`
- `src/main.js`
- Home intro, launch, or zoom transition modules
- Desktop icon behavior
- Window resource or manager behavior, except test-only inspection if the final third-batch API requires it and the user approves the spec adjustment first

---

## Task 1: Specify deterministic star math

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Create: `tests/unit/desktop-stars.test.js`
- Create: `src/home/desktop-stars.js`

- [ ] **Step 1: Mark the approved implementation scope**

After user approval and branch recreation, change the active scope sentence in `CLAUDE.md` from planning to implementation. Keep the third-batch prerequisite as completed context and retain all fourth-batch exclusions. Then run:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Expected: the hashes match.

- [ ] **Step 2: Write failing pure-math tests**

Create `tests/unit/desktop-stars.test.js` with tests for these exports:

```js
import { describe, expect, it } from 'vitest';
import {
  calculateRepulsion,
  deriveStarMotion,
  getStarBasePoint,
  renderStarFrame,
} from '../../src/home/desktop-stars.js';

describe('desktop star math', () => {
  it('returns no repulsion outside the radius', () => {
    expect(calculateRepulsion(
      { x: 100, y: 100 },
      { x: 220, y: 100, active: true, pointerType: 'mouse' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 0, y: 0 });
  });

  it('uses squared falloff away from the pointer', () => {
    expect(calculateRepulsion(
      { x: 148, y: 100 },
      { x: 100, y: 100, active: true, pointerType: 'pen' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 5.5, y: 0 });
  });

  it('uses a finite deterministic fallback when positions overlap', () => {
    const result = calculateRepulsion(
      { x: 100, y: 100 },
      { x: 100, y: 100, active: true, pointerType: 'mouse' },
      { radius: 96, maxOffset: 22, fallbackAngle: Math.PI / 2 },
    );
    expect(result.x).toBeCloseTo(0, 5);
    expect(result.y).toBeCloseTo(22, 5);
  });

  it('disables proximity for touch', () => {
    expect(calculateRepulsion(
      { x: 100, y: 100 },
      { x: 101, y: 100, active: true, pointerType: 'touch' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 0, y: 0 });
  });

  it('derives stable parameters from only the star index', () => {
    expect(deriveStarMotion(4)).toEqual(deriveStarMotion(4));
    expect(deriveStarMotion(4)).not.toEqual(deriveStarMotion(5));
  });

  it('maps percentage positions through the latest surface size', () => {
    expect(getStarBasePoint({ x: 25, y: 75 }, { width: 800, height: 400 }))
      .toEqual({ x: 200, y: 300 });
    expect(getStarBasePoint({ x: 25, y: 75 }, { width: 400, height: 200 }))
      .toEqual({ x: 100, y: 150 });
  });

  it('renders the same frame for the same inputs', () => {
    const input = {
      timeMs: 2400,
      star: { x: 25, y: 75, opacity: 0.7 },
      motion: deriveStarMotion(3),
      surface: { width: 800, height: 400 },
      pointer: { x: 200, y: 220, active: true, pointerType: 'mouse' },
      radius: 96,
      maxOffset: 22,
    };
    expect(renderStarFrame(input)).toEqual(renderStarFrame(input));
  });
});
```

- [ ] **Step 3: Run the focused test and observe the missing module**

```powershell
npx.cmd vitest run tests/unit/desktop-stars.test.js
```

Expected: FAIL because `src/home/desktop-stars.js` does not exist.

- [ ] **Step 4: Implement only the pure star exports**

Create `src/home/desktop-stars.js` with constants `DESKTOP_STAR_RADIUS = 96`, `SMALL_DESKTOP_STAR_RADIUS = 84`, and `DESKTOP_STAR_MAX_OFFSET = 22`. Export these exact pure-function signatures:

- `deriveStarMotion(index)`
- `getStarBasePoint(star, surface)`
- `calculateRepulsion(point, pointer, options)`
- `renderStarFrame(input)`

Implementation requirements:

- `deriveStarMotion(index)` returns deterministic `phase`, `swayAmplitude`, `swayPeriod`, `twinklePeriod`, and `fallbackAngle`; use arithmetic based only on `index`, with amplitude in 1–3px and periods in the spec ranges.
- `calculateRepulsion` returns zero for inactive pointer, touch, non-finite coordinates, or distance at or beyond radius.
- Inside the radius, use `(1 - distance / radius) ** 2 * maxOffset` and normalize the vector from pointer to star.
- At distance zero, use `fallbackAngle`.
- `renderStarFrame` combines sway, repulsion, and opacity without reading DOM.

- [ ] **Step 5: Verify, review, and commit**

```powershell
npx.cmd vitest run tests/unit/desktop-stars.test.js
git diff --check
git diff -- src/home/desktop-stars.js tests/unit/desktop-stars.test.js CLAUDE.md AGENTS.md
git add CLAUDE.md AGENTS.md src/home/desktop-stars.js tests/unit/desktop-stars.test.js
git commit -m "test: specify desktop star motion"
```

Expected: focused tests pass; only Task 1 files are committed.

---

## Task 2: Add the lifecycle-aware single-rAF star field

**Files:**

- Modify: `tests/unit/desktop-stars.test.js`
- Modify: `src/home/desktop-stars.js`
- Modify: `src/home/desktop.js`
- Modify: `src/home/home.js`
- Create: `src/home/desktop-interactions.css`
- Modify: `src/home/main.js`

- [ ] **Step 1: Add failing controller lifecycle tests**

Use a small DOM fixture containing a surface and two `[data-desktop-star]` nodes. Inject `requestFrame`, `cancelFrame`, `documentRef`, and `windowRef` into `createDesktopStarField`. Cover:

- initial inactive state schedules no frame;
- `setActive(true)` while visible and not reduced-motion schedules exactly one frame;
- repeated activation does not schedule another loop;
- `visibilitychange` to hidden cancels; visible schedules exactly one replacement;
- Resize invalidates the cached surface size and the next rendered frame uses the new size;
- reduced motion never schedules;
- `destroy()` is idempotent and prevents later restart.

Assert the public snapshot shape exactly:

```js
expect(field.getSnapshot()).toEqual({
  active: true,
  running: true,
  pointer: { x: 0, y: 0, active: false, pointerType: 'mouse' },
  transientCount: 0,
});
```

- [ ] **Step 2: Run the focused test and observe the missing controller**

```powershell
npx.cmd vitest run tests/unit/desktop-stars.test.js
```

Expected: FAIL because `createDesktopStarField` is not exported.

- [ ] **Step 3: Implement the controller with injected platform functions**

Export `createDesktopStarField(options)`. Its required options are `surface`, `stars`, and `starData`; optional injected platform members are `reducedMotion`, `requestFrame`, `cancelFrame`, `windowRef`, `documentRef`, `setTimer`, and `clearTimer`. In production, default those members to the corresponding browser APIs. Return methods `setActive(active)`, `seek(timeMs)`, `setPointerForTest(pointer)`, `getSnapshot()`, and `destroy()`.

Implementation requirements:

- Cache one surface rect on activation, pointer enter, and the coalesced Resize callback.
- Use the existing `DESKTOP_STARS` data passed from `desktop.js`.
- Store pointer coordinates relative to the surface from one `pointermove` listener and clear proximity on `pointerleave`.
- Never call each star's `getBoundingClientRect()`.
- One frame calls `renderStarFrame` for all 18 stars and writes only transform and opacity.
- `seek(timeMs)` cancels the automatic loop and renders exactly one deterministic frame.
- `setPointerForTest` mutates only cached test state and never dispatches product events.

- [ ] **Step 4: Wire lifecycle without changing home states**

In `src/home/desktop.js`:

- query `[data-desktop-star]`;
- create the star field inactive;
- return `setActive(active)`, `seekStars(timeMs)`, `setStarPointerForTest(pointer)`, and `getStarSnapshot()`;
- destroy the star field before clearing desktop-owned resources.

In `src/home/home.js`:

- call `desktop.setActive(true)` only when the state has successfully transitioned to `desktop`;
- keep intro, launching, and zooming states inactive;
- expose test-only forwarding through the existing `window.__homeApp` object using explicit methods, not a product control.

In `src/home/main.js`, import `./desktop-interactions.css` after the existing home and window CSS imports.

Create `src/home/desktop-interactions.css` with star transform hints only:

```css
.desktop-stars,
[data-desktop-star] {
  pointer-events: none;
}

[data-desktop-star] {
  will-change: transform, opacity;
}
```

Do not add transient-star or sticker behavior yet.

- [ ] **Step 5: Verify, review, and commit**

```powershell
npx.cmd vitest run tests/unit/desktop-stars.test.js tests/unit/home-state.test.js
npx.cmd playwright test tests/e2e/home-desktop.spec.js --workers=1
git diff --check
git diff -- src/home/desktop-stars.js src/home/desktop.js src/home/home.js src/home/main.js src/home/desktop-interactions.css tests/unit/desktop-stars.test.js
git add src/home/desktop-stars.js src/home/desktop.js src/home/home.js src/home/main.js src/home/desktop-interactions.css tests/unit/desktop-stars.test.js
git commit -m "feat: add lifecycle-aware star field"
```

Expected: star and home-state tests pass; the existing desktop E2E remains green.

---

## Task 3: Add guarded transient stars

**Files:**

- Modify: `tests/unit/desktop-stars.test.js`
- Modify: `src/home/desktop-stars.js`
- Modify: `src/home/desktop-interactions.css`

- [ ] **Step 1: Write failing transient-star tests**

Add unit tests for exported helpers and controller behavior:

```js
import {
  clampTransientStarPoint,
  isBlankDesktopTarget,
} from '../../src/home/desktop-stars.js';
```

Cover:

- coordinate conversion and 8px clamping;
- `isBlankDesktopTarget` accepts the surface and non-interactive background descendants;
- it rejects icons, both stickers, `[data-desktop-window]`, the window layer and descendants, `button`, `a`, `input`, `textarea`, `select`, and `iframe`;
- reduced motion and inactive state create nothing;
- a valid mouse, pen, or touch blank click creates one deterministic-id node;
- more than 12 valid clicks remove the oldest node first;
- `animationend` removes the matching node;
- the 900ms fallback removes a node if no animation event arrives;
- destroy removes transient nodes and clears every fallback timer.

- [ ] **Step 2: Run the focused test and observe failures**

```powershell
npx.cmd vitest run tests/unit/desktop-stars.test.js
```

Expected: FAIL on missing helpers and transient behavior.

- [ ] **Step 3: Implement one delegated click path**

Requirements:

- Register exactly one surface `click` listener.
- Use `closest` against the explicit excluded selectors from the spec.
- Add `data-transient-star="<counter>"` and class `desktop-star--transient`.
- Keep at most 12 nodes in insertion order.
- Convert client coordinates through the cached surface rect and an 8px inset.
- Remove at `animationend`; also schedule a 900ms fallback and clear it when the animation path wins.
- Do not include transient stars in the base star render loop or proximity calculations.

Add the approximately 700ms scale/glow/fade animation in `desktop-interactions.css`. Under `prefers-reduced-motion: reduce`, ensure no transient animation can become visible even if markup is injected accidentally.

- [ ] **Step 4: Verify, review, and commit**

```powershell
npx.cmd vitest run tests/unit/desktop-stars.test.js
npx.cmd playwright test tests/e2e/home-desktop.spec.js --workers=1
git diff --check
git diff -- src/home/desktop-stars.js src/home/desktop-interactions.css tests/unit/desktop-stars.test.js
git add src/home/desktop-stars.js src/home/desktop-interactions.css tests/unit/desktop-stars.test.js
git commit -m "feat: add transient desktop stars"
```

Expected: transient lifecycle tests pass and existing desktop clicks still satisfy icon selection behavior.

---

## Task 4: Specify sticker geometry and threshold behavior

**Files:**

- Create: `tests/unit/desktop-stickers.test.js`
- Create: `src/home/desktop-stickers.js`
- Modify: `src/home/desktop.js`
- Modify: `tests/e2e/home-desktop.spec.js`

- [ ] **Step 1: Write failing pure sticker tests**

Create `tests/unit/desktop-stickers.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  clampStickerPosition,
  exceedsStickerDragThreshold,
  getStickerStartPosition,
} from '../../src/home/desktop-stickers.js';

describe('desktop sticker geometry', () => {
  it('starts at the 4px threshold', () => {
    expect(exceedsStickerDragThreshold({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(false);
    expect(exceedsStickerDragThreshold({ x: 10, y: 10 }, { x: 14, y: 10 })).toBe(true);
  });

  it.each([
    ['left/top', { left: 40, top: 60, right: null, bottom: null }],
    ['left/bottom', { left: 40, top: 228, right: null, bottom: 12 }],
    ['right/top', { left: 448, top: 60, right: 12, bottom: null }],
    ['right/bottom', { left: 448, top: 228, right: 12, bottom: 12 }],
  ])('converts %s visual placement to left/top', (_name, position) => {
    expect(getStickerStartPosition({
      surfaceRect: { left: 100, top: 50, width: 600, height: 400 },
      stickerRect: { left: 100 + position.left, top: 50 + position.top, width: 140, height: 160 },
    })).toEqual({ x: position.left, y: position.top });
  });

  it('keeps the sticker inside an 8px inset', () => {
    expect(clampStickerPosition(
      { x: -40, y: 500 },
      { width: 600, height: 400 },
      { width: 140, height: 160 },
    )).toEqual({ x: 8, y: 232 });
  });

  it('returns a finite 8px origin when the surface is smaller', () => {
    expect(clampStickerPosition(
      { x: 50, y: 50 },
      { width: 80, height: 60 },
      { width: 140, height: 160 },
    )).toEqual({ x: 8, y: 8 });
  });
});
```

- [ ] **Step 2: Run the focused test and observe the missing module**

```powershell
npx.cmd vitest run tests/unit/desktop-stickers.test.js
```

Expected: FAIL because `src/home/desktop-stickers.js` does not exist.

- [ ] **Step 3: Implement only pure sticker helpers**

Create `src/home/desktop-stickers.js` with constants `STICKER_DRAG_THRESHOLD = 4` and `STICKER_BOUNDS_INSET = 8`. Export these exact pure-function signatures:

- `exceedsStickerDragThreshold(start, current, threshold = 4)`
- `getStickerStartPosition({ surfaceRect, stickerRect })`
- `clampStickerPosition(position, surfaceSize, stickerSize, inset = 8)`

Use squared distance for threshold. Convert the actual visual rectangles rather than interpreting CSS declarations, which makes all four initial positioning combinations work. If available width or height is negative, return the inset rather than a negative coordinate.

- [ ] **Step 4: Write a failing sticker-semantics E2E assertion**

In `tests/e2e/home-desktop.spec.js`, add a test that enters desktop and expects exactly one focusable `role="img"` named `Build, test, learn sticker` and one named `Practice number 03 sticker`. Assert their stable attributes are `data-desktop-sticker="note"` and `data-desktop-sticker="grid"` and both have `tabindex="0"`.

Run:

```powershell
npx.cmd playwright test tests/e2e/home-desktop.spec.js --grep "operable named stickers" --workers=1
```

Expected: FAIL because the second-batch sticker markup has no stable ids or operable semantics.

- [ ] **Step 5: Give both existing stickers stable identities**

Change the existing sticker markup in `src/home/desktop.js` without changing its text:

```html
<div
  class="desktop-sticker desktop-sticker--note"
  data-desktop-sticker="note"
  role="img"
  aria-label="Build, test, learn sticker"
  tabindex="0"
>
```

```html
<div
  class="desktop-sticker desktop-sticker--grid"
  data-desktop-sticker="grid"
  role="img"
  aria-label="Practice number 03 sticker"
  tabindex="0"
>
```

- [ ] **Step 6: Verify, review, and commit**

```powershell
npx.cmd vitest run tests/unit/desktop-stickers.test.js tests/unit/desktop-icons.test.js
npx.cmd playwright test tests/e2e/home-desktop.spec.js --grep "operable named stickers" --workers=1
git diff --check
git diff -- src/home/desktop.js src/home/desktop-stickers.js tests/unit/desktop-stickers.test.js tests/e2e/home-desktop.spec.js
git add src/home/desktop.js src/home/desktop-stickers.js tests/unit/desktop-stickers.test.js tests/e2e/home-desktop.spec.js
git commit -m "test: specify desktop sticker dragging"
```

Expected: sticker geometry and existing icon tests pass.

---

## Task 5: Add bounded pointer dragging and responsive stickers

**Files:**

- Modify: `tests/unit/desktop-stickers.test.js`
- Modify: `src/home/desktop-stickers.js`
- Modify: `src/home/desktop.js`
- Modify: `src/home/desktop-interactions.css`

- [ ] **Step 1: Add failing controller tests**

Inject `windowRef`, `requestFrame`, and `cancelFrame` into `createDesktopStickerController`. Cover:

- non-primary pointer and non-left mouse button are ignored;
- pointerdown records state and captures the pointer but does not change positioning;
- 3px movement does not start a drag;
- movement at 4px converts to `left/top`, clears right/bottom inline values, sets `data-position-mode="left"`, and adds `.is-dragging`;
- pointermove clamps both axes to the 8px inset;
- pointerup, pointercancel, and lostpointercapture use the same cleanup path;
- a real drag suppresses the following click for 350ms;
- Resize uses one coalesced rAF and reclamps only stickers already in left/top mode;
- destroy cancels pending Resize work and prevents later pointer changes.

Export `createDesktopStickerController(options)`. Its required options are `surface` and `stickers`; optional injected platform members are `windowRef`, `requestFrame`, and `cancelFrame`. In production, default those members to the corresponding browser APIs. Return `getSnapshot()` and `destroy()`.

- [ ] **Step 2: Run focused tests and observe failure**

```powershell
npx.cmd vitest run tests/unit/desktop-stickers.test.js
```

Expected: FAIL because the controller is missing.

- [ ] **Step 3: Implement Pointer Capture dragging**

Requirements:

- Attach fixed `pointerdown`, `pointermove`, `pointerup`, `pointercancel`, `lostpointercapture`, and `click` handlers to each of the two stickers once.
- Track one active pointer record per controller because only one primary drag is accepted.
- Call `setPointerCapture(pointerId)` after accepted pointerdown.
- At threshold, read surface and sticker rect once, convert visual position, and then update only inline `left` and `top`.
- Clear inline `right` and `bottom` only after threshold.
- Add `.is-dragging` only during a real drag and remove it in the shared cleanup.
- Suppress only the click caused by a completed real drag; a focus click without drag remains available.
- Do not dispatch icon or window events.
- Coalesce Resize through one rAF and reclamp only `[data-position-mode="left"]` stickers.

- [ ] **Step 4: Mount and destroy the sticker controller**

In `src/home/desktop.js`, create the controller with the surface and the two stable sticker nodes. Destroy it with the desktop. Sticker dragging remains operable in reduced motion.

- [ ] **Step 5: Add fourth-batch sticker styles**

In `src/home/desktop-interactions.css`:

- set normal sticker z-index 6 and dragging z-index 15;
- add `touch-action: none`, `user-select: none`, and a drag cursor without blocking focus;
- add a visible `:focus-visible` outline;
- at the existing mobile breakpoint, size note near 142×112 and grid near 82×82;
- ensure both are visible at 390×844 and positioned away from the upper-right icon grid;
- preserve the existing sticker rotations while left/top movement changes only translation position;
- preserve the existing icon levels (`10` normally and `30` while dragging), and override the window layer from the third-batch `20` to `40` so every window remains above icons and stickers without changing icon behavior.

- [ ] **Step 6: Verify, review, and commit**

```powershell
npx.cmd vitest run tests/unit/desktop-stickers.test.js tests/unit/desktop-icons.test.js
npx.cmd playwright test tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js --workers=1
git diff --check
git diff -- src/home/desktop-stickers.js src/home/desktop.js src/home/desktop-interactions.css tests/unit/desktop-stickers.test.js
git add src/home/desktop-stickers.js src/home/desktop.js src/home/desktop-interactions.css tests/unit/desktop-stickers.test.js
git commit -m "feat: add bounded sticker dragging"
```

Expected: sticker and icon tests pass; all third-batch window tests remain green.

---

## Task 6: Verify advanced interactions across stars, stickers, icons, and windows

**Files:**

- Create: `tests/e2e/home-desktop-interactions.spec.js`
- Modify: `tests/e2e/home-desktop.spec.js`
- Modify: `tests/e2e/home-windows.spec.js`
- Modify implementation only when a new failing test demonstrates a fourth-batch defect

- [ ] **Step 1: Add deterministic E2E helpers**

Reuse the existing fresh-home and desktop-entry patterns. Add helpers that use the public inspection bridge:

```js
async function seekStars(page, timeMs) {
  await page.evaluate((value) => window.__homeApp.seekDesktopStars(value), timeMs);
}

async function setStarPointer(page, pointer) {
  await page.evaluate(
    (value) => window.__homeApp.setDesktopStarPointerForTest(value),
    pointer,
  );
}
```

Keep names aligned with the final methods chosen in Task 2. If the names differ, update all plan snippets and tests together before continuing.

- [ ] **Step 2: Write failing star integration tests**

Cover:

- intro, launching, and zooming states report inactive star field;
- entering desktop activates one running loop;
- repeated desktop activation cannot start a second loop;
- a fixed `seek(2400)` produces stable transforms;
- mouse proximity displaces nearby stars, a star outside 96px has no repulsion, and pointer leave returns to sway-only output;
- blank mouse, pen, and touch clicks create one transient star and it is removed by completion;
- 13 rapid blank clicks leave 12 transient stars;
- icons, stickers, normal windows, folders, iframe, titlebar, close, Resize handle, buttons, and links never create a transient star;
- reduced motion enters desktop with static stars, no running loop, and no transient creation;
- app destroy prevents all later star activity.

- [ ] **Step 3: Write failing sticker integration tests**

Cover:

- both note and grid stickers are visible and focusable;
- 3px movement does not convert positioning and 4px does;
- both can be dragged and remain inside the 8px inset;
- dragging does not create a transient star or icon open intent;
- pointercancel cleans state and a new drag works;
- Resize reclamps a converted sticker;
- window chrome remains above a sticker even while `.is-dragging`;
- window chrome remains above a desktop icon while that icon has its existing `.is-dragging` z-index of 30;
- 390×844 shows both stickers, supports a touch drag, and has no horizontal overflow;
- page errors and console errors remain empty.

- [ ] **Step 4: Run the new E2E file and observe failures**

```powershell
npx.cmd playwright test tests/e2e/home-desktop-interactions.spec.js --workers=1
```

Expected: FAIL until cross-controller guards and test forwarding are complete.

- [ ] **Step 5: Make only demonstrated integration fixes**

Likely allowed fixes:

- mark a completed sticker drag so the surface click path ignores the synthetic click;
- make blank-target detection reject the final third-batch window selectors;
- align lifecycle forwarding method names;
- ensure reduced-motion code leaves stickers active;
- correct z-index styles while preserving window behavior.

Do not refactor the icon or window manager to share a generalized drag framework.

- [ ] **Step 6: Run focused cross-feature regression**

```powershell
npx.cmd playwright test tests/e2e/home-desktop-interactions.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js --workers=1
npx.cmd vitest run tests/unit/desktop-stars.test.js tests/unit/desktop-stickers.test.js tests/unit/desktop-icons.test.js tests/unit/window-manager.test.js tests/unit/window-resources.test.js
git diff --check
git diff -- tests/e2e/home-desktop-interactions.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js src/home
git add tests/e2e/home-desktop-interactions.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js src/home
git commit -m "test: verify advanced desktop interactions"
```

Expected: all home desktop and window integration tests pass with no errors.

---

## Task 7: Add five stable visual states

**Files:**

- Modify: `tests/visual/home.visual.spec.js`
- Create: five snapshot PNG files under `tests/visual/home.visual.spec.js-snapshots/`

- [ ] **Step 1: Add exact visual scenarios**

Add these Windows Chromium tests:

1. `home-desktop-stars-phase-1440x900.png`
   - enter desktop at 1440×900;
   - call `seekDesktopStars(2400)`;
   - no pointer and no transient star.
2. `home-desktop-stars-repelled-1440x900.png`
   - seek to 2400ms;
   - set a deterministic mouse pointer near a known star with the inspection API.
3. `home-desktop-transient-star-1440x900.png`
   - create one transient star at a fixed surface coordinate;
   - immediately set that node's `animationPlayState` to `paused` and `animationDelay` to `-350ms` in `page.evaluate`, then capture the deterministic midpoint.
4. `home-desktop-note-dragged-1440x900.png`
   - drag note to a fixed bounded coordinate and release.
5. `home-desktop-stickers-mobile-390x844.png`
   - show both stickers;
   - drag grid to a fixed mobile coordinate;
   - assert no horizontal overflow before capture.

Do not use arbitrary `waitForTimeout` to catch animation midpoints. Use fixed clock, `seek`, explicit pointer state, and deterministic coordinates.

- [ ] **Step 2: Generate candidate baselines**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --update-snapshots --workers=1
```

Expected: the five new snapshots are written and all existing home visual cases still pass or produce intentional fourth-batch changes for review.

- [ ] **Step 3: Inspect every new and changed PNG**

Check at minimum:

- stars remain subtle and readable rather than noisy;
- repulsion direction is visually clear near the pointer coordinate;
- transient glow does not obscure text, icons, stickers, or windows;
- note and grid preserve rotation and do not clip;
- both mobile stickers remain usable and avoid the icon grid;
- no window-layer regression or horizontal overflow appears.

If an existing baseline changed unintentionally, fix the CSS or behavior and regenerate. Do not approve unrelated pixels.

- [ ] **Step 4: Run visual regression without update mode**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --workers=1
git diff --check
git status --short
```

Expected: the visual file passes against the reviewed snapshots.

- [ ] **Step 5: Commit visual approval**

```powershell
git add tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve desktop interaction visuals"
```

---

## Task 8: Run the full gate and record verification

**Files:**

- Create: `docs/superpowers/plans/2026-07-13-os-home-fourth-batch-verification.md`
- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`

- [ ] **Step 1: Run full unit tests**

```powershell
npm.cmd test
```

Record exact pass counts and duration.

- [ ] **Step 2: Run full E2E including performance**

```powershell
npm.cmd run test:e2e
```

Record exact pass counts and duration. Confirm the independent Infinite Canvas performance test passes.

- [ ] **Step 3: Run the complete visual suite**

```powershell
npm.cmd run test:visual
```

Record exact pass counts and duration for both Canvas and Home visual suites.

- [ ] **Step 4: Build both entries**

```powershell
npm.cmd run build
Get-ChildItem dist
```

Expected: build succeeds and output includes `/index.html` and `/infinite-canvas.html` with their assets.

- [ ] **Step 5: Run final repository checks**

```powershell
git diff --check
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
git diff --name-only feature/os-home...HEAD
git status --short
```

Review the changed-file list. It must map directly to fourth-batch stars, stickers, tests, styles, rules, and documentation. Confirm no Canvas implementation file changed and no 18.13 or 18.14 feature appeared.

- [ ] **Step 6: Write the verification record**

Create `docs/superpowers/plans/2026-07-13-os-home-fourth-batch-verification.md` containing:

- implementation base commit and final commit;
- unit, E2E, visual, performance, and build commands;
- exact pass counts and durations;
- the five reviewed visual baseline names;
- desktop checks at 1440×900 and 1280×720;
- touch and overflow checks at 390×844;
- reduced-motion result;
- pageerror and console-error result;
- `CLAUDE.md` and `AGENTS.md` matching hash;
- explicit confirmation that icon, window, and Infinite Canvas regressions pass;
- explicit confirmation that 18.13, 18.14, Works, routing, and phase five remain unimplemented.

- [ ] **Step 7: Mark the batch complete in the rules mirror**

Only after every gate passes, update `CLAUDE.md` to state that the OS home fourth batch is complete and name 18.13 as the next unimplemented OS home scope. Regenerate `AGENTS.md`:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

- [ ] **Step 8: Commit final verification**

```powershell
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-13-os-home-fourth-batch-verification.md
git commit -m "docs: mark os home fourth batch complete"
git status --short
```

Expected: the worktree is clean. Do not merge into `feature/os-home` without explicit user approval.

## Completion gate

The fourth batch is complete only when all conditions below are true:

- Master-plan 18.11 and 18.12 have direct implementation and test coverage.
- The star field runs only in `desktop`, while visible, and without reduced motion.
- Exactly one shared pointer state and one rAF loop serve all 18 base stars.
- Transient stars originate only from blank desktop interactions, last approximately 700ms, have a 900ms fallback, and never exceed 12.
- Both stickers cross a 4px threshold, convert their visual position to left/top, remain within an 8px inset, and work with touch at 390×844.
- Dragging a sticker never creates a star, opens an icon, or moves a window.
- Windows remain above stickers and the third-batch window suite passes unchanged in behavior.
- Reduced motion keeps the desktop and sticker path operable while disabling dynamic and transient stars.
- Unit, E2E, visual, performance, and double-entry build gates all pass.
- `CLAUDE.md` and `AGENTS.md` are byte-identical.
- The worktree is clean and no excluded feature or Canvas implementation change is present.

Stop after this gate and request explicit approval before any merge or Stage 3 fifth-batch work.
