# OS Home Third Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the existing desktop open intents into a responsive, deduplicated window system with normal, folder, and Canvas iframe windows that can be focused, dragged, resized, and closed.

**Architecture:** Keep the home state machine unchanged in `desktop`. Define all trusted resources and static content in `window-resources.js`; let one `window-manager.js` own instance maps, geometry, z-order, pointer lifecycles, delegation, and cleanup; mount it from `desktop.js` into the existing window layer.

**Tech Stack:** Vanilla JavaScript ES modules, Vite, CSS, Pointer Events, Vitest, Playwright, Playwright screenshot assertions.

## Global Constraints

- Keep the home state machine unchanged through `introTyping`, `introReady`, `launching`, `zoomingIn`, and `desktop`; windows exist only while the desktop module is mounted.
- Use Vanilla JavaScript + Vite. Do not add React, Vue, animation libraries, window libraries, or a general state-management framework.
- Use Pointer Events with a 4px titlebar drag threshold and cleanup for `pointerup`, `pointercancel`, and `lostpointercapture`.
- Keep every window inside the desktop surface with an 8px safety inset; desktop minimum is 320×220 and mobile minimum is 280×200.
- At 390×844, interactive titlebar, close, external-open, and Resize targets are at least approximately 44×44px and the page has no horizontal overflow.
- Deduplicate every registered resource; iframe dedupe is always based on normalized `resourceUrl`.
- Use generic learning content and do not copy Esther's personal text, images, or brand assets.
- Do not modify `src/canvas/**`, `src/styles/canvas.css`, or any Infinite Canvas behavior.
- Do not implement stars, sticker dragging, exit scrolling, `zoomingOut`, Goodbye, Back to Start, looping, Works pages, Hash Router, minimization, maximization, snapping, a taskbar, or persistence.
- Every behavior change follows failing test → minimal implementation → focused regression → diff review → task-level commit.

---

## File map

### Create

- `src/home/window-resources.js`: trusted resource registry, URL normalization, descriptor lookup, and fixed normal/folder/iframe content rendering.
- `src/home/window-manager.js`: pure geometry, instance state, DOM manager, open/focus/dedupe, close, drag, resize, delegation, viewport constraint, and destroy.
- `src/home/window.css`: all window chrome, content, iframe, folder, responsive, focus, and reduced-motion styles.
- `tests/unit/window-resources.test.js`: registry, iframe URL, unknown id, internal folder resource, and forged-intent protection.
- `tests/unit/window-manager.test.js`: initial/cascade/move/resize geometry and pure state transitions.
- `tests/e2e/home-windows.spec.js`: normal, folder, iframe, dedupe, focus, close, drag, resize, delegation, mobile, overflow, and errors.
- Seven Windows Chromium snapshot files under `tests/visual/home.visual.spec.js-snapshots/`.

### Modify

- `CLAUDE.md`: change planning scope to approved implementation scope after user approval.
- `AGENTS.md`: regenerate from `CLAUDE.md`; never edit directly.
- `src/home/main.js`: import `window.css` after `home.css`.
- `src/home/desktop.js`: pass surface/layer/resources to the manager and destroy it with the desktop.
- `tests/e2e/home-desktop.spec.js`: retain intent compatibility assertions and confirm manager creation does not alter icon behavior.
- `tests/visual/home.visual.spec.js`: add deterministic window scenarios.

### Must not change

- `src/canvas/**`
- `src/styles/canvas.css`
- `src/main.js`
- Home intro/zoom state names or transitions
- Star behavior, sticker behavior, exit scrolling, Goodbye, looping, Works, or routing

---

### Task 1: Specify trusted resources and pure window geometry

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Create: `tests/unit/window-resources.test.js`
- Create: `tests/unit/window-manager.test.js`
- Create: `src/home/window-resources.js`
- Create: `src/home/window-manager.js`

- [ ] **Step 0: Mark the approved implementation scope**

After user approval, replace `The active planning scope` in `CLAUDE.md` with `The active implementation scope is the approved OS home third batch...`, retain the exclusions, and run:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

Expected: hashes match.

- [ ] **Step 1: Write failing resource tests**

