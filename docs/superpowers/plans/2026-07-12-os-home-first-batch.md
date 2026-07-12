# OS Home First Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Build the first testable OS home slice: separate site entries, a guarded intro state machine, a responsive CSS MacBook, line-by-line terminal reveal, returning-visitor behavior, and a single-shot Enter/CTA launch progress bar.

**Architecture:** Keep the existing canvas application unchanged behind `/infinite-canvas.html`. The root entry mounts a small event-driven home controller; `terminal.js` owns terminal data and reveal timers, while `launch-transition.js` owns the twelve-step progress timer. `home.js` is the only module allowed to change home state or coordinate those modules.

**Tech Stack:** Vanilla JavaScript ES modules, Vite, CSS, Vitest, Playwright, Playwright screenshot assertions.

---

## File map

### Entry and project scope

- Modify `CLAUDE.md`: expand the active project scope from canvas-only to the approved OS home first batch.
- Regenerate `AGENTS.md`: run the existing one-way sync script; never edit this file directly.
- Modify `index.html`: make `/` the OS home entry.
- Create `infinite-canvas.html`: preserve the completed canvas entry.
- Modify `vite.config.js`: build both HTML entry points.
- Modify existing canvas Playwright specs: navigate to `/infinite-canvas.html`.
- Create `tests/e2e/entries.spec.js`: verify both entry points independently.

### Home implementation

- Create `src/home/main.js`: import fonts/CSS and mount the home app.
- Create `src/home/home.js`: state constants, pure state transition, safe visit persistence, shell rendering, event coordination, cleanup, and the development inspection API.
- Create `src/home/terminal.js`: generic terminal line data, safe DOM rendering, line reveal timing, reveal-all, and cancellation.
- Create `src/home/launch-transition.js`: twelve-step progress scheduling and cancellation.
- Create `src/home/home.css`: responsive page, MacBook shell, terminal, CTA, progress bar, focus, and reduced-motion styling.

### Tests

- Create `tests/unit/home-state.test.js`: state transitions and safe storage behavior.
- Create `tests/unit/terminal.test.js`: terminal ordering, completion, reveal-all, and idempotence.
- Create `tests/unit/launch-transition.test.js`: twelve steps, cancellation, and single completion.
- Create `tests/e2e/home-intro.spec.js`: first visit, skip, Enter/CTA launch, return visit, duplicate-input protection, storage failure, and mobile overflow.
- Create `tests/visual/home.visual.spec.js`: MacBook at three viewports, terminal ready, and progress midpoint.
- Create Windows Chromium snapshot files under `tests/visual/home.visual.spec.js-snapshots/` by running the approved update command once the layouts are reviewed.

---

### Task 1: Separate the OS home and Infinite Canvas entries

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Modify: `index.html`
- Create: `infinite-canvas.html`
- Modify: `vite.config.js`
- Create: `tests/e2e/entries.spec.js`
- Modify: `tests/e2e/canvas-shell.spec.js`
- Modify: `tests/e2e/cards.spec.js`
- Modify: `tests/e2e/connections.spec.js`
- Modify: `tests/e2e/minimap.spec.js`
- Modify: `tests/e2e/performance.spec.js`
- Modify: `tests/e2e/persistence.spec.js`
- Modify: `tests/e2e/viewport.spec.js`
- Modify: `tests/visual/canvas.visual.spec.js`

- [x] **Step 1: Write the failing entry smoke tests**

Create `tests/e2e/entries.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('serves the OS home at the root entry', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Learning OS Home');
  await expect(page.getByTestId('home-experience')).toBeVisible();
});

test('keeps the infinite canvas available at its standalone entry', async ({ page }) => {
  await page.goto('/infinite-canvas.html');
  await expect(page).toHaveTitle('Infinite Canvas Learning Lab');
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
});
```

- [x] **Step 2: Run the entry test and verify the root assertion fails**

Run:

```powershell
npx playwright test tests/e2e/entries.spec.js --workers=1
```

Expected: FAIL because `/` still serves the canvas and `infinite-canvas.html` does not exist.

- [x] **Step 3: Update the authoritative project rules and regenerate the mirror**

Replace the `Project Scope` section in `CLAUDE.md` with:

```markdown
## Project Scope

- The completed Infinite Canvas remains available as an independent entry.
- The active implementation scope is the approved first batch of the OS home experience.
- Use Vanilla JavaScript, Vite, DOM rendering, CSS transforms, Vitest, and Playwright.
- Keep generic learning content; do not copy Esther's personal text, images, or brand assets.
- Prioritize 1440×900 and 1280×720, with an operable path at 390×844.
```

Regenerate and verify the mirror:

```powershell
.\scripts\sync-agent-rules.ps1
```

Expected: `AGENTS.md synchronized from CLAUDE.md` and matching SHA-256 hashes.

- [x] **Step 4: Create the two HTML entries**

Replace `index.html` with:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta
      name="description"
      content="A generic learning OS home experience built with Vanilla JavaScript."
    />
    <title>Learning OS Home</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/home/main.js"></script>
  </body>
</html>
```

Create `infinite-canvas.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Infinite Canvas Learning Lab</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

Replace `vite.config.js` with the explicit two-entry build configuration:

```js
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        infiniteCanvas: fileURLToPath(new URL('./infinite-canvas.html', import.meta.url)),
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
```

Create a temporary `src/home/main.js` so the entry can mount a stable test target before the shell task:

```js
const root = document.querySelector('#app');
root.innerHTML = '<main data-testid="home-experience"></main>';
```

- [x] **Step 5: Point all existing Canvas browser tests at the standalone entry**

In every Canvas E2E and visual spec listed above, replace:

```js
await page.goto('/');
```

with:

```js
await page.goto('/infinite-canvas.html');
```

Do not change any Canvas assertion, timing, snapshot name, or implementation module.

- [x] **Step 6: Run entry and Canvas shell tests**

Run:

```powershell
npx playwright test tests/e2e/entries.spec.js tests/e2e/canvas-shell.spec.js --workers=1
```

Expected: both entry tests and all Canvas shell tests PASS.

- [x] **Step 7: Verify the rules mirror and review the diff**

Run:

```powershell
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
git diff --check
git diff --stat
```

Expected: hashes match, `git diff --check` is clean, and Canvas implementation files are untouched.

- [x] **Step 8: Commit the entry isolation**

```powershell
git add CLAUDE.md AGENTS.md index.html infinite-canvas.html vite.config.js src/home/main.js tests/e2e tests/visual/canvas.visual.spec.js
git commit -m "feat: add standalone home and canvas entries"
```

---

### Task 2: Add the guarded home state machine

**Files:**

- Create: `tests/unit/home-state.test.js`
- Create: `src/home/home.js`

- [x] **Step 1: Write failing state and persistence tests**

Create `tests/unit/home-state.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import {
  HOME_EVENTS,
  HOME_STATES,
  VISITED_KEY,
  readVisited,
  transitionHomeState,
  writeVisited,
} from '../../src/home/home.js';

describe('home state', () => {
  it('moves from typing to ready only through intro completion events', () => {
    expect(transitionHomeState(HOME_STATES.INTRO_TYPING, HOME_EVENTS.SKIP_INTRO)).toBe(
      HOME_STATES.INTRO_READY,
    );
    expect(transitionHomeState(HOME_STATES.INTRO_TYPING, HOME_EVENTS.INTRO_COMPLETE)).toBe(
      HOME_STATES.INTRO_READY,
    );
    expect(transitionHomeState(HOME_STATES.INTRO_TYPING, HOME_EVENTS.LAUNCH)).toBe(
      HOME_STATES.INTRO_TYPING,
    );
  });

  it('starts only from ready and ignores repeated launch events', () => {
    expect(transitionHomeState(HOME_STATES.INTRO_READY, HOME_EVENTS.LAUNCH)).toBe(
      HOME_STATES.LAUNCHING,
    );
    expect(transitionHomeState(HOME_STATES.LAUNCHING, HOME_EVENTS.LAUNCH)).toBe(
      HOME_STATES.LAUNCHING,
    );
  });

  it('keeps the current state for unknown events', () => {
    expect(transitionHomeState(HOME_STATES.INTRO_READY, 'unknown')).toBe(
      HOME_STATES.INTRO_READY,
    );
  });
});

describe('home visit persistence', () => {
  it('reads and writes the versioned visit flag', () => {
    const storage = {
      getItem: vi.fn(() => '1'),
      setItem: vi.fn(),
    };
    expect(readVisited(storage)).toBe(true);
    expect(writeVisited(storage)).toBe(true);
    expect(storage.getItem).toHaveBeenCalledWith(VISITED_KEY);
    expect(storage.setItem).toHaveBeenCalledWith(VISITED_KEY, '1');
  });

  it('falls back safely when storage throws', () => {
    const storage = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
    };
    expect(readVisited(storage)).toBe(false);
    expect(writeVisited(storage)).toBe(false);
  });
});
```

- [x] **Step 2: Run the unit test and verify the missing module failure**

Run:

```powershell
npx vitest run tests/unit/home-state.test.js
```

Expected: FAIL because `src/home/home.js` does not exist.

- [x] **Step 3: Implement the minimal state and persistence module**

Create `src/home/home.js`:

```js
export const HOME_STATES = Object.freeze({
  INTRO_TYPING: 'introTyping',
  INTRO_READY: 'introReady',
  LAUNCHING: 'launching',
});

export const HOME_EVENTS = Object.freeze({
  SKIP_INTRO: 'SKIP_INTRO',
  INTRO_COMPLETE: 'INTRO_COMPLETE',
  LAUNCH: 'LAUNCH',
});

export const VISITED_KEY = 'learning-rebuild.home.visited.v1';

export function transitionHomeState(state, event) {
  if (
    state === HOME_STATES.INTRO_TYPING &&
    (event === HOME_EVENTS.SKIP_INTRO || event === HOME_EVENTS.INTRO_COMPLETE)
  ) {
    return HOME_STATES.INTRO_READY;
  }
  if (state === HOME_STATES.INTRO_READY && event === HOME_EVENTS.LAUNCH) {
    return HOME_STATES.LAUNCHING;
  }
  return state;
}

export function readVisited(storage) {
  try {
    return storage?.getItem(VISITED_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeVisited(storage) {
  try {
    storage?.setItem(VISITED_KEY, '1');
    return true;
  } catch {
    return false;
  }
}
```

- [x] **Step 4: Run the focused and full unit suites**

Run:

```powershell
npx vitest run tests/unit/home-state.test.js
npm test
```

Expected: focused tests PASS and all existing unit tests PASS.

- [x] **Step 5: Commit the state machine**

```powershell
git add src/home/home.js tests/unit/home-state.test.js
git commit -m "feat: add home intro state machine"
```

---

### Task 3: Build the static responsive MacBook shell

**Files:**

- Modify: `src/home/main.js`
- Modify: `src/home/home.js`
- Create: `src/home/home.css`
- Create: `tests/e2e/home-intro.spec.js`

- [x] **Step 1: Write the failing shell and mobile overflow tests**

Create `tests/e2e/home-intro.spec.js` with the initial tests:

```js
import { expect, test } from '@playwright/test';

async function openFreshHome(page) {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
}

test('renders the centered MacBook shell', async ({ page }) => {
  await openFreshHome(page);
  await expect(page.getByTestId('home-experience')).toHaveAttribute(
    'data-home-state',
    'introTyping',
  );
  await expect(page.getByTestId('macbook')).toBeVisible();
  await expect(page.getByTestId('terminal')).toBeVisible();
});

test('keeps the home operable without horizontal overflow at 390x844', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openFreshHome(page);
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
  await expect(page.getByTestId('macbook')).toBeVisible();
});
```

- [x] **Step 2: Run the shell tests and verify they fail**

Run:

```powershell
npx playwright test tests/e2e/home-intro.spec.js --workers=1
```

Expected: FAIL because the temporary home entry has no state attribute, MacBook, or terminal.

- [x] **Step 3: Add the shell renderer**

Append to `src/home/home.js`:

```js
export function renderHomeShell(root) {
  root.innerHTML = `
    <main class="home-experience" data-testid="home-experience" data-home-state="introTyping">
      <p class="home-eyebrow">LOCAL LEARNING ENVIRONMENT / 03</p>
      <section class="macbook-stage" aria-label="Learning OS startup">
        <div class="macbook" data-testid="macbook">
          <div class="macbook__lid">
            <div class="macbook__screen">
              <span class="macbook__notch" aria-hidden="true"></span>
              <section class="terminal" data-testid="terminal" aria-label="Startup terminal">
                <div class="terminal__chrome" aria-hidden="true">
                  <span></span><span></span><span></span>
                  <strong>learning-os — zsh</strong>
                </div>
                <div class="terminal__body" data-terminal-lines role="log" aria-live="polite"></div>
              </section>
            </div>
          </div>
          <div class="macbook__hinge" aria-hidden="true"></div>
          <div class="macbook__base" aria-hidden="true"></div>
          <div class="macbook__shadow" aria-hidden="true"></div>
        </div>
      </section>
    </main>
  `;
  return {
    app: root.querySelector('[data-testid="home-experience"]'),
    macbook: root.querySelector('[data-testid="macbook"]'),
    terminal: root.querySelector('[data-testid="terminal"]'),
    terminalLines: root.querySelector('[data-terminal-lines]'),
  };
}
```

- [x] **Step 4: Mount the shell with the approved fonts**

Replace `src/home/main.js` with:

```js
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './home.css';
import { renderHomeShell } from './home.js';

const root = document.querySelector('#app');
renderHomeShell(root);
```

- [x] **Step 5: Add the complete first-pass shell CSS**

Create `src/home/home.css` with these required sections and values:

```css
:root {
  color: #f6f1e8;
  background: #0d1d39;
  font-family: 'Noto Sans SC Variable', system-ui, sans-serif;
  font-synthesis: none;
}

* { box-sizing: border-box; }

html, body, #app { min-height: 100%; }

body {
  margin: 0;
  min-width: 320px;
  overflow-x: hidden;
  background:
    radial-gradient(circle at 50% 42%, rgb(40 83 145 / 42%), transparent 34rem),
    linear-gradient(150deg, #071126 0%, #112a50 58%, #09162b 100%);
}

button, input, textarea, select { font: inherit; }

.home-experience {
  min-height: 100svh;
  display: grid;
  grid-template-rows: auto 1fr;
  gap: 1rem;
  padding: clamp(1rem, 3vw, 2.5rem);
  overflow: hidden;
}

.home-eyebrow {
  margin: 0;
  color: rgb(229 236 250 / 66%);
  font: 600 0.72rem/1.2 'Fira Code Variable', monospace;
  letter-spacing: 0.14em;
}

.macbook-stage {
  min-height: 0;
  display: grid;
  place-items: center;
  padding-bottom: clamp(1rem, 4vh, 3rem);
}

.macbook {
  --machine-width: min(760px, calc(100vw - 48px));
  position: relative;
  width: var(--machine-width);
  aspect-ratio: 760 / 520;
}

.macbook__lid {
  position: absolute;
  left: 50%;
  top: 0;
  width: 93.16%;
  height: 90.8%;
  padding: 1.84%;
  transform: translateX(-50%);
  border: 1px solid rgb(255 255 255 / 42%);
  border-radius: 22px 22px 9px 9px;
  background: linear-gradient(145deg, #c7cbd0, #7f858c 42%, #dce0e3 76%, #8d9399);
  box-shadow: 0 2px 0 rgb(255 255 255 / 45%) inset, 0 20px 44px rgb(0 0 0 / 30%);
}

.macbook__screen {
  position: relative;
  height: 100%;
  overflow: hidden;
  border-radius: 12px 12px 5px 5px;
  background: #070b13;
  box-shadow: 0 0 0 1px #05070b, 0 0 28px rgb(2 8 19 / 75%) inset;
}

.macbook__notch {
  position: absolute;
  z-index: 3;
  top: 0;
  left: 50%;
  width: 19.12%;
  height: 14px;
  transform: translateX(-50%);
  border-radius: 0 0 9px 9px;
  background: #030508;
}

.macbook__hinge {
  position: absolute;
  z-index: 2;
  left: 50%;
  bottom: 8.6%;
  width: 94.74%;
  height: 3px;
  transform: translateX(-50%);
  background: linear-gradient(90deg, #4e5358, #dce0e3 18%, #767c82 50%, #dce0e3 82%, #4e5358);
}

.macbook__base {
  position: absolute;
  z-index: 1;
  left: 50%;
  bottom: 6.1%;
  width: 100%;
  height: 14px;
  transform: translateX(-50%);
  clip-path: polygon(1% 0, 99% 0, 96% 100%, 4% 100%);
  border-radius: 2px 2px 12px 12px;
  background: linear-gradient(#dfe2e5 0%, #91979d 52%, #555b61 100%);
  box-shadow: 0 1px 0 rgb(255 255 255 / 60%) inset;
}

.macbook__shadow {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 92%;
  height: 7.7%;
  transform: translateX(-50%);
  border-radius: 50%;
  background: rgb(0 0 0 / 45%);
  filter: blur(18px);
}

.terminal {
  height: 100%;
  display: grid;
  grid-template-rows: 34px 1fr;
  color: #f3f7ff;
  background:
    linear-gradient(rgb(7 11 20 / 82%), rgb(7 11 20 / 94%)),
    radial-gradient(circle at 70% 20%, #17335d, transparent 54%);
  font-family: 'Fira Code Variable', monospace;
}

.terminal__chrome {
  display: grid;
  grid-template-columns: repeat(3, 10px) 1fr;
  align-items: center;
  gap: 7px;
  padding: 0 14px;
  border-bottom: 1px solid rgb(255 255 255 / 8%);
  background: rgb(255 255 255 / 4%);
}

.terminal__chrome span { width: 10px; height: 10px; border-radius: 50%; }
.terminal__chrome span:nth-child(1) { background: #ff6b62; }
.terminal__chrome span:nth-child(2) { background: #f4bf4f; }
.terminal__chrome span:nth-child(3) { background: #61c454; }
.terminal__chrome strong { justify-self: center; color: rgb(255 255 255 / 46%); font-size: 0.66rem; font-weight: 500; }

.terminal__body {
  min-height: 0;
  overflow: hidden;
  padding: clamp(1rem, 3vw, 1.65rem);
  font-size: clamp(0.72rem, 1.15vw, 0.88rem);
  line-height: 1.72;
}

@media (max-width: 600px) {
  .home-experience { padding: 1rem 8px; }
  .home-eyebrow { padding-inline: 8px; font-size: 0.62rem; }
  .macbook { --machine-width: calc(100vw - 16px); aspect-ratio: 400 / 310; }
  .macbook__lid { width: 92%; height: 90%; border-radius: 15px 15px 7px 7px; }
  .macbook__notch { width: 22%; height: 10px; }
  .terminal { grid-template-rows: 30px 1fr; }
  .terminal__body { padding: 0.85rem; font-size: clamp(0.61rem, 2.7vw, 0.72rem); line-height: 1.58; }
  .macbook__base { height: 10px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

- [x] **Step 6: Run the shell tests and build**

Run:

```powershell
npx playwright test tests/e2e/home-intro.spec.js --workers=1
npm run build
```

Expected: shell and mobile overflow tests PASS; Vite builds both HTML entries.

- [x] **Step 7: Commit the static shell**

```powershell
git add src/home/main.js src/home/home.js src/home/home.css tests/e2e/home-intro.spec.js
git commit -m "feat: add static macbook home shell"
```

---

### Task 4: Add the terminal line reveal and intro skip behavior

**Files:**

- Create: `tests/unit/terminal.test.js`
- Create: `src/home/terminal.js`
- Modify: `src/home/home.js`
- Modify: `src/home/main.js`
- Modify: `src/home/home.css`
- Modify: `tests/e2e/home-intro.spec.js`

- [x] **Step 1: Write failing terminal timer tests**

Create `tests/unit/terminal.test.js`:

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTerminalSequence, TERMINAL_LINES } from '../../src/home/terminal.js';

describe('terminal sequence', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reveals every line in data order and completes once', async () => {
    const revealed = [];
    const onComplete = vi.fn();
    const sequence = createTerminalSequence({
      lines: TERMINAL_LINES,
      onReveal: (line, index) => revealed.push([line.text, index]),
      onComplete,
    });
    sequence.start();
    await vi.runAllTimersAsync();
    expect(revealed.map((item) => item[0])).toEqual(TERMINAL_LINES.map((line) => line.text));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('reveals all remaining lines and completes once when skipped repeatedly', () => {
    const onReveal = vi.fn();
    const onComplete = vi.fn();
    const sequence = createTerminalSequence({ lines: TERMINAL_LINES, onReveal, onComplete });
    sequence.start();
    sequence.finish();
    sequence.finish();
    expect(onReveal).toHaveBeenCalledTimes(TERMINAL_LINES.length);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('cancels without completing', async () => {
    const onComplete = vi.fn();
    const sequence = createTerminalSequence({ lines: TERMINAL_LINES, onReveal: vi.fn(), onComplete });
    sequence.start();
    sequence.cancel();
    await vi.runAllTimersAsync();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
```

- [x] **Step 2: Run the terminal test and verify the missing module failure**

Run:

```powershell
npx vitest run tests/unit/terminal.test.js
```

Expected: FAIL because `src/home/terminal.js` does not exist.

- [x] **Step 3: Implement terminal data, safe DOM rendering, and scheduling**

Create `src/home/terminal.js` with:

```js
export const TERMINAL_LINES = Object.freeze([
  { type: 'cmd', prompt: '~', prefix: '$', text: 'open learning-os', showCursor: false, delayBefore: 400, delayAfter: 600 },
  { type: 'output', prompt: '', prefix: '', text: 'checking local modules...', showCursor: false, delayBefore: 150, delayAfter: 300 },
  { type: 'output', prompt: '', prefix: '', text: 'interface ........ ready', showCursor: false, delayBefore: 150, delayAfter: 300 },
  { type: 'output', prompt: '', prefix: '', text: 'interaction ...... ready', showCursor: false, delayBefore: 150, delayAfter: 300 },
  { type: 'blank', prompt: '', prefix: '', text: '', showCursor: false, delayBefore: 200, delayAfter: 0 },
  { type: 'gold', prompt: '', prefix: '✓', text: 'learning environment online', showCursor: true, delayBefore: 150, delayAfter: 400 },
]);

export function appendTerminalLine(container, line) {
  const row = container.ownerDocument.createElement('div');
  row.className = `terminal-line terminal-line--${line.type}`;
  if (line.type === 'blank') row.setAttribute('aria-hidden', 'true');
  if (line.prompt) {
    const prompt = container.ownerDocument.createElement('span');
    prompt.className = 'terminal-line__prompt';
    prompt.textContent = line.prompt;
    row.append(prompt);
  }
  if (line.prefix) {
    const prefix = container.ownerDocument.createElement('span');
    prefix.className = 'terminal-line__prefix';
    prefix.textContent = line.prefix;
    row.append(prefix);
  }
  const text = container.ownerDocument.createElement('span');
  text.className = 'terminal-line__text';
  text.textContent = line.text;
  row.append(text);
  if (line.showCursor) {
    const cursor = container.ownerDocument.createElement('span');
    cursor.className = 'terminal-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    row.append(cursor);
  }
  container.append(row);
  return row;
}

export function createTerminalSequence({ lines, onReveal, onComplete, completionDelay = 600 }) {
  let timer = null;
  let index = 0;
  let started = false;
  let completed = false;

  const complete = () => {
    if (completed) return;
    completed = true;
    timer = null;
    onComplete();
  };

  const revealNext = () => {
    if (completed) return;
    if (index >= lines.length) {
      timer = setTimeout(complete, completionDelay);
      return;
    }
    const line = lines[index];
    timer = setTimeout(() => {
      onReveal(line, index);
      index += 1;
      timer = setTimeout(revealNext, line.delayAfter);
    }, line.delayBefore);
  };

  return {
    start() {
      if (started || completed) return;
      started = true;
      revealNext();
    },
    finish() {
      if (completed) return;
      if (timer !== null) clearTimeout(timer);
      while (index < lines.length) {
        onReveal(lines[index], index);
        index += 1;
      }
      complete();
    },
    cancel() {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      completed = true;
    },
  };
}
```

- [x] **Step 4: Integrate terminal completion and skip events in `createHomeApp`**

In `renderHomeShell`, replace the empty terminal-body element with:

```html
<div class="terminal__body">
  <div data-terminal-lines role="log" aria-live="polite"></div>
  <button class="launch-cta" type="button" data-action="launch" hidden>
    Press Enter to launch
  </button>
</div>
```

Update the returned elements with:

```js
launchButton: root.querySelector('[data-action="launch"]'),
```

Add the import and controller below to `src/home/home.js`:

```js
import { appendTerminalLine, createTerminalSequence, TERMINAL_LINES } from './terminal.js';

export function createHomeApp(root, options = {}) {
  const elements = renderHomeShell(root);
  const storage = options.storage ?? window.localStorage;
  let state = HOME_STATES.INTRO_TYPING;
  let destroyed = false;

  const setState = (next) => {
    state = next;
    elements.app.dataset.homeState = state;
  };

  const enterReady = (event) => {
    const next = transitionHomeState(state, event);
    if (next === state) return false;
    setState(next);
    elements.launchButton.hidden = false;
    writeVisited(storage);
    return true;
  };

  const terminalSequence = createTerminalSequence({
    lines: TERMINAL_LINES,
    onReveal: (line) => appendTerminalLine(elements.terminalLines, line),
    onComplete: () => enterReady(HOME_EVENTS.INTRO_COMPLETE),
  });

  const finishIntro = () => {
    if (state !== HOME_STATES.INTRO_TYPING) return false;
    terminalSequence.finish();
    return true;
  };

  const onMacBookClick = () => finishIntro();
  const onKeyDown = (event) => {
    if (state !== HOME_STATES.INTRO_TYPING || event.key === 'Enter') return;
    finishIntro();
  };

  elements.macbook.addEventListener('click', onMacBookClick);
  root.ownerDocument.addEventListener('keydown', onKeyDown);
  terminalSequence.start();

  return {
    getState: () => state,
    finishIntro,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      terminalSequence.cancel();
      elements.macbook.removeEventListener('click', onMacBookClick);
      root.ownerDocument.removeEventListener('keydown', onKeyDown);
    },
  };
}
```

This version deliberately ignores Enter while typing and has no launch behavior yet.

Update `src/home/main.js` to call `createHomeApp(root)` and expose the returned API only in development:

```js
const app = createHomeApp(root);
if (import.meta.env.DEV) window.__homeApp = app;
```

- [x] **Step 5: Add terminal row and CTA CSS**

Append to `src/home/home.css`:

```css
.terminal__body { position: relative; }

.terminal-line {
  min-height: 1.72em;
  display: flex;
  align-items: baseline;
  gap: 0.55rem;
  color: rgb(238 244 255 / 68%);
  white-space: pre-wrap;
}

.terminal-line--blank { min-height: 1em; }
.terminal-line--cmd .terminal-line__text { color: #f7f9ff; }
.terminal-line--gold { color: #f4cf67; font-weight: 650; }
.terminal-line__prompt { color: #f6cb5f; }
.terminal-line__prefix { color: #87e0a2; }

.terminal-cursor {
  width: 0.58em;
  height: 1.05em;
  display: inline-block;
  translate: 0 0.18em;
  background: #f4cf67;
  animation: terminal-cursor 0.9s step-end infinite;
}

.launch-cta {
  margin-top: 1rem;
  min-height: 44px;
  padding: 0.68rem 1rem;
  border: 1px solid rgb(244 207 103 / 56%);
  border-radius: 999px;
  color: #10182a;
  background: #f4cf67;
  font: 650 0.72rem/1 'Fira Code Variable', monospace;
  letter-spacing: 0.035em;
  cursor: pointer;
  box-shadow: 0 8px 24px rgb(244 207 103 / 16%);
}

.launch-cta:hover { background: #ffe18d; }
.launch-cta:active { transform: translateY(1px); }
.launch-cta:focus-visible { outline: 3px solid #8bc8ff; outline-offset: 3px; }

@keyframes terminal-cursor { 50% { opacity: 0; } }

@media (prefers-reduced-motion: reduce) {
  .terminal-cursor { animation: none; }
}
```