Create `tests/unit/window-resources.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  getWindowResource,
  renderWindowResourceContent,
} from '../../src/home/window-resources.js';

describe('window resources', () => {
  it('maps every desktop resource to a trusted descriptor', () => {
    expect(getWindowResource('learning-notes', 'http://local.test/')).toMatchObject({
      id: 'learning-notes', type: 'template', dedupeKey: 'template:learning-notes',
    });
    expect(getWindowResource('project-library', 'http://local.test/')).toMatchObject({
      id: 'project-library', type: 'folder', dedupeKey: 'folder:project-library',
    });
    expect(getWindowResource('reading-list', 'http://local.test/')).toMatchObject({
      id: 'reading-list', type: 'template', dedupeKey: 'template:reading-list',
    });
  });

  it('normalizes the Canvas URL into the iframe dedupe key', () => {
    expect(getWindowResource('canvas-lab', 'http://local.test/home')).toMatchObject({
      resourceUrl: 'http://local.test/infinite-canvas.html',
      dedupeKey: 'iframe:http://local.test/infinite-canvas.html',
    });
  });

  it('returns null for unknown resources and exposes the internal archive', () => {
    expect(getWindowResource('unknown', 'http://local.test/')).toBeNull();
    expect(getWindowResource('practice-archive', 'http://local.test/')).toMatchObject({
      type: 'folder', dedupeKey: 'folder:practice-archive',
    });
  });

  it('renders only fixed registered content', () => {
    const resource = getWindowResource('project-library', 'http://local.test/');
    const html = renderWindowResourceContent(resource);
    expect(html).toContain('data-win="learning-notes"');
    expect(html).toContain('data-href="https://example.com/learning-reference"');
    expect(html).toContain('data-goto="works"');
  });
});
```

- [ ] **Step 2: Write failing geometry tests**

Create `tests/unit/window-manager.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  calculateInitialWindowRect,
  clampWindowRect,
  createWindowState,
  exceedsWindowDragThreshold,
  moveWindowRect,
  resizeWindowRect,
} from '../../src/home/window-manager.js';

describe('window geometry', () => {
  it('applies desktop size caps and cascade offsets', () => {
    expect(calculateInitialWindowRect({
      surfaceWidth: 1440, surfaceHeight: 868,
      preferredWidth: 900, preferredHeight: 700, sequence: 0,
    })).toEqual({ x: 370, y: 174, width: 700, height: 520 });
    expect(calculateInitialWindowRect({
      surfaceWidth: 1440, surfaceHeight: 868,
      preferredWidth: 900, preferredHeight: 700, sequence: 1,
    })).toEqual({ x: 396, y: 200, width: 700, height: 520 });
  });

  it('uses the mobile minimum and small cascade', () => {
    expect(calculateInitialWindowRect({
      surfaceWidth: 390, surfaceHeight: 800,
      preferredWidth: 560, preferredHeight: 400, sequence: 1, mobile: true,
    })).toEqual({ x: 8, y: 210, width: 374, height: 400 });
  });

  it('constrains moves and resizes to the surface', () => {
    const rect = { x: 100, y: 80, width: 560, height: 400 };
    expect(moveWindowRect(rect, { x: -500, y: 900 }, { width: 1000, height: 700 }))
      .toEqual({ x: 8, y: 292, width: 560, height: 400 });
    expect(resizeWindowRect(rect, { x: -500, y: -500 }, { width: 1000, height: 700 }))
      .toEqual({ x: 100, y: 80, width: 320, height: 220 });
  });

  it('starts titlebar movement only at the 4px threshold', () => {
    expect(exceedsWindowDragThreshold({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(false);
    expect(exceedsWindowDragThreshold({ x: 10, y: 10 }, { x: 14, y: 10 })).toBe(true);
  });

  it('shrinks before positioning after a viewport resize', () => {
    expect(clampWindowRect(
      { x: 900, y: 600, width: 700, height: 520 },
      { width: 390, height: 800 },
      { mobile: true },
    )).toEqual({ x: 8, y: 272, width: 374, height: 520 });
  });
});

describe('window state', () => {
  it('deduplicates, raises focus, and closes cleanly', () => {
    const state = createWindowState();
    const first = state.open({ id: 'one', dedupeKey: 'template:one' });
    const duplicate = state.open({ id: 'duplicate', dedupeKey: 'template:one' });
    const second = state.open({ id: 'two', dedupeKey: 'template:two' });
    expect(duplicate.instance.id).toBe(first.instance.id);
    expect(duplicate.created).toBe(false);
    expect(second.instance.zIndex).toBeGreaterThan(first.instance.zIndex);
    state.focus(first.instance.id);
    expect(first.instance.zIndex).toBeGreaterThan(second.instance.zIndex);
    expect(state.close(first.instance.id).id).toBe(first.instance.id);
    expect(state.getByDedupeKey('template:one')).toBeNull();
  });
});
```