- [x] **Step 6: Add first-visit and skip E2E tests**

Append tests that:

```js
test('reveals the first visit and reaches ready', async ({ page }) => {
  await page.clock.install();
  await openFreshHome(page);
  await page.clock.runFor(5000);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
  await expect(page.locator('.terminal-line')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /launch/i })).toBeVisible();
});

test('skips the intro once from click or a non-Enter key', async ({ page }) => {
  await openFreshHome(page);
  await page.getByTestId('macbook').click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
  await expect(page.locator('.terminal-line')).toHaveCount(6);
});
```

- [x] **Step 7: Run terminal unit and E2E tests**

Run:

```powershell
npx vitest run tests/unit/terminal.test.js tests/unit/home-state.test.js
npx playwright test tests/e2e/home-intro.spec.js --workers=1
```

Expected: all focused tests PASS.

- [x] **Step 8: Commit the terminal sequence**

```powershell
git add src/home tests/unit/terminal.test.js tests/e2e/home-intro.spec.js
git commit -m "feat: add terminal intro sequence"
```

---

### Task 5: Add returning-visitor auto-launch behavior

**Files:**

- Modify: `src/home/home.js`
- Modify: `tests/e2e/home-intro.spec.js`
- Modify: `tests/unit/home-state.test.js`

- [x] **Step 1: Add failing return-visit and storage-failure E2E tests**

Append to `tests/e2e/home-intro.spec.js`:

```js
const VISITED_KEY = 'learning-rebuild.home.visited.v1';

test('shows returning visitors the ready terminal and auto-launches after 700ms', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript((key) => window.localStorage.setItem(key, '1'), VISITED_KEY);
  await page.goto('/');
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
  await expect(page.locator('.terminal-line')).toHaveCount(6);
  await page.clock.runFor(699);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
  await page.clock.runFor(1);
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'launching');
});

test('falls back to a usable first visit when localStorage throws', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, 'getItem', {
      configurable: true,
      value() { throw new Error('blocked'); },
    });
    Object.defineProperty(Storage.prototype, 'setItem', {
      configurable: true,
      value() { throw new Error('blocked'); },
    });
  });
  await page.goto('/');
  await page.getByTestId('macbook').click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
  await expect(page.getByRole('button', { name: /launch/i })).toBeVisible();
});
```

- [x] **Step 2: Run the focused E2E tests and verify return auto-launch fails**

Run:

```powershell
npx playwright test tests/e2e/home-intro.spec.js --workers=1
```

Expected: first-visit tests PASS; return-visit auto-launch test FAILS.

- [x] **Step 3: Implement return-visit scheduling in `createHomeApp`**

Add `returning`, `autoLaunchTimer`, `clearAutoLaunch`, and the first minimal `requestLaunch` implementation inside `createHomeApp`:

```js
const returning = readVisited(storage);
let autoLaunchTimer = null;

const clearAutoLaunch = () => {
  if (autoLaunchTimer === null) return;
  window.clearTimeout(autoLaunchTimer);
  autoLaunchTimer = null;
};

const requestLaunch = () => {
  clearAutoLaunch();
  const next = transitionHomeState(state, HOME_EVENTS.LAUNCH);
  if (next === state) return false;
  setState(next);
  elements.launchButton.hidden = true;
  return true;
};

if (returning) {
  terminalSequence.finish();
  autoLaunchTimer = window.setTimeout(requestLaunch, 700);
} else {
  terminalSequence.start();
}
```

Replace the unconditional `terminalSequence.start()` from Task 4 with the conditional block above. Add `clearAutoLaunch()` to `destroy()`. Do not bind manual launch yet; Task 6 binds Enter and CTA to this same function.

- [x] **Step 4: Run return-visit tests three times**

Run:

```powershell
1..3 | ForEach-Object { npx playwright test tests/e2e/home-intro.spec.js --workers=1 }
```

Expected: all three runs PASS with no duplicate response.

- [x] **Step 5: Commit return-visit behavior**

```powershell
git add src/home/home.js tests/e2e/home-intro.spec.js tests/unit/home-state.test.js
git commit -m "feat: add returning visitor launch behavior"
```

---

### Task 6: Add Enter/CTA launch and the twelve-step progress bar

**Files:**

- Create: `tests/unit/launch-transition.test.js`
- Create: `src/home/launch-transition.js`
- Modify: `src/home/home.js`
- Modify: `src/home/home.css`
- Modify: `tests/e2e/home-intro.spec.js`

- [x] **Step 1: Write failing progress scheduler tests**

Create `tests/unit/launch-transition.test.js`:

```js
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLaunchProgress } from '../../src/home/launch-transition.js';

describe('launch progress', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reports all twelve steps and completes once', async () => {
    const steps = [];
    const onComplete = vi.fn();
    const progress = createLaunchProgress({ onStep: (step) => steps.push(step), onComplete });
    progress.start();
    progress.start();
    await vi.runAllTimersAsync();
    expect(steps).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('does not complete after cancellation', async () => {
    const onComplete = vi.fn();
    const progress = createLaunchProgress({ onStep: vi.fn(), onComplete });
    progress.start();
    progress.cancel();
    await vi.runAllTimersAsync();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
```