- [ ] **Step 3: Run tests and observe missing modules**

```powershell
npx.cmd vitest run tests/unit/window-resources.test.js tests/unit/window-manager.test.js
```

Expected: FAIL because both modules are missing.

- [ ] **Step 4: Implement the trusted registry**

Create `src/home/window-resources.js` with immutable resource definitions, `getWindowResource(id, baseUrl)`, and `renderWindowResourceContent(resource)`. Use these exact trusted entries:

```js
const RESOURCE_DEFINITIONS = Object.freeze({
  'learning-notes': { type: 'template', title: 'Learning Notes', preferredSize: { width: 560, height: 400 } },
  'project-library': { type: 'folder', title: 'Project Library', preferredSize: { width: 620, height: 430 } },
  'canvas-lab': { type: 'iframe', title: 'Canvas Lab', resourceUrl: '/infinite-canvas.html', preferredSize: { width: 700, height: 520 } },
  'reading-list': { type: 'template', title: 'Reading List', preferredSize: { width: 560, height: 400 } },
  'practice-archive': { type: 'folder', title: 'Practice Archive', preferredSize: { width: 560, height: 390 } },
});
```

`getWindowResource` must clone the definition, create the exact dedupe key described in the spec, normalize only the registered iframe URL with `new URL`, and return `null` on unknown id or invalid URL.

`renderWindowResourceContent` must switch on the trusted `resource.id` and return complete fixed markup for Learning Notes, Reading List, Project Library, Practice Archive, or the registered iframe. The Project Library markup must contain the three delegated attributes asserted above. The iframe markup must be:

```html
<iframe
  class="desktop-window__iframe"
  title="Canvas Lab"
  src="http://local.test/infinite-canvas.html"
  loading="lazy"
  sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
></iframe>
```

using the descriptor's normalized `resourceUrl` rather than a hard-coded host.

- [ ] **Step 5: Implement pure geometry and state**

Create `src/home/window-manager.js` exports:

```js
export const WINDOW_PADDING = 8;
export const WINDOW_DRAG_THRESHOLD = 4;
export const DESKTOP_MIN_SIZE = Object.freeze({ width: 320, height: 220 });
export const MOBILE_MIN_SIZE = Object.freeze({ width: 280, height: 200 });

export function exceedsWindowDragThreshold(start, current, threshold = WINDOW_DRAG_THRESHOLD) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return dx * dx + dy * dy >= threshold * threshold;
}

export function clampWindowRect(rect, surface, { mobile = false, padding = 8 } = {}) {
  const minimum = mobile ? MOBILE_MIN_SIZE : DESKTOP_MIN_SIZE;
  const availableWidth = Math.max(1, surface.width - padding * 2);
  const availableHeight = Math.max(1, surface.height - padding * 2);
  const width = Math.min(availableWidth, Math.max(Math.min(minimum.width, availableWidth), rect.width));
  const height = Math.min(availableHeight, Math.max(Math.min(minimum.height, availableHeight), rect.height));
  const hasHorizontalInset = surface.width >= width + padding * 2;
  const hasVerticalInset = surface.height >= height + padding * 2;
  const minX = hasHorizontalInset ? padding : 0;
  const minY = hasVerticalInset ? padding : 0;
  const maxX = Math.max(minX, surface.width - width - (hasHorizontalInset ? padding : 0));
  const maxY = Math.max(minY, surface.height - height - (hasVerticalInset ? padding : 0));
  return {
    x: Math.min(maxX, Math.max(minX, rect.x)),
    y: Math.min(maxY, Math.max(minY, rect.y)),
    width,
    height,
  };
}

export function calculateInitialWindowRect({
  surfaceWidth, surfaceHeight, preferredWidth, preferredHeight, sequence, mobile = false,
}) {
  const widthCap = mobile ? surfaceWidth - WINDOW_PADDING * 2 : Math.min(700, surfaceWidth * 0.88);
  const heightCap = mobile ? surfaceHeight - WINDOW_PADDING * 2 : Math.min(520, surfaceHeight * 0.75);
  const width = Math.min(preferredWidth, widthCap);
  const height = Math.min(preferredHeight, heightCap);
  const baseX = (surfaceWidth - width) / 2;
  const baseY = (surfaceHeight - height) / 2;
  const offsetX = mobile ? 0 : sequence * 26;
  const offsetY = sequence * (mobile ? 10 : 26);
  const candidate = { x: baseX + offsetX, y: baseY + offsetY, width, height };
  const maxX = surfaceWidth - width - WINDOW_PADDING;
  const maxY = surfaceHeight - height - WINDOW_PADDING;
  if (candidate.x > maxX || candidate.y > maxY) return clampWindowRect({ x: baseX, y: baseY, width, height }, { width: surfaceWidth, height: surfaceHeight }, { mobile });
  return clampWindowRect(candidate, { width: surfaceWidth, height: surfaceHeight }, { mobile });
}

export function moveWindowRect(rect, delta, surface, options) {
  return clampWindowRect({ ...rect, x: rect.x + delta.x, y: rect.y + delta.y }, surface, options);
}

export function resizeWindowRect(rect, delta, surface, { mobile = false, padding = 8 } = {}) {
  const minimum = mobile ? MOBILE_MIN_SIZE : DESKTOP_MIN_SIZE;
  const maxWidth = Math.max(1, surface.width - rect.x - padding);
  const maxHeight = Math.max(1, surface.height - rect.y - padding);
  return {
    ...rect,
    width: Math.min(maxWidth, Math.max(Math.min(minimum.width, maxWidth), rect.width + delta.x)),
    height: Math.min(maxHeight, Math.max(Math.min(minimum.height, maxHeight), rect.height + delta.y)),
  };
}
```

Implement `createWindowState({ startZIndex = 100 } = {})` with `open`, `focus`, `close`, `get`, `getByDedupeKey`, `getActive`, `values`, and idempotent `destroy`. Runtime ids are `home-window-1`, `home-window-2`; `open` returns `{ instance, created }` and reuses an existing dedupe key.

- [ ] **Step 6: Run unit regression and commit**

```powershell
npx.cmd vitest run tests/unit/window-resources.test.js tests/unit/window-manager.test.js
npm.cmd test
git diff --check
git add CLAUDE.md AGENTS.md src/home/window-resources.js src/home/window-manager.js tests/unit/window-resources.test.js tests/unit/window-manager.test.js
git commit -m "test: specify window resources and geometry"
```

Expected: all unit tests PASS and rules hashes match.

---

### Task 2: Add the window shell, opening, focus, and dedupe

**Files:**

- Modify: `src/home/window-manager.js`
- Modify: `src/home/desktop.js`
- Modify: `src/home/main.js`
- Create: `src/home/window.css`
- Create: `tests/e2e/home-windows.spec.js`
- Modify: `tests/e2e/home-desktop.spec.js`

- [ ] **Step 1: Write failing normal-window and dedupe E2E**

Create `tests/e2e/home-windows.spec.js` with local `openFreshHome`, `launchHome`, and `openDesktop` helpers matching `home-desktop.spec.js`. Add:

```js
test('opens one trusted normal window and reuses it', async ({ page }) => {
  await openDesktop(page);
  const notes = page.locator('[data-desktop-icon="learning-notes"]');
  await notes.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  const window = page.locator('[data-window-resource="learning-notes"]');
  await expect(window).toBeVisible();
  await expect(window.getByRole('heading', { name: 'Learning Notes' })).toBeVisible();
  const firstZ = Number(await window.evaluate((element) => getComputedStyle(element).zIndex));
  await notes.dblclick();
  await expect(page.locator('[data-desktop-window]')).toHaveCount(1);
  const secondZ = Number(await window.evaluate((element) => getComputedStyle(element).zIndex));
  expect(secondZ).toBeGreaterThan(firstZ);
});

test('focuses a lower window above the active window', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="learning-notes"]').dblclick();
  await page.locator('[data-desktop-icon="reading-list"]').dblclick();
  const notes = page.locator('[data-window-resource="learning-notes"]');
  const reading = page.locator('[data-window-resource="reading-list"]');
  await notes.click({ position: { x: 20, y: 80 } });
  expect(Number(await notes.evaluate((element) => getComputedStyle(element).zIndex)))
    .toBeGreaterThan(Number(await reading.evaluate((element) => getComputedStyle(element).zIndex)));
});
```

Update the existing desktop double-click test so it still observes exactly one `home:desktop-open-intent` while also expecting the manager-created Canvas window count to become one. This verifies compatibility rather than replacing the intent.

- [ ] **Step 2: Run E2E and observe the empty layer failure**

```powershell
npx.cmd playwright test tests/e2e/home-windows.spec.js tests/e2e/home-desktop.spec.js --workers 1
```

Expected: window assertions FAIL because the layer remains empty.