- [x] **Step 2: Run the unit test and verify the missing module failure**

Run:

```powershell
npx vitest run tests/unit/launch-transition.test.js
```

Expected: FAIL because `src/home/launch-transition.js` does not exist.

- [x] **Step 3: Implement the progress scheduler**

Create `src/home/launch-transition.js`:

```js
export const LAUNCH_STEP_COUNT = 12;

export function createLaunchProgress({ onStep, onComplete, intervalMs = 80 }) {
  let timer = null;
  let step = 0;
  let started = false;
  let cancelled = false;
  let completed = false;

  const tick = () => {
    if (cancelled || completed) return;
    step += 1;
    onStep(step);
    if (step >= LAUNCH_STEP_COUNT) {
      completed = true;
      timer = null;
      onComplete();
      return;
    }
    timer = setTimeout(tick, intervalMs);
  };

  return {
    start() {
      if (started || cancelled || completed) return;
      started = true;
      timer = setTimeout(tick, intervalMs);
    },
    cancel() {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
      timer = null;
    },
  };
}
```

- [x] **Step 4: Render and coordinate the launch progress**

In `renderHomeShell`, include this hidden progress region after the CTA:

```html
<div class="launch-progress" data-launch-progress hidden>
  <div class="launch-progress__label">
    <span>launching learning-os</span><output data-progress-output>0 / 12</output>
  </div>
  <div class="launch-progress__track" role="progressbar" aria-label="Launching learning OS" aria-valuemin="0" aria-valuemax="12" aria-valuenow="0" data-progress-track>
    ${Array.from({ length: 12 }, (_, index) => `<span data-progress-step="${index + 1}"></span>`).join('')}
  </div>
</div>
```

Add these returned elements in `renderHomeShell`:

```js
progress: root.querySelector('[data-launch-progress]'),
progressTrack: root.querySelector('[data-progress-track]'),
progressOutput: root.querySelector('[data-progress-output]'),
progressSteps: [...root.querySelectorAll('[data-progress-step]')],
```

Import the progress module in `home.js`:

```js
import { createLaunchProgress } from './launch-transition.js';
```

Replace the minimal Task 5 `requestLaunch` with:

```js
let launchProgress = null;

const requestLaunch = () => {
  clearAutoLaunch();
  const next = transitionHomeState(state, HOME_EVENTS.LAUNCH);
  if (next === state) return false;
  setState(next);
  elements.launchButton.disabled = true;
  elements.launchButton.hidden = true;
  elements.terminalLines.querySelector('.terminal-cursor')?.remove();
  appendTerminalLine(elements.terminalLines, {
    type: 'output',
    prompt: '',
    prefix: '→',
    text: 'launching secure session...',
    showCursor: false,
  });
  elements.progress.hidden = false;
  launchProgress = createLaunchProgress({
    onStep(step) {
      elements.progressTrack.setAttribute('aria-valuenow', String(step));
      elements.progressOutput.value = `${step} / 12`;
      elements.progressSteps.forEach((cell, index) => {
        cell.classList.toggle('is-filled', index < step);
      });
    },
    onComplete() {
      elements.app.dataset.launchComplete = 'true';
      elements.app.dispatchEvent(new CustomEvent('home:launch-complete', { bubbles: true }));
    },
  });
  launchProgress.start();
  return true;
};

const onLaunchClick = (event) => {
  event.stopPropagation();
  requestLaunch();
};

const onKeyDown = (event) => {
  if (state === HOME_STATES.INTRO_TYPING) {
    if (event.key !== 'Enter') finishIntro();
    return;
  }
  if (state === HOME_STATES.INTRO_READY && event.key === 'Enter') {
    event.preventDefault();
    requestLaunch();
  }
};
```

Bind `elements.launchButton.addEventListener('click', onLaunchClick)`. In `destroy()`, remove that listener and call `launchProgress?.cancel()`.

Append the progress styling:

```css
.launch-progress { margin-top: 1rem; }

.launch-progress__label {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.55rem;
  color: rgb(238 244 255 / 72%);
  font-size: 0.68rem;
}

.launch-progress__track {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 4px;
}

.launch-progress__track span {
  height: 10px;
  border: 1px solid rgb(244 207 103 / 34%);
  border-radius: 2px;
  background: rgb(255 255 255 / 5%);
}

.launch-progress__track span.is-filled {
  border-color: #f4cf67;
  background: #f4cf67;
  box-shadow: 0 0 10px rgb(244 207 103 / 28%);
}
```

- [x] **Step 5: Add progress, duplicate-input, and accessibility E2E tests**

Append to `tests/e2e/home-intro.spec.js`:

```js
test('starts once from Enter and completes all twelve progress steps', async ({ page }) => {
  await page.clock.install();
  await openFreshHome(page);
  await page.getByTestId('macbook').click();
  await page.evaluate(() => {
    window.__launchCompleteCount = 0;
    document.addEventListener('home:launch-complete', () => {
      window.__launchCompleteCount += 1;
    });
  });
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'launching');
  await expect(page.getByRole('progressbar', { name: 'Launching learning OS' })).toHaveAttribute('aria-valuenow', '0');
  await page.clock.runFor(960);
  await expect(page.getByRole('progressbar', { name: 'Launching learning OS' })).toHaveAttribute('aria-valuenow', '12');
  await expect(page.locator('.terminal-line', { hasText: 'launching secure session' })).toHaveCount(1);
  await expect(page.locator('[data-launch-progress]')).toHaveCount(1);
  expect(await page.evaluate(() => window.__launchCompleteCount)).toBe(1);
});

test('starts from the CTA on the mobile path', async ({ page }) => {
  await page.clock.install();
  await page.setViewportSize({ width: 390, height: 844 });
  await openFreshHome(page);
  await page.getByTestId('macbook').click();
  const launch = page.getByRole('button', { name: /launch/i });
  await expect(launch).toBeVisible();
  await launch.click();
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'launching');
  await page.clock.runFor(960);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '12');
});

test('manual launch cancels the returning visitor timer', async ({ page }) => {
  await page.clock.install();
  await page.addInitScript((key) => window.localStorage.setItem(key, '1'), VISITED_KEY);
  await page.goto('/');
  await page.keyboard.press('Enter');
  await page.clock.runFor(1660);
  await expect(page.locator('.terminal-line', { hasText: 'launching secure session' })).toHaveCount(1);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '12');
});
```

- [x] **Step 6: Run focused tests and repeat the launch E2E three times**

Run:

```powershell
npx vitest run tests/unit/launch-transition.test.js tests/unit/home-state.test.js tests/unit/terminal.test.js
1..3 | ForEach-Object { npx playwright test tests/e2e/home-intro.spec.js --workers=1 }
```

Expected: all tests PASS on every run.

- [x] **Step 7: Commit the launch sequence**

```powershell
git add src/home tests/unit/launch-transition.test.js tests/e2e/home-intro.spec.js
git commit -m "feat: add enter launch progress sequence"
```

---

### Task 7: Add visual regression and complete the first-batch review gate

**Files:**

- Create: `tests/visual/home.visual.spec.js`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-macbook-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-macbook-1280x720-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-macbook-390x844-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-terminal-ready-1440x900-chromium-win32.png`
- Create: `tests/visual/home.visual.spec.js-snapshots/home-progress-midpoint-1440x900-chromium-win32.png`

- [x] **Step 1: Write the visual scenarios before creating baselines**

Create `tests/visual/home.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

test.skip(
  process.platform !== 'win32',
  'Visual baselines are approved only for bundled Chromium on Windows.',
);

async function openVisualHome(page, viewport) {
  await page.clock.install();
  await page.setViewportSize(viewport);
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto('/');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'terminal'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Learning'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  for (const font of fonts) expect(font.loaded, `${font.name} should load`).toBe(true);
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
}

for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`home MacBook at ${viewport.name}`, async ({ page }) => {
    await openVisualHome(page, viewport);
    await expect(page).toHaveScreenshot(`home-macbook-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixels: 100,
    });
  });
}

test('home terminal ready at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.finishIntro());
  await expect(page.getByTestId('home-experience')).toHaveAttribute('data-home-state', 'introReady');
  await expect(page).toHaveScreenshot('home-terminal-ready-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});

test('home progress midpoint at 1440x900', async ({ page }) => {
  await openVisualHome(page, { width: 1440, height: 900 });
  await page.evaluate(() => window.__homeApp.finishIntro());
  await page.keyboard.press('Enter');
  await page.clock.runFor(480);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '6');
  await expect(page).toHaveScreenshot('home-progress-midpoint-1440x900.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  });
});
```

The clock remains installed and paused during each screenshot, so the midpoint cannot advance between its assertion and capture.

- [x] **Step 2: Run the visual suite and verify missing snapshots**

Run:

```powershell
npx playwright test tests/visual/home.visual.spec.js --workers=1
```

Expected: FAIL with missing baseline snapshots.

- [x] **Step 3: Inspect all five rendered states before approving baselines**

Open the Playwright actual images and verify:

- 1440×900 MacBook is centered and uses the intended 760px overall width.
- 1280×720 base and shadow are not clipped.
- 390×844 has no horizontal overflow and the CTA remains reachable.
- terminal Ready has six rows, a visible CTA, and no duplicate cursor.
- progress midpoint has exactly six filled cells and `aria-valuenow="6"`.

Fix CSS or behavior issues before snapshot approval.

- [x] **Step 4: Create the approved Windows Chromium baselines**

Run:

```powershell
npx playwright test tests/visual/home.visual.spec.js --update-snapshots --workers=1
```

Expected: five snapshot files are created and the visual suite PASSes.

- [x] **Step 5: Run the full verification ladder**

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

- all unit tests PASS;
- all Canvas and Home E2E tests PASS;
- the isolated performance gate PASSes;
- all Canvas and Home visual tests PASS;
- Vite build PASSes and emits both `index.html` and `infinite-canvas.html`;
- `git diff --check` reports no errors.

- [x] **Step 6: Review scope and behavior before the final test commit**

Run:

```powershell
git status --short
git diff --stat e4f6dd9...HEAD
git log --oneline --decorate e4f6dd9..HEAD
```

Confirm:

- no Canvas implementation file changed;
- only the approved first-batch Home features were added;
- `CLAUDE.md` and `AGENTS.md` still hash identically;
- no Esther personal or brand assets appear in the diff;
- commits remain task-scoped.

- [x] **Step 7: Commit the visual and final regression coverage**

```powershell
git add tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots
git commit -m "test: verify first home experience slice"
```

---

## Inline execution checkpoints

The selected execution mode is Inline Execution. Stop for a concise review update after:

1. Task 1: entry migration and Canvas isolation.
2. Task 4: first-visit terminal flow.
3. Task 6: return visit plus single-shot launch flow.
4. Task 7: complete regression and visual acceptance.

At each checkpoint report the commit, tests run, observed result, and any deviation from this plan before continuing.