- [ ] **Step 3: Implement `createWindowManager` shell and focus path**

In `window-manager.js`, import the resource helpers and export:

```js
export function createWindowManager({
  layer,
  surface,
  baseUrl = window.location.href,
  viewport = window,
  externalOpen = (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  setTimer = viewport.setTimeout.bind(viewport),
  clearTimer = viewport.clearTimeout.bind(viewport),
})
```

The manager must:

- create one `createWindowState()`;
- listen to `home:desktop-open-intent` on `surface`;
- resolve only `event.detail.id` through `getWindowResource`;
- compute the initial rect from `surface.clientWidth/Height` and descriptor preferred size;
- call state `open` and render only when `created` is true;
- update `left`, `top`, `width`, `height`, and `z-index` inline;
- render the exact accessible shell from the spec with unique title ids;
- place `renderWindowResourceContent(resource)` inside `[data-window-content]`;
- focus the titlebar with `preventScroll: true`;
- raise a window on layer `pointerdown`;
- expose `openByResourceId`, `focusWindow`, `closeWindow`, `getWindows`, and `destroy`;
- use the injected timer functions for iframe watchdogs so E2E can advance them deterministically and `destroy` can clear them.

For iframe resources, render the external anchor in the titlebar using the trusted URL. Other resources omit it.

- [ ] **Step 4: Mount the manager and import styles**

In `desktop.js`, query `[data-window-layer]`, create the manager after the icon controller, and destroy it before clearing the desktop. Return `windowManager` only for the development inspection object if needed by tests; do not expose mutable state globally.

In `main.js`, add:

```js
import './window.css';
```

after `home.css`.

- [ ] **Step 5: Add complete window chrome CSS**

Create `window.css` with:

- absolute `.desktop-window` using CSS variables/inline geometry;
- cream/blue chrome consistent with the desktop, not generic glass cards;
- 32px desktop titlebar and 44px mobile titlebar;
- red close control, centered title, external action, scrollable content;
- 24px desktop and 44px mobile resize hit areas;
- `.is-active`, `.is-moving`, `.is-resizing`, `focus-visible` states;
- one restrained open animation disabled under reduced motion;
- no styles for stars, stickers, exit, Goodbye, or routing.

- [ ] **Step 6: Run focused tests, review, and commit**

```powershell
npx.cmd playwright test tests/e2e/home-windows.spec.js tests/e2e/home-desktop.spec.js --workers 1
npm.cmd test
git diff --check
git add src/home/window-manager.js src/home/window.css src/home/desktop.js src/home/main.js tests/e2e/home-windows.spec.js tests/e2e/home-desktop.spec.js
git commit -m "feat: add window manager shell and focus"
```

**Inline checkpoint 1:** Report commits, unit counts, normal-window opening, intent compatibility, dedupe, focus behavior, and any deviation.

---

### Task 3: Add close, titlebar drag, Resize, and viewport constraints

**Files:**

- Modify: `src/home/window-manager.js`
- Modify: `src/home/window.css`
- Modify: `tests/unit/window-manager.test.js`
- Modify: `tests/e2e/home-windows.spec.js`

- [ ] **Step 1: Add failing close, drag, Resize, and cancel E2E**

Add tests that assert:

```text
close button removes exactly its window and restores focus to the desktop icon
close pointerdown does not change window left/top
titlebar movement below 4px does not change left/top or add is-moving
titlebar drag changes left/top and stays within 8px surface bounds
pointercancel removes is-moving and the next drag works
resize handle grows and shrinks the window
resize cannot go below 320×220 on desktop
resize cannot cross the right/bottom surface edge
viewport shrink to 390×844 keeps every window and close button inside the surface
```

Use real Playwright pointer/mouse actions and bounding boxes; do not call manager internals.

- [ ] **Step 2: Add failing state cleanup assertions**

Append to `window-manager.test.js`:

```js
it('selects the highest remaining window after closing the active window', () => {
  const state = createWindowState();
  const one = state.open({ id: 'one', dedupeKey: 'one' }).instance;
  const two = state.open({ id: 'two', dedupeKey: 'two' }).instance;
  state.focus(one.id);
  state.close(one.id);
  expect(state.getActive().id).toBe(two.id);
});

it('destroy is idempotent and clears every index', () => {
  const state = createWindowState();
  state.open({ id: 'one', dedupeKey: 'one' });
  state.destroy();
  state.destroy();
  expect(state.values()).toEqual([]);
  expect(state.getActive()).toBeNull();
});
```

- [ ] **Step 3: Run focused tests and observe failures**

```powershell
npx.cmd vitest run tests/unit/window-manager.test.js
npx.cmd playwright test tests/e2e/home-windows.spec.js --workers 1
```

- [ ] **Step 4: Implement close and focus restoration**

Use one layer click listener. `[data-window-close]` calls `closeWindow(id)`. `closeWindow` removes the DOM, updates state, focuses the stored connected opener, otherwise the active titlebar, otherwise `surface.focus({ preventScroll: true })`. Set `tabindex="-1"` on surface if not already present.

- [ ] **Step 5: Implement drag and Resize gestures**

Use one active gesture object:

```text
type: move | resize
windowId
pointerId
startClient
startRect
captureElement
```

Layer `pointerdown` creates a move candidate only from titlebar non-interactive space, or starts resize only from `[data-window-resize]`. Use Pointer Capture. A move candidate does not change geometry until `exceedsWindowDragThreshold` reaches 4px; only then add `.is-moving` and apply movement from the original rect. Layer `pointermove` calls the pure helpers and applies the rect. `pointerup`, `pointercancel`, and `lostpointercapture` call the same `finishGesture`. While active, toggle `.is-moving`/`.is-resizing`; CSS disables iframe pointer events for both.

- [ ] **Step 6: Implement viewport Resize constraint**

Register one viewport Resize listener, coalesce with one rAF, clamp every state rect, apply without recreating content, and cancel the rAF in `destroy`.

- [ ] **Step 7: Run three interaction passes and commit**

```powershell
npx.cmd vitest run tests/unit/window-manager.test.js
1..3 | ForEach-Object { npx.cmd playwright test tests/e2e/home-windows.spec.js --workers 1; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
git diff --check
git add src/home/window-manager.js src/home/window.css tests/unit/window-manager.test.js tests/e2e/home-windows.spec.js
git commit -m "feat: add window drag resize and close"
```

---

### Task 4: Complete normal and folder window content delegation

**Files:**

- Modify: `src/home/window-resources.js`
- Modify: `src/home/window-manager.js`
- Modify: `src/home/window.css`
- Modify: `tests/unit/window-resources.test.js`
- Modify: `tests/e2e/home-windows.spec.js`

- [ ] **Step 1: Add failing folder and delegation E2E**

Cover:

```text
Project Library opens as one folder window
data-win=learning-notes opens/focuses the registered notes window
data-win=practice-archive opens the internal-only folder window
data-href calls the injected external opener exactly once
data-goto emits one home:navigation-intent with { target: 'works' }
URL and home state remain unchanged after data-goto
repeated folder actions reuse existing windows
```

Expose the injected external opener through `createDesktop(...options)` in E2E by using a development-only app option or a deterministic window.open spy installed before page load; do not visit the external URL.

- [ ] **Step 2: Run folder tests and observe missing delegation**

```powershell
npx.cmd playwright test tests/e2e/home-windows.spec.js --grep "folder|data-win|external|navigation" --workers 1
```

- [ ] **Step 3: Complete fixed content and one click delegation listener**

Ensure resource markup includes semantic lists/buttons and no injected HTML. In the manager layer click handler:

```js
const winTarget = event.target.closest('[data-win]');
const hrefTarget = event.target.closest('[data-href]');
const gotoTarget = event.target.closest('[data-goto]');
```

Handle only the first matching action. `data-win` calls trusted lookup. `data-href` must equal the registered attribute value and call the injected `externalOpen` inside try/catch. `data-goto` dispatches `home:navigation-intent` and never mutates `location`.

- [ ] **Step 4: Add folder/content CSS and commit**

Style normal content as editorial learning sheets and folder content as compact file rows. Ensure buttons remain real controls, 44px touch targets on mobile, and content scrolls inside the window.

```powershell
npx.cmd vitest run tests/unit/window-resources.test.js
npx.cmd playwright test tests/e2e/home-windows.spec.js --workers 1
git diff --check
git add src/home/window-resources.js src/home/window-manager.js src/home/window.css tests/unit/window-resources.test.js tests/e2e/home-windows.spec.js
git commit -m "feat: add normal and folder window content"
```

---

### Task 5: Complete the deduplicated Canvas iframe window

**Files:**

- Modify: `src/home/window-resources.js`
- Modify: `src/home/window-manager.js`
- Modify: `src/home/window.css`
- Modify: `tests/e2e/home-windows.spec.js`

- [ ] **Step 1: Add failing iframe E2E**

Assert:

```js
const iframeWindow = page.locator('[data-window-resource="canvas-lab"]');
await expect(iframeWindow.locator('iframe')).toHaveAttribute('title', 'Canvas Lab');
await expect(iframeWindow.locator('iframe')).toHaveAttribute('src', /infinite-canvas\.html$/);
await expect(iframeWindow.locator('iframe')).toHaveAttribute(
  'sandbox',
  'allow-scripts allow-same-origin allow-forms allow-downloads',
);
await expect(iframeWindow.locator('[data-window-external]')).toHaveAttribute(
  'href',
  /infinite-canvas\.html$/,
);
```

Also verify repeated Canvas double-click and a second identical intent keep one iframe, focus it, and preserve the iframe element identity/src without reload. Pointer actions inside the iframe body must not change the parent window rect.

Add deterministic loading/failure coverage: the window initially exposes `Loading Canvas Lab…`; dispatching the iframe `load` event removes it; dispatching `error` or advancing an injected 8-second watchdog shows `Canvas preview unavailable. Open it in a new tab.` while the external link and close button remain usable. Closing the window before the watchdog fires must not create a late error banner or console error.

- [ ] **Step 2: Run iframe tests and observe failures**

```powershell
npx.cmd playwright test tests/e2e/home-windows.spec.js --grep "iframe|Canvas" --workers 1
```

- [ ] **Step 3: Implement trusted iframe and interaction shielding**

Use only the normalized registered URL. Ensure external link attributes are `target="_blank" rel="noopener noreferrer"`. Fill the iframe content area with flex/grid so the frame consumes all remaining height. Render a small loading status beside or over the frame, remove it on `load`, and replace it with the exact minimal fallback on `error` or the injected 8-second watchdog. A late successful `load` clears the fallback. Store and clear iframe listeners/timers per instance on load, close, and manager destroy. During `.is-moving` or `.is-resizing`, set iframe `pointer-events: none`; otherwise restore normal interaction.

- [ ] **Step 4: Run iframe and Canvas entry regression, then commit**

```powershell
npx.cmd playwright test tests/e2e/home-windows.spec.js tests/e2e/entries.spec.js tests/e2e/canvas-shell.spec.js --workers 1
git diff --check
git add src/home/window-resources.js src/home/window-manager.js src/home/window.css tests/e2e/home-windows.spec.js
git commit -m "feat: add deduplicated canvas iframe window"
```

**Inline checkpoint 2:** Report normal/folder/iframe commits, drag/Resize passes, dedupe behavior, navigation-intent boundary, and confirmation that no router or Works page exists.

---

### Task 6: Verify responsive windows, lifecycle cleanup, and zero errors

**Files:**

- Modify: `src/home/window-manager.js`
- Modify: `src/home/window.css`
- Modify: `tests/unit/window-manager.test.js`
- Modify: `tests/e2e/home-windows.spec.js`

- [ ] **Step 1: Add remaining failing acceptance tests**

Add parameterized overflow tests at 1440×900, 1280×720, and 390×844 after opening three windows. At 390×844, use the existing touch strategy explicitly: first tap selects Learning Notes and the second tap opens exactly one normal window. Then open an iframe, bring each window to front, drag, resize, and close them while every control remains within the surface. Capture `pageerror` and console error from before navigation and require both arrays to remain empty.

Add a unit lifecycle test with the task's minimal fake surface/layer: create the manager, destroy it twice, dispatch open-intent, pointer, and Resize events, then assert the renderer/open count and state remain unchanged. Add E2E state-boundary tests that dispatch `home:desktop-open-intent` during intro, launching, and zoomingIn and verify no window exists. After entering desktop, call `window.__homeApp.destroy()` with an active pointer gesture, then dispatch pointer/Resize/open intent events and verify no new window, fallback timer, or error appears.

- [ ] **Step 2: Run acceptance tests and observe any missing constraints**

```powershell
npx.cmd playwright test tests/e2e/home-windows.spec.js --workers 1
```

- [ ] **Step 3: Make only minimal responsive/lifecycle fixes**

Allowed changes:

- mobile titlebar/control sizes;
- internal content scrolling;
- window rect re-clamping;
- active gesture and rAF cleanup;
- focus fallback;
- iframe flex sizing;
- horizontal overflow prevention.

Do not add minimization, maximization, persistence, stars, stickers, exit, Works, or routing.

- [ ] **Step 4: Run Home regression and commit**

```powershell
npm.cmd test
npx.cmd playwright test tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-windows.spec.js tests/e2e/entries.spec.js --workers 1
git diff --check
git add src/home/window-manager.js src/home/window.css tests/unit/window-manager.test.js tests/e2e/home-windows.spec.js
git commit -m "test: verify responsive home window system"
```

---

### Task 7: Add and approve seven window visual states

**Files:**

- Modify: `tests/visual/home.visual.spec.js`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-normal-440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-iframe-440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-folder-440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-layered-active-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-dragged-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-resized-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-window-mobile-390x844-chromium-win32.png`

- [ ] **Step 1: Add deterministic visual scenarios**

Reuse the existing fixed desktop clock helper. Add a helper that enters desktop and opens resources by real icon/row actions. For iframe visual stability, wait for the iframe Canvas shell test id and mask only the live iframe viewport if font/timing remains nondeterministic; never mask loading/error status or window chrome.

Add the seven screenshots with `animations: 'disabled'` and `maxDiffPixels: 100`. The 440×900 cases each open exactly one normal, folder, or iframe window. The layered state opens notes and Canvas, then clicks notes so its active z-order is visually clear. The dragged and resized 1440×900 states use fixed pointer coordinates and assert the resulting rect before capture. The 390×844 case opens and moves one window while every control remains visible.

- [ ] **Step 2: Run and observe missing baselines**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --workers 1
```

Expected: all existing fifteen visual tests PASS; seven new cases fail only for missing snapshots.

- [ ] **Step 3: Inspect every actual image**

Verify all three 440×900 window types, titlebar balance, close/external/resize affordances, content scroll boundaries, iframe loading/chrome, two-window active treatment, fixed drag and Resize results, 390×844 reachability, no clipped controls, and no accidental card-inside-card styling.

- [ ] **Step 4: Approve baselines and commit**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --update-snapshots --workers 1
npm.cmd run test:visual
git diff --check
git add tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve home window visual states"
```

**Inline checkpoint 3:** Report all seven reviewed images, total visual count, any CSS correction, and the visual commit.

---

### Task 8: Run the full project gate and mark the third batch complete

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Create: `docs/superpowers/plans/2026-07-12-os-home-third-batch-verification.md`

- [ ] **Step 1: Run the complete verification ladder**

```powershell
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers 4
npx.cmd playwright test tests/e2e/performance.spec.js --workers 1
npm.cmd run test:visual
npm.cmd run build
git diff --check
```

Expected: unit, all non-performance E2E, isolated Canvas performance, twenty-two visual states, and both Vite HTML entries PASS.

- [ ] **Step 2: Audit scope, content, and history**

```powershell
git status --short
git diff --name-status 090999e...HEAD
git diff --stat 090999e...HEAD
git log --oneline --decorate 090999e..HEAD
rg --files | rg "exit-transition|router|works|goodbye|star-controller|sticker-controller"
rg -n -i "esther" src tests index.html infinite-canvas.html
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

Confirm no Canvas implementation changes, no later-batch module, no copied personal/brand content, and matching rule hashes.

- [ ] **Step 3: Write the exact verification record**

Create `docs/superpowers/plans/2026-07-12-os-home-third-batch-verification.md` with exact pass counts, performance observations, visual states, build output, commits, scope audit, zero-error result, and any approved deviation. Do not report unobserved results.

- [ ] **Step 4: Mark the third batch complete and sync rules**

Update `CLAUDE.md` so it says the OS home third batch is complete and the next unimplemented scope is advanced desktop interaction. Retain explicit exclusions, then run the sync script and verify hashes.

- [ ] **Step 5: Commit the completion record**

```powershell
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-12-os-home-third-batch-verification.md
git commit -m "docs: mark os home window batch complete"
git status --short --branch
```

Expected: clean `feature/os-home-windows` worktree.

**Inline checkpoint 4:** Report every final count, performance result, build result, rule hashes, clean status, commit range, and any deviation. Do not merge or delete the worktree without explicit user approval.

---

## Inline Execution protocol

The previous batch used Inline Execution. Unless the user selects another mode after reviewing this plan, use Inline Execution again. At every task boundary:

1. Add the precise failing test and observe the intended failure.
2. Implement only that task's minimum behavior.
3. Run focused tests and the stated regression set.
4. Run `git diff --check` and review every changed file.
5. Commit with the task message before starting the next task.

Do not begin Task 1 until the user explicitly approves this plan and `docs/superpowers/specs/2026-07-12-os-home-third-batch-design.md`.
