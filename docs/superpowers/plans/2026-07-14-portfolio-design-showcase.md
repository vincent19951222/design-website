# Stage Four B5B Design System Showcase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement and visually approve the four Stage 4 Design System Showcase routes, their scoped shared shell, Components and ReadMe interactions, Design Story, corrected Works entry, and responsive navigation.

**Architecture:** Four thin static HTML entries load one `src/design-showcase/main.js`, which resolves a route-specific page module and mounts it through a shared Showcase shell. Shared modules own validation, display-token data, segmented-control semantics, keyboard behavior, navigation, error handling, and live announcements; page modules own composition, immutable Mock data, reducer state, and route-specific rendering.

**Tech Stack:** Vanilla JavaScript ES modules, Vite multi-page entries, DOM rendering, scoped CSS custom properties, Vitest, Playwright E2E and visual regression, PowerShell rule synchronization.

## Global Constraints

- Execute only after the Stage 4 Monitor records `S4-B5A` as `integrated` with `postMergeGate: passed` and advances `currentCursor` to `S4-B5B`.
- The launch base must contain inherited preflight stabilization commits `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` and `bd900aaba17d1e85cf97d42dcc86303a624e9ff0`; both change only `tests/visual/home.visual.spec.js` and change no product code, visual baseline, threshold, or test coverage.
- Reuse the registered clean `feature/portfolio-design-showcase` worktree at `E:\Projects\design-website\.worktrees\portfolio-design-showcase` by fast-forwarding it from old launch `2448f50eb50ea9a67bf8dbc5d07797675847f06c` to the refreshed Monitor launch commit. Do not delete, recreate, merge into, or rebase the child.
- If the `S4-B5A` post-merge interfaces, route inventory, build inputs, test commands, rule hashes, or gate counts differ materially from this Plan, stop and refresh the Spec and Plan before product changes.
- Implement exactly four route IDs: `learning-design-system`, `components-preview`, `readme-cards`, and `design-skill-story`.
- Keep all Showcase Token and CSS changes scoped to `src/design-showcase/**`; do not refactor or retheme Home, Works, Article, Dashboard, Knowledge Network, or Infinite Canvas.
- Use committed generic English-first learning content and original project SVG assets; do not copy Esther's personal text, images, Logo, or brand assets.
- Components Preview owns only `category`, `theme`, and `size`; ReadMe Cards owns only `category` and `previewState`; state is memory-only and resets on refresh.
- Use no framework, third-party component library, Storybook, code editor, code export, download, persistence, network API, drag interaction, or scroll-driven animation.
- Keep `Back to Works` at `/#works`, child-page `Back to Design System` at `/design-system/`, and all group navigation as real static links.
- Prioritize `1440×900` and `1280×720`, with a complete operable path at `390×844`; visible primary targets remain at least approximately `44×44px` and horizontal overflow remains zero.
- Approve eighteen new Showcase visual baselines and replace/reapprove the four existing Works baselines named in the Spec.
- The expected final Vite build contains sixteen entries: the twelve-entry `S4-B5A` baseline plus four Showcase entries. Use the literal integrated baseline if freshness review changes this count.
- Follow TDD for every behavior change: failing test, observed failure, minimum implementation, related pass, diff review, task-level commit.
- Do not edit `AGENTS.md` directly. Edit `CLAUDE.md`, then run `powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1`.
- Do not edit the Stage 4 Monitor, merge the child branch, create `S4-B5C` product files, delete worktrees, or merge `main` from this Plan.

---

## Planned File Map

### Shared Showcase runtime

- `src/design-showcase/main.js` — reads `body.dataset.routeId`, resolves the route and page module, imports shared/page CSS, and exposes a DEV controller.
- `src/design-showcase/showcase-page.js` — validates page metadata and safe data boundaries.
- `src/design-showcase/showcase-shell.js` — renders landmarks, navigation, header, content mount, errors, and live region.
- `src/design-showcase/showcase-controls.js` — renders single-select button groups and their ARIA contract.
- `src/design-showcase/showcase-state.js` — pure allowed-value, roving-key, card-filter, and immutable-state helpers.
- `src/design-showcase/showcase-interactions.js` — mounts delegated click/keyboard behavior and route-specific reducers.
- `src/design-showcase/design-tokens.js` — frozen Showcase-only Token data and allowed control values.
- `src/design-showcase/design-showcase.css` — shared shell, type, navigation, controls, focus, error, and responsive rules.
- `src/design-showcase/pages/index.js` — explicit four-page registry.

### Route modules

- `src/design-showcase/pages/learning-design-system.js` and `src/design-showcase/learning-design-system.css` — system home composition.
- `src/design-showcase/pages/components-preview.js` and `src/design-showcase/components-preview.css` — component-stage data, reducer, and renderer.
- `src/design-showcase/pages/readme-cards.js` and `src/design-showcase/readme-cards.css` — card data, reducer, filter, and state preview.
- `src/design-showcase/pages/design-skill-story.js` and `src/design-showcase/design-skill-story.css` — static process narrative.

### Static entries and assets

- `design-system/index.html`
- `design-system/components-preview.html`
- `design-system/readme-cards.html`
- `design-system/design-skill-story.html`
- `public/assets/learning-placeholders/design-system-map.svg`
- `public/assets/learning-placeholders/components-preview-board.svg`
- `public/assets/learning-placeholders/readme-card-anatomy.svg`
- `public/assets/learning-placeholders/design-skill-story.svg`

### Tests and evidence

- `tests/unit/design-showcase-page.test.js`
- `tests/unit/design-showcase-state.test.js`
- `tests/unit/design-showcase-pages.test.js`
- `tests/e2e/design-showcase.spec.js`
- `tests/visual/design-showcase.visual.spec.js`
- `tests/visual/design-showcase.visual.spec.js-snapshots/`
- `docs/learning/design-showcase-reference-audit.md`
- `docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md`

### Shared registries and affected regressions

- `src/portfolio/route-registry.js`
- `src/works/works-data.js`
- `vite.config.js`
- `tests/unit/portfolio-registry.test.js`
- `tests/unit/works-data.test.js`
- `tests/e2e/entries.spec.js`
- `tests/e2e/works.spec.js`
- `tests/visual/home.visual.spec.js`
- `tests/visual/home.visual.spec.js-snapshots/`
- `docs/learning/internal-route-inventory.md`
- `CLAUDE.md`
- `AGENTS.md` generated by the sync script

---

### Task 1: Pass the launch freshness gate and record the reference audit

**Files:**

- Read: `CLAUDE.md`
- Read: `AGENTS.md`
- Read: `docs/superpowers/specs/2026-07-14-stage-four-portfolio-design.md`
- Read: `docs/superpowers/specs/2026-07-14-stage-four-execution-roadmap-design.md`
- Read: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`
- Read: `docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md`
- Read: `docs/superpowers/specs/2026-07-14-portfolio-design-showcase-design.md`
- Read: `src/portfolio/route-registry.js`
- Read: `src/works/works-data.js`
- Read: `vite.config.js`
- Read: `package.json`
- Read: `tests/visual/home.visual.spec.js`
- Create: `docs/learning/design-showcase-reference-audit.md`

**Interfaces:**

- Consumes the integrated `S4-B5A` evidence, exact current route contracts, build inputs, tests, and public reference structure.
- Produces a clean eligible implementation worktree and one committed audit that records observed evidence without copying reference assets.

- [ ] **Step 1: Verify launch ownership, dependency, branch, worktree, and rules**

Run from `E:\Projects\design-website\.worktrees\portfolio-design-showcase`:

```powershell
git status --short --branch
git branch --show-current
$monitor = '..\works-portfolio\docs\superpowers\plans\2026-07-14-stage-four-execution-monitor.md'
$clockStabilization = '5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78'
$exitStabilization = 'bd900aaba17d1e85cf97d42dcc86303a624e9ff0'
Select-String -Path $monitor -Pattern '^currentCursor: S4-B5B$'
Select-String -Path $monitor -Pattern '^currentManagedUnit: S4-B5B$'
Select-String -Path $monitor -Pattern '### S4-B5A|status: integrated|postMergeGate: passed'
git merge-base --is-ancestor $clockStabilization HEAD
if ($LASTEXITCODE -ne 0) { throw 'Inherited Home visual clock stabilization is missing from the launch base' }
git merge-base --is-ancestor $exitStabilization HEAD
if ($LASTEXITCODE -ne 0) { throw 'Inherited Home exit visual stabilization is missing from the launch base' }
$stabilizedPaths = @(@(
    git diff-tree --no-commit-id --name-only -r $clockStabilization
    git diff-tree --no-commit-id --name-only -r $exitStabilization
  ) | Sort-Object -Unique)
if ($stabilizedPaths.Count -ne 1 -or $stabilizedPaths[0] -ne 'tests/visual/home.visual.spec.js') { throw 'Unexpected inherited stabilization scope' }
$clockContract = @(rg -n "clock\.install\(\{ time: visualTime \}\)|pauseAt\(visualTime\.getTime\(\) \+ 60000\)|setSystemTime\(visualTime\)|fastForward\(100\)" tests/visual/home.visual.spec.js)
if ($clockContract.Count -ne 4) { throw 'Inherited Home visual clock contract differs from the approved refresh' }
$exitContract = @(rg -n "expect\.poll\(\(\) => page\.evaluate\(\(\) => Boolean\(window\.__homeApp\)\)\)|seekExit\(0\.25\)|page\.waitForTimeout\(100\)" tests/visual/home.visual.spec.js)
if ($exitContract.Count -ne 3) { throw 'Inherited Home exit visual contract differs from the approved refresh' }
git merge-base --is-ancestor feature/works-portfolio HEAD
if ($LASTEXITCODE -ne 0) { throw 'Implementation branch is not based on feature/works-portfolio' }
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Expected: branch is `feature/portfolio-design-showcase`, worktree is clean, `S4-B5A` is integrated, Monitor launch state owns `S4-B5B`, both stabilization commits and their single-file / four-line clock / three-line exit contracts are present, the child is based on the refreshed integration launch, and rule hashes match. If any condition fails, stop without product changes.

- [ ] **Step 2: Verify the live Stage 4 baseline**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
Get-ChildItem dist -Recurse -Filter *.html | Sort-Object FullName | Select-Object -ExpandProperty FullName
```

Expected: all integrated tests pass with the refreshed inherited baseline: inventory clean; 28 Unit files / 186 Unit; 206 non-performance E2E; 1 Canvas performance; 84 Visual; twelve HTML entries. Record literal performance timing and every command result for the final Verification. If product contracts or counts differ materially, stop and refresh this Plan.

- [ ] **Step 3: Capture reference HTTP and screenshot evidence without committing it**

```powershell
$referenceDir = '.superpowers\reference\stage-four-design-showcase'
New-Item -ItemType Directory -Force $referenceDir | Out-Null
$routes = @(
  @{ id='learning-design-system'; url='https://hiesther.me/tutorials/esther-design-system/' },
  @{ id='components-preview'; url='https://hiesther.me/tutorials/esther-design-system/components-preview.html' },
  @{ id='readme-cards'; url='https://hiesther.me/tutorials/esther-design-system/demo-readme-cards.html' },
  @{ id='design-skill-story'; url='https://hiesther.me/tutorials/esther-design-system/design-skill-story.html' }
)
foreach ($route in $routes) {
  $response = Invoke-WebRequest -Uri $route.url -Method Head
  if ($response.StatusCode -ne 200) { throw "$($route.id) returned $($response.StatusCode)" }
  npx.cmd playwright screenshot --viewport-size="1440,900" --full-page $route.url "$referenceDir\$($route.id)-1440x900.png"
  npx.cmd playwright screenshot --viewport-size="390,844" --full-page $route.url "$referenceDir\$($route.id)-390x844.png"
}
```

Expected: each route returns HTTP 200 and eight temporary screenshots exist only below the Git-ignored reference directory. If a route fails or its page type materially differs from the approved Spec, stop for `needs-refresh` rather than inventing replacement scope.

- [ ] **Step 4: Write the evidence-based audit**

Create `docs/learning/design-showcase-reference-audit.md` with this exact structure and replace every bracketed evidence field with observed facts before committing:

```markdown
# Design Showcase Reference Audit

## Audit Context

- Date: 2026-07-14
- Batch: S4-B5B
- Viewports: 1440×900 and 390×844
- Runtime dependency: none; screenshots remain Git-ignored

## Route Findings

### Learning Design System

- HTTP: 200
- Desktop structure: record the literal observed sections and column relationships.
- Mobile reflow: record the literal observed reading order.
- Visual cues retained generically: record the observed type, spacing, color, and border relationships.
- Personal or branded material excluded: list the observed material that will not be copied.

### Components Preview

- HTTP: 200
- Categories: record the literal observed category semantics.
- Theme and size behavior: record the literal observed state changes.
- Desktop/mobile composition: record the literal observed layout and reflow.
- Approved implementation delta: scoped deterministic preview only

### ReadMe Cards

- HTTP: 200
- Category behavior: record the literal observed filter behavior.
- State behavior: record the literal observed state behavior.
- Card anatomy: record the literal observed hierarchy.
- Approved implementation delta: six original generic cards

### Design Skill Story

- HTTP: 200
- Narrative order: record the literal observed section order.
- Desktop/mobile composition: record the literal observed layout and reflow.
- Approved implementation delta: Observe → Name → Compose → Verify

## Scope Conclusion

- All four routes remain design-showcase pages.
- No runtime service, persistence, editor, download, drag, or new page type is required.
- The approved Spec remains implementable without copying personal content or brand assets.
```

Expected: no brackets, placeholder labels, instructions, or unevaluated observations remain in the committed audit.

- [ ] **Step 5: Verify and commit the audit only**

```powershell
git check-ignore .superpowers/reference/stage-four-design-showcase/learning-design-system-1440x900.png
rg -n 'record the literal|TBD|TODO' docs/learning/design-showcase-reference-audit.md
git diff --check
git status --short
git add docs/learning/design-showcase-reference-audit.md
git commit -m "docs: audit design showcase references"
```

Expected: the temporary screenshots are ignored, `rg` returns no matches, and the commit contains only the audit.

---

### Task 2: Define Showcase tokens, validation, state helpers, and page registry

**Files:**

- Create: `src/design-showcase/design-tokens.js`
- Create: `src/design-showcase/showcase-page.js`
- Create: `src/design-showcase/showcase-state.js`
- Create: `src/design-showcase/pages/index.js`
- Create: `src/design-showcase/pages/learning-design-system.js`
- Create: `src/design-showcase/pages/components-preview.js`
- Create: `src/design-showcase/pages/readme-cards.js`
- Create: `src/design-showcase/pages/design-skill-story.js`
- Create: `tests/unit/design-showcase-page.test.js`
- Create: `tests/unit/design-showcase-state.test.js`
- Create: `tests/unit/design-showcase-pages.test.js`

**Interfaces:**

- Produces `DESIGN_TOKENS`, `COMPONENT_CATEGORIES`, `PREVIEW_THEMES`, `PREVIEW_SIZES`, `README_CATEGORIES`, and `README_STATES` as frozen arrays/objects.
- Produces `validateShowcasePage(page, route, routes) -> string[]`.
- Produces `resolveAllowedValue(values, requested, fallback) -> string`.
- Produces `moveControlValue(values, current, key) -> string`.
- Produces `filterReadmeCards(cards, category) -> object[]` without mutation.
- Produces `getShowcasePage(routeId) -> page module | null`.
- Produces page modules exporting `page`, `initialState`, `reducer`, and `renderContent`.

- [ ] **Step 1: Write failing Token, state, validator, reducer, and registry tests**

Create `tests/unit/design-showcase-state.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  COMPONENT_CATEGORIES,
  PREVIEW_SIZES,
  PREVIEW_THEMES,
  README_CATEGORIES,
  README_STATES,
} from '../../src/design-showcase/design-tokens.js';
import {
  filterReadmeCards,
  moveControlValue,
  resolveAllowedValue,
} from '../../src/design-showcase/showcase-state.js';
import {
  initialState as componentInitialState,
  reducer as reduceComponents,
} from '../../src/design-showcase/pages/components-preview.js';
import {
  cards,
  initialState as readmeInitialState,
  reducer as reduceReadme,
} from '../../src/design-showcase/pages/readme-cards.js';

describe('Showcase control state', () => {
  it('defines the exact approved allowed values', () => {
    expect(COMPONENT_CATEGORIES).toEqual(['actions', 'inputs', 'feedback', 'navigation']);
    expect(PREVIEW_THEMES).toEqual(['paper', 'ink']);
    expect(PREVIEW_SIZES).toEqual(['compact', 'comfortable']);
    expect(README_CATEGORIES).toEqual(['all', 'starter', 'guide', 'reference']);
    expect(README_STATES).toEqual(['default', 'hover', 'focus']);
  });

  it('keeps a valid value and falls back from an invalid value', () => {
    expect(resolveAllowedValue(PREVIEW_THEMES, 'ink', 'paper')).toBe('ink');
    expect(resolveAllowedValue(PREVIEW_THEMES, 'neon', 'paper')).toBe('paper');
  });

  it('moves roving controls with Arrow, Home, and End keys', () => {
    expect(moveControlValue(PREVIEW_THEMES, 'paper', 'ArrowRight')).toBe('ink');
    expect(moveControlValue(PREVIEW_THEMES, 'paper', 'ArrowLeft')).toBe('ink');
    expect(moveControlValue(COMPONENT_CATEGORIES, 'feedback', 'Home')).toBe('actions');
    expect(moveControlValue(COMPONENT_CATEGORIES, 'inputs', 'End')).toBe('navigation');
    expect(moveControlValue(COMPONENT_CATEGORIES, 'inputs', 'Enter')).toBe('inputs');
  });

  it('filters ReadMe cards without changing source order or source data', () => {
    const before = structuredClone(cards);
    expect(filterReadmeCards(cards, 'guide').map((card) => card.id))
      .toEqual(['field-guide', 'review-loop']);
    expect(filterReadmeCards(cards, 'all')).toHaveLength(6);
    expect(cards).toEqual(before);
  });

  it('changes component controls independently', () => {
    const category = reduceComponents(componentInitialState, { type: 'select-category', value: 'feedback' });
    const theme = reduceComponents(category, { type: 'select-theme', value: 'ink' });
    const size = reduceComponents(theme, { type: 'select-size', value: 'compact' });
    expect(size).toEqual({ activeCategory: 'feedback', activeTheme: 'ink', activeSize: 'compact' });
    expect(reduceComponents(size, { type: 'select-theme', value: 'neon' })).toBe(size);
    expect(reduceComponents(size, { type: 'unknown' })).toBe(size);
  });

  it('changes ReadMe filter and preview state independently', () => {
    const filtered = reduceReadme(readmeInitialState, { type: 'select-category', value: 'reference' });
    const focused = reduceReadme(filtered, { type: 'select-preview-state', value: 'focus' });
    expect(focused).toEqual({ activeCategory: 'reference', previewState: 'focus' });
    expect(reduceReadme(focused, { type: 'select-category', value: 'missing' })).toBe(focused);
    expect(reduceReadme(focused, { type: 'unknown' })).toBe(focused);
  });
});
```

Create `tests/unit/design-showcase-page.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import { validateShowcasePage } from '../../src/design-showcase/showcase-page.js';
import { page as homePage } from '../../src/design-showcase/pages/learning-design-system.js';

describe('Showcase page validation', () => {
  const route = PORTFOLIO_ROUTES.find(({ id }) => id === 'learning-design-system');

  it('accepts a safe page for its design-showcase route', () => {
    expect(validateShowcasePage(homePage, route, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('rejects route mismatches, unsafe covers, and external group links', () => {
    expect(validateShowcasePage({
      ...homePage,
      routeId: 'components-preview',
      cover: 'https://example.com/cover.png',
      groupNav: [{ routeId: 'learning-design-system', href: 'https://example.com' }],
    }, route, PORTFOLIO_ROUTES)).toEqual(expect.arrayContaining([
      'page routeId must match route id',
      'page cover must use /assets/',
      'groupNav href must match its registered local route',
    ]));
  });

  it('rejects a non-showcase route and unsafe text fields', () => {
    const works = { ...route, pageType: 'article' };
    expect(validateShowcasePage({ ...homePage, title: '<script>alert(1)</script>' }, works, PORTFOLIO_ROUTES))
      .toEqual(expect.arrayContaining([
        'route must be design-showcase',
        'page text must not contain markup',
      ]));
  });
});
```

Create `tests/unit/design-showcase-pages.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { getShowcasePage } from '../../src/design-showcase/pages/index.js';

describe('Showcase pages registry', () => {
  it('returns the four explicit page modules', () => {
    expect([
      'learning-design-system',
      'components-preview',
      'readme-cards',
      'design-skill-story',
    ].map((id) => getShowcasePage(id)?.page.routeId)).toEqual([
      'learning-design-system',
      'components-preview',
      'readme-cards',
      'design-skill-story',
    ]);
  });

  it('returns null for an unknown route', () => {
    expect(getShowcasePage('missing')).toBeNull();
  });

  it('keeps static reducers side-effect free', () => {
    for (const id of ['learning-design-system', 'design-skill-story']) {
      const module = getShowcasePage(id);
      expect(module.reducer(module.initialState, { type: 'anything' })).toBe(module.initialState);
    }
  });
});
```

- [ ] **Step 2: Run the new Unit tests and verify the missing-module failure**

```powershell
npx.cmd vitest run tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js
```

Expected: FAIL because `src/design-showcase/**` does not exist.

- [ ] **Step 3: Implement frozen Tokens and pure state helpers**

Create `src/design-showcase/design-tokens.js`:

```js
const freezeList = (values) => Object.freeze([...values]);

export const COMPONENT_CATEGORIES = freezeList(['actions', 'inputs', 'feedback', 'navigation']);
export const PREVIEW_THEMES = freezeList(['paper', 'ink']);
export const PREVIEW_SIZES = freezeList(['compact', 'comfortable']);
export const README_CATEGORIES = freezeList(['all', 'starter', 'guide', 'reference']);
export const README_STATES = freezeList(['default', 'hover', 'focus']);

export const DESIGN_TOKENS = Object.freeze({
  colors: Object.freeze({
    paper: '#f3efe5', surface: '#fffdf8', cream: '#f5edda', ink: '#112a50',
    muted: '#6f7681', line: '#d8d1c4', yellow: '#f1c84a', coral: '#dc765f', green: '#5f806d',
  }),
  type: Object.freeze({
    display: 'Fraunces Variable', body: 'Noto Sans SC Variable',
    mono: 'Fira Code Variable', annotation: 'Caveat Variable',
  }),
  spacing: freezeList([4, 8, 12, 16, 24, 32, 48, 64]),
  radii: freezeList([6, 12, 18]),
  shadows: freezeList([
    '0 1px 0 rgba(17, 42, 80, 0.08)',
    '0 12px 30px rgba(17, 42, 80, 0.10)',
  ]),
});
```

Create `src/design-showcase/showcase-state.js`:

```js
export function resolveAllowedValue(values, requested, fallback = values[0]) {
  return values.includes(requested) ? requested : fallback;
}

export function moveControlValue(values, current, key) {
  const index = Math.max(0, values.indexOf(current));
  if (key === 'Home') return values[0];
  if (key === 'End') return values.at(-1);
  if (key === 'ArrowRight' || key === 'ArrowDown') return values[(index + 1) % values.length];
  if (key === 'ArrowLeft' || key === 'ArrowUp') return values[(index - 1 + values.length) % values.length];
  return current;
}

export function filterReadmeCards(cards, category) {
  return category === 'all' ? [...cards] : cards.filter((card) => card.category === category);
}
```

- [ ] **Step 4: Implement the page validator and safe group navigation**

Create `src/design-showcase/showcase-page.js`:

```js
const MARKUP_PATTERN = /<\/?(?:script|style|iframe|object|embed|[a-z][^>]*)>/i;

function collectText(value, result = []) {
  if (typeof value === 'string') result.push(value);
  else if (Array.isArray(value)) value.forEach((entry) => collectText(entry, result));
  else if (value && typeof value === 'object') Object.values(value).forEach((entry) => collectText(entry, result));
  return result;
}

export function validateShowcasePage(page, route, routes) {
  const errors = [];
  if (!page || !route) return ['page and route are required'];
  if (route.pageType !== 'design-showcase') errors.push('route must be design-showcase');
  if (page.routeId !== route.id) errors.push('page routeId must match route id');
  if (!String(page.cover || '').startsWith('/assets/')) errors.push('page cover must use /assets/');
  if (!Array.isArray(page.groupNav) || page.groupNav.length !== 4) errors.push('groupNav must contain four routes');
  for (const item of page.groupNav || []) {
    const target = routes.find(({ id }) => id === item.routeId);
    if (!target || target.pageType !== 'design-showcase' || item.href !== target.localRoute) {
      errors.push('groupNav href must match its registered local route');
      break;
    }
  }
  if (collectText(page).some((text) => MARKUP_PATTERN.test(text))) errors.push('page text must not contain markup');
  return errors;
}
```

- [ ] **Step 5: Implement the four page data modules and reducers**

Use the same frozen group navigation in each module:

```js
export const GROUP_NAV = Object.freeze([
  Object.freeze({ routeId: 'learning-design-system', label: 'Overview', href: '/design-system/' }),
  Object.freeze({ routeId: 'components-preview', label: 'Components', href: '/design-system/components-preview.html' }),
  Object.freeze({ routeId: 'readme-cards', label: 'ReadMe Cards', href: '/design-system/readme-cards.html' }),
  Object.freeze({ routeId: 'design-skill-story', label: 'Design Story', href: '/design-system/design-skill-story.html' }),
]);
```

Create `src/design-showcase/pages/learning-design-system.js` with `initialState = Object.freeze({})`, a reducer returning the same state, the approved four principles, and page metadata using `/assets/learning-placeholders/design-system-map.svg`.

Create `src/design-showcase/pages/components-preview.js` with:

```js
import { COMPONENT_CATEGORIES, PREVIEW_SIZES, PREVIEW_THEMES } from '../design-tokens.js';
import { GROUP_NAV } from './learning-design-system.js';

export const initialState = Object.freeze({
  activeCategory: 'actions', activeTheme: 'paper', activeSize: 'comfortable',
});

export const page = Object.freeze({
  routeId: 'components-preview', eyebrow: 'DESIGN SYSTEM / COMPONENTS',
  title: 'Components Preview',
  summary: 'Compare useful interface patterns without turning the showcase into a component factory.',
  cover: '/assets/learning-placeholders/components-preview-board.svg',
  groupNav: GROUP_NAV, initialState,
});

export function reducer(state, action) {
  if (action.type === 'select-category' && COMPONENT_CATEGORIES.includes(action.value)) {
    return { ...state, activeCategory: action.value };
  }
  if (action.type === 'select-theme' && PREVIEW_THEMES.includes(action.value)) {
    return { ...state, activeTheme: action.value };
  }
  if (action.type === 'select-size' && PREVIEW_SIZES.includes(action.value)) {
    return { ...state, activeSize: action.value };
  }
  return state;
}
```

Create `src/design-showcase/pages/readme-cards.js` with exactly six frozen original cards. Preserve these IDs and categories for tests:

```js
export const cards = Object.freeze([
  Object.freeze({ id: 'quick-start', category: 'starter', eyebrow: 'START HERE', title: 'Quick Start', summary: 'Turn one learning question into a small testable practice.', meta: '5 min read', actionLabel: 'Open guide', accent: 'yellow' }),
  Object.freeze({ id: 'setup-notes', category: 'starter', eyebrow: 'SETUP', title: 'Workspace Notes', summary: 'A compact checklist for preparing a focused local workspace.', meta: 'Checklist', actionLabel: 'Review setup', accent: 'green' }),
  Object.freeze({ id: 'field-guide', category: 'guide', eyebrow: 'GUIDE', title: 'Field Guide', summary: 'Observe the interface, name the pattern, and record the evidence.', meta: '8 min read', actionLabel: 'Read field guide', accent: 'coral' }),
  Object.freeze({ id: 'review-loop', category: 'guide', eyebrow: 'PRACTICE', title: 'Review Loop', summary: 'A repeatable loop for checking behavior, layout, and accessibility.', meta: '4 steps', actionLabel: 'View loop', accent: 'yellow' }),
  Object.freeze({ id: 'token-reference', category: 'reference', eyebrow: 'REFERENCE', title: 'Token Reference', summary: 'Colors, type, spacing, radii, and states in one readable place.', meta: 'Reference', actionLabel: 'Browse tokens', accent: 'green' }),
  Object.freeze({ id: 'state-matrix', category: 'reference', eyebrow: 'REFERENCE', title: 'State Matrix', summary: 'Default, hover, focus, selected, disabled, and error expectations.', meta: '6 states', actionLabel: 'Open matrix', accent: 'coral' }),
]);
```

Use `initialState = { activeCategory: 'all', previewState: 'default' }`; accept only `README_CATEGORIES` and `README_STATES`; return the same state for invalid or unknown actions.

Create `src/design-showcase/pages/design-skill-story.js` with the four frozen stages `observe`, `name`, `compose`, and `verify`, static state, page metadata using `/assets/learning-placeholders/design-skill-story.svg`, and a reducer returning the same state.

Every page module must export a temporary `renderContent()` function returning `null`; later tasks replace only that route's temporary renderer.

- [ ] **Step 6: Implement the explicit page map**

Create `src/design-showcase/pages/index.js`:

```js
import * as learningDesignSystem from './learning-design-system.js';
import * as componentsPreview from './components-preview.js';
import * as readmeCards from './readme-cards.js';
import * as designSkillStory from './design-skill-story.js';

const PAGES = new Map([
  ['learning-design-system', learningDesignSystem],
  ['components-preview', componentsPreview],
  ['readme-cards', readmeCards],
  ['design-skill-story', designSkillStory],
]);

export function getShowcasePage(routeId) {
  return PAGES.get(routeId) ?? null;
}
```

- [ ] **Step 7: Run Unit tests, inspect scope, and commit**

```powershell
npx.cmd vitest run tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js
git diff --check
git diff -- src/design-showcase tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js
git add src/design-showcase/design-tokens.js src/design-showcase/showcase-page.js src/design-showcase/showcase-state.js src/design-showcase/pages tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js
git commit -m "feat: define design showcase contracts"
```

Expected: the three new Unit files pass; changed product files remain inside `src/design-showcase/**`.

---

### Task 3: Build the shared shell, controls, interactions, and error boundary

**Files:**

- Create: `src/design-showcase/showcase-shell.js`
- Create: `src/design-showcase/showcase-controls.js`
- Create: `src/design-showcase/showcase-interactions.js`
- Create: `src/design-showcase/design-showcase.css`
- Create: `src/design-showcase/main.js`
- Modify: `tests/e2e/design-showcase.spec.js`
- Create: `design-system/index.html`
- Create: `design-system/components-preview.html`
- Create: `design-system/readme-cards.html`
- Create: `design-system/design-skill-story.html`

**Interfaces:**

- Consumes `getShowcasePage`, `getPortfolioRoute`, `validateShowcasePage`, `moveControlValue`, and each page module's reducer/renderer.
- Produces `createShowcaseShell(root, options)` with `{ contentRoot, announce, setCurrentRoute, destroy }`.
- Produces `createSegmentedControl(documentRef, definition)` and stable `data-control-group` / `data-control-value` hooks.
- Produces `mountShowcasePage(root, options)` with `{ getSnapshot, dispatch, destroy }`.
- Exposes `window.__designShowcaseApp` only in DEV.

- [ ] **Step 1: Write failing shared-shell and error-path E2E tests**

Create `tests/e2e/design-showcase.spec.js` with the shared cases first:

```js
import { expect, test } from '@playwright/test';

const routes = [
  ['Learning Design System', '/design-system/', 'learning-design-system'],
  ['Components Preview', '/design-system/components-preview.html', 'components-preview'],
  ['ReadMe Cards', '/design-system/readme-cards.html', 'readme-cards'],
  ['Design Skill Story', '/design-system/design-skill-story.html', 'design-skill-story'],
];

for (const [title, path, routeId] of routes) {
  test(`opens ${title} with the shared Showcase shell`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByTestId('design-showcase-page')).toBeVisible();
    await expect(page.locator('body')).toHaveAttribute('data-route-id', routeId);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('[data-showcase-group-nav] a')).toHaveCount(4);
    await expect(page.locator(`[data-showcase-group-nav] a[href="${path}"]`))
      .toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  });
}

test('keeps child navigation and browser Back as real page navigation', async ({ page }) => {
  await page.goto('/design-system/');
  await page.getByRole('link', { name: 'Components' }).click();
  await expect(page).toHaveURL(/\/design-system\/components-preview\.html$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/design-system\/$/);
});

test('renders a local error shell without console errors for an invalid route id', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/design-system/', async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace('data-route-id="learning-design-system"', 'data-route-id="missing"');
    await route.fulfill({ response, body });
  });
  await page.goto('/design-system/');
  await expect(page.getByRole('heading', { name: 'Design showcase unavailable' })).toBeVisible();
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  expect(errors).toEqual([]);
});
```

- [ ] **Step 2: Create the four thin HTML entries**

Use this exact structure for each file, changing `title`, descriptions, OG fields, and `data-route-id`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Explore a warm, readable learning interface system." />
    <meta property="og:title" content="Learning Design System" />
    <meta property="og:description" content="Tokens, components, readable cards, and a verified design process." />
    <meta property="og:image" content="/assets/learning-placeholders/design-system-map.svg" />
    <link rel="icon" href="/vite.svg" />
    <title>Learning Design System</title>
  </head>
  <body data-route-id="learning-design-system">
    <div id="app"></div>
    <script type="module" src="/src/design-showcase/main.js"></script>
  </body>
</html>
```

Child titles are `Components Preview`, `ReadMe Cards`, and `Design Skill Story`; child OG images use their matching project SVG paths.

- [ ] **Step 3: Implement semantic node helpers and the shared shell**

Create `src/design-showcase/showcase-shell.js` using `documentRef.createElement`, `textContent`, and `setAttribute`; do not use page-data `innerHTML`.

Required DOM:

```text
main.design-showcase-page[data-testid="design-showcase-page"]
├─ a.showcase-skip[href="#showcase-main"]
├─ header.showcase-masthead
│  ├─ a[data-back-to-works][href="/#works"]
│  └─ a[href="/design-system/"]
├─ nav[data-showcase-group-nav][aria-label="Design System sections"]
│  └─ four anchors; current gets aria-current="page"
├─ header.showcase-hero
│  ├─ eyebrow
│  ├─ h1
│  ├─ summary
│  └─ cover image
├─ div#showcase-main[data-showcase-content]
└─ p.showcase-live[aria-live="polite"][aria-atomic="true"]
```

The exported shell object must implement:

```js
return {
  contentRoot,
  announce(message) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = message; }); },
  setCurrentRoute(routeId) {
    groupNav.querySelectorAll('a').forEach((link) => {
      if (link.dataset.routeId === routeId) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  },
  destroy() { root.replaceChildren(); documentRef.body.classList.remove('design-showcase-document'); },
};
```

For invalid pages, export `renderShowcaseError(root, { documentRef, message })`; it renders the same masthead, H1 `Design showcase unavailable`, a readable message, and Back to Works.

- [ ] **Step 4: Implement reusable segmented controls**

Create `src/design-showcase/showcase-controls.js`:

```js
export function createSegmentedControl(documentRef, {
  name, label, values, activeValue, formatLabel = (value) => value,
}) {
  const fieldset = documentRef.createElement('fieldset');
  fieldset.className = 'showcase-control';
  fieldset.dataset.controlGroup = name;
  const legend = documentRef.createElement('legend');
  legend.textContent = label;
  const buttons = documentRef.createElement('div');
  buttons.className = 'showcase-control__buttons';
  for (const value of values) {
    const button = documentRef.createElement('button');
    button.type = 'button';
    button.dataset.controlValue = value;
    button.setAttribute('aria-pressed', String(value === activeValue));
    button.tabIndex = value === activeValue ? 0 : -1;
    button.textContent = formatLabel(value);
    buttons.append(button);
  }
  fieldset.append(legend, buttons);
  return fieldset;
}

export function syncSegmentedControl(root, activeValue) {
  root.querySelectorAll('[data-control-value]').forEach((button) => {
    const active = button.dataset.controlValue === activeValue;
    button.setAttribute('aria-pressed', String(active));
    button.tabIndex = active ? 0 : -1;
  });
}
```

- [ ] **Step 5: Implement reducer mounting and delegated keyboard behavior**

Create `src/design-showcase/showcase-interactions.js`:

```js
import { moveControlValue } from './showcase-state.js';

const ACTION_BY_GROUP = Object.freeze({
  category: 'select-category', theme: 'select-theme', size: 'select-size', state: 'select-preview-state',
});

export function bindShowcaseInteractions(root, { dispatch }) {
  const click = (event) => {
    const button = event.target.closest('[data-control-group] [data-control-value]');
    if (!button || !root.contains(button)) return;
    const group = button.closest('[data-control-group]').dataset.controlGroup;
    dispatch({ type: ACTION_BY_GROUP[group], value: button.dataset.controlValue });
  };
  const keydown = (event) => {
    const button = event.target.closest('[data-control-value]');
    if (!button || !root.contains(button)) return;
    const group = button.closest('[data-control-group]');
    const values = [...group.querySelectorAll('[data-control-value]')].map((item) => item.dataset.controlValue);
    const next = moveControlValue(values, button.dataset.controlValue, event.key);
    if (next === button.dataset.controlValue) return;
    event.preventDefault();
    const nextButton = group.querySelector(`[data-control-value="${next}"]`);
    nextButton.focus();
    dispatch({ type: ACTION_BY_GROUP[group.dataset.controlGroup], value: next });
  };
  root.addEventListener('click', click);
  root.addEventListener('keydown', keydown);
  return () => { root.removeEventListener('click', click); root.removeEventListener('keydown', keydown); };
}
```

- [ ] **Step 6: Implement the shared mount controller**

Create `src/design-showcase/main.js` with these responsibilities:

```js
import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './design-showcase.css';
import { getPortfolioRoute, PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';
import { validateShowcasePage } from './showcase-page.js';
import { createShowcaseShell, renderShowcaseError } from './showcase-shell.js';
import { bindShowcaseInteractions } from './showcase-interactions.js';
import { getShowcasePage } from './pages/index.js';

export function mountShowcasePage(root, { routeId, documentRef = document } = {}) {
  const route = getPortfolioRoute(routeId);
  const module = getShowcasePage(routeId);
  if (!route || !module) return renderShowcaseError(root, { documentRef, message: 'The requested route is not registered.' });
  const errors = validateShowcasePage(module.page, route, PORTFOLIO_ROUTES);
  if (errors.length) return renderShowcaseError(root, { documentRef, message: errors[0] });
  const shell = createShowcaseShell(root, { documentRef, page: module.page, routeId });
  let state = { ...module.initialState };
  let cleanupRender = () => {};
  const render = () => {
    cleanupRender();
    shell.contentRoot.replaceChildren();
    cleanupRender = module.renderContent(shell.contentRoot, { documentRef, state, announce: shell.announce }) || (() => {});
  };
  const dispatch = (action) => {
    const next = module.reducer(state, action);
    if (next === state) return;
    state = next;
    render();
  };
  render();
  const unbind = bindShowcaseInteractions(root, { dispatch });
  return {
    dispatch,
    getSnapshot: () => ({ routeId, state: { ...state } }),
    destroy() { unbind(); cleanupRender(); shell.destroy(); },
  };
}

const root = document.querySelector('#app');
const app = mountShowcasePage(root, { routeId: document.body.dataset.routeId });
if (import.meta.env.DEV) window.__designShowcaseApp = app;
```

`renderShowcaseError` must return a controller with `getSnapshot()` and `destroy()` so the error path remains safe.

- [ ] **Step 7: Add the shared scoped CSS foundation**

Create `src/design-showcase/design-showcase.css` with only `.design-showcase-*`, `.showcase-*`, and `[data-showcase-*]` selectors. It must define the approved paper/surface/ink/cream/line/yellow/coral/green variables on `.design-showcase-document`, a maximum content width of `1180px`, visible skip/focus styles, wrapping group navigation, semantic hero grid, live-region visually-hidden rules, error layout, and these breakpoints:

```css
@media (max-width: 760px) {
  .showcase-masthead,
  .showcase-hero { grid-template-columns: 1fr; }
  .showcase-group-nav { overflow: visible; flex-wrap: wrap; }
  .showcase-control__buttons { display: grid; grid-template-columns: 1fr 1fr; }
  .showcase-control button { min-height: 44px; }
}

@media (prefers-reduced-motion: reduce) {
  .design-showcase-page *,
  .design-showcase-page *::before,
  .design-showcase-page *::after { scroll-behavior: auto !important; transition-duration: 0.01ms !important; }
}
```

- [ ] **Step 8: Run shell E2E, fix only shared-shell defects, and commit**

```powershell
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "shared Showcase shell|real page navigation|local error shell" --workers=1
git diff --check
git add design-system src/design-showcase/main.js src/design-showcase/showcase-shell.js src/design-showcase/showcase-controls.js src/design-showcase/showcase-interactions.js src/design-showcase/design-showcase.css tests/e2e/design-showcase.spec.js
git commit -m "feat: add design showcase shell"
```

Expected: shared shell, navigation, Back to Works, browser Back, and local error path pass for all four entries; page-specific content may still be empty.

---

### Task 4: Implement and visually approve the Learning Design System home

**Files:**

- Modify: `src/design-showcase/pages/learning-design-system.js`
- Modify: `src/design-showcase/main.js`
- Create: `src/design-showcase/learning-design-system.css`
- Create: `public/assets/learning-placeholders/design-system-map.svg`
- Modify: `src/portfolio/route-registry.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/e2e/design-showcase.spec.js`
- Create: `tests/visual/design-showcase.visual.spec.js`
- Create: `tests/visual/design-showcase.visual.spec.js-snapshots/`
- Modify generated: `docs/learning/internal-route-inventory.md`

**Interfaces:**

- Consumes the shared Showcase shell and the approved `DESIGN_TOKENS`.
- Produces a static home renderer with principles, Token specimens, component anatomy, three Demo links, and verification note.
- Promotes only `learning-design-system` to `implemented + matched` after E2E and four reviewed baselines.

- [ ] **Step 1: Write failing home structure and navigation E2E assertions**

Append to `tests/e2e/design-showcase.spec.js`:

```js
test('presents the Design System overview as a field guide', async ({ page }) => {
  await page.goto('/design-system/');
  await expect(page.locator('[data-design-principle]')).toHaveCount(4);
  await expect(page.locator('[data-token-swatch]')).toHaveCount(9);
  await expect(page.locator('[data-type-specimen]')).toHaveCount(4);
  await expect(page.locator('[data-demo-link]')).toHaveCount(3);
  await expect(page.locator('[data-demo-link="components-preview"]'))
    .toHaveAttribute('href', '/design-system/components-preview.html');
  await expect(page.locator('[data-demo-link="readme-cards"]'))
    .toHaveAttribute('href', '/design-system/readme-cards.html');
  await expect(page.locator('[data-demo-link="design-skill-story"]'))
    .toHaveAttribute('href', '/design-system/design-skill-story.html');
  await expect(page.getByText('Verified in behavior, layout, and focus states.')).toBeVisible();
});
```

- [ ] **Step 2: Run the focused E2E and verify the empty-content failure**

```powershell
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "field guide" --workers=1
```

Expected: FAIL because the temporary home renderer returns `null` and no overview content exists.

- [ ] **Step 3: Implement the original system map SVG**

Create `public/assets/learning-placeholders/design-system-map.svg` as an original accessible SVG with `viewBox="0 0 960 600"`, a paper background, four connected labeled regions `TOKEN`, `COMPONENT`, `PAGE`, `VERIFY`, deep-blue strokes, yellow/coral/green accents, `<title>Learning design system map</title>`, and no external images, scripts, filters, or copied paths.

- [ ] **Step 4: Replace the temporary home renderer**

In `src/design-showcase/pages/learning-design-system.js`, export frozen `principles` and implement `renderContent(root, { documentRef })` using DOM methods. Required hooks and exact content labels:

```text
section.home-principles
  article[data-design-principle] × 4
  Readable first
  Warm, not noisy
  State is visible
  Responsive by composition

section.home-tokens
  [data-token-swatch] × 9 using DESIGN_TOKENS.colors
  [data-type-specimen] × 4 using DESIGN_TOKENS.type
  spacing strip: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64
  radius strip: 6 / 12 / 18

section.home-anatomy
  eyebrow / title / summary / state / action labels

section.home-demos
  a[data-demo-link="components-preview"]
  a[data-demo-link="readme-cards"]
  a[data-demo-link="design-skill-story"]

section.home-verification
  Verified in behavior, layout, and focus states.
```

The three Demo links use normal anchors and contain a short purpose plus action label; do not make the entire section a JS click handler.

- [ ] **Step 5: Add the home-specific responsive composition**

Create `src/design-showcase/learning-design-system.css` with:

- a four-column principles row at wide desktop, two columns below 1000px, one column below 620px;
- Token specimens that use CSS grid `repeat(auto-fit, minmax(150px, 1fr))` and never horizontal-scroll;
- a two-column component anatomy section that becomes one column below 760px;
- three Demo links with distinct composition, no nested-card panels, a visible arrow action, and `min-height: 44px` focus target;
- no selectors outside `.design-system-home` and its descendants.

Add exactly this import after the shared CSS import in `src/design-showcase/main.js`:

```js
import './learning-design-system.css';
```

- [ ] **Step 6: Mark the home route in progress and test the registry contract**

Change only the `learning-design-system` route in `src/portfolio/route-registry.js`:

```js
freezeRoute({
  id: 'learning-design-system',
  sourceRoute: '/tutorials/esther-design-system/',
  sourceEntry: 'Home Design Skill folder / Works',
  localRoute: '/design-system/',
  pageType: 'design-showcase',
  title: 'Learning Design System',
  summary: 'Tokens and components for learning interfaces.',
  dataModule: 'learning-design-system',
  implementationStatus: 'in-progress',
  visualStatus: 'no-baseline',
}),
```

Extend `tests/unit/portfolio-registry.test.js` to assert that every started `design-showcase` route has `dataModule === id` and that the home route remains `in-progress / no-baseline` until visual approval.

- [ ] **Step 7: Add the first four visual cases**

Create `tests/visual/design-showcase.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

async function openShowcase(page, path, viewport) {
  await page.setViewportSize(viewport);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  await expect(page.getByTestId('design-showcase-page')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

test('Learning Design System default at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('learning-design-system-default-1440x900.png', { fullPage: true });
});

test('Learning Design System tokens at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/', { width: 1440, height: 900 });
  await page.locator('.home-tokens').scrollIntoViewIfNeeded();
  await expect(page.locator('.home-tokens')).toHaveScreenshot('learning-design-system-tokens-1440x900.png');
});

test('Learning Design System default at 1280x720', async ({ page }) => {
  await openShowcase(page, '/design-system/', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('learning-design-system-default-1280x720.png', { fullPage: true });
});

test('Learning Design System default at 390x844', async ({ page }) => {
  await openShowcase(page, '/design-system/', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('learning-design-system-default-390x844.png', { fullPage: true });
});
```

- [ ] **Step 8: Run behavior and capture baselines**

```powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/design-showcase-page.test.js tests/unit/design-showcase-pages.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "field guide|Learning Design System with the shared" --workers=1
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js --grep "Learning Design System" --update-snapshots --workers=1
```

Expected: behavior passes and four PNGs are created. Inspect each PNG at full size. Confirm the page reads as a field guide, Token values are legible, no nested-card grid appears, 1280×720 retains the system promise, and 390×844 has no clipped nav or specimens.

- [ ] **Step 9: Promote the home route, regenerate inventory, rerun visual tests, and commit**

Change the home route to:

```js
implementationStatus: 'implemented',
visualStatus: 'matched',
```

Then run:

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/design-showcase-page.test.js tests/unit/design-showcase-pages.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "field guide|Learning Design System with the shared" --workers=1
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js --grep "Learning Design System" --workers=1
git diff --check
git add src/design-showcase/main.js src/design-showcase/pages/learning-design-system.js src/design-showcase/learning-design-system.css public/assets/learning-placeholders/design-system-map.svg src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/e2e/design-showcase.spec.js tests/visual/design-showcase.visual.spec.js tests/visual/design-showcase.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "feat: add learning design system overview"
```

Expected: the home route is `implemented + matched`, its four visuals pass, and no other Showcase route status changes.

---

### Task 5: Implement and visually approve Components Preview

**Files:**

- Modify: `src/design-showcase/pages/components-preview.js`
- Modify: `src/design-showcase/main.js`
- Create: `src/design-showcase/components-preview.css`
- Create: `public/assets/learning-placeholders/components-preview-board.svg`
- Modify: `src/portfolio/route-registry.js`
- Modify: `tests/unit/design-showcase-state.test.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/e2e/design-showcase.spec.js`
- Modify: `tests/visual/design-showcase.visual.spec.js`
- Add: five Components Preview PNGs
- Modify generated: `docs/learning/internal-route-inventory.md`

**Interfaces:**

- Consumes shared segmented controls and the existing Components reducer.
- Produces a deterministic preview stage with `data-preview-category`, `data-preview-theme`, and `data-preview-size`.
- Promotes only `components-preview` after category/theme/size E2E and five reviewed baselines.

- [ ] **Step 1: Extend failing Unit and E2E behavior tests**

Append Unit assertions that every category has a non-empty frozen component list and that the reducer never mutates `initialState`.

Append to `tests/e2e/design-showcase.spec.js`:

```js
test('switches component category, theme, and size independently', async ({ page }) => {
  await page.goto('/design-system/components-preview.html');
  const stage = page.locator('[data-component-stage]');
  await expect(stage).toHaveAttribute('data-preview-category', 'actions');
  await expect(stage).toHaveAttribute('data-preview-theme', 'paper');
  await expect(stage).toHaveAttribute('data-preview-size', 'comfortable');

  await page.locator('[data-control-group="category"] [data-control-value="feedback"]').click();
  await page.locator('[data-control-group="theme"] [data-control-value="ink"]').click();
  await page.locator('[data-control-group="size"] [data-control-value="compact"]').click();

  await expect(stage).toHaveAttribute('data-preview-category', 'feedback');
  await expect(stage).toHaveAttribute('data-preview-theme', 'ink');
  await expect(stage).toHaveAttribute('data-preview-size', 'compact');
  await expect(page.locator('[data-preview-component]')).toHaveCount(4);
  await expect(page.locator('[aria-live="polite"]')).toContainText('Feedback, ink theme, compact size');
});

test('uses Arrow, Home, and End for component controls', async ({ page }) => {
  await page.goto('/design-system/components-preview.html');
  const actions = page.locator('[data-control-group="category"] [data-control-value="actions"]');
  await actions.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'navigation');
  await page.keyboard.press('Home');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'actions');
  await page.keyboard.press('End');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'navigation');
});

test('does not reset component settings on category changes or refresh persistence', async ({ page }) => {
  await page.goto('/design-system/components-preview.html');
  await page.locator('[data-control-group="theme"] [data-control-value="ink"]').click();
  await page.locator('[data-control-group="size"] [data-control-value="compact"]').click();
  await page.locator('[data-control-group="category"] [data-control-value="inputs"]').click();
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-theme', 'ink');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-size', 'compact');
  await page.reload();
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-category', 'actions');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-theme', 'paper');
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-size', 'comfortable');
});
```

- [ ] **Step 2: Run focused tests and verify the temporary-renderer failure**

```powershell
npx.cmd vitest run tests/unit/design-showcase-state.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "component category|Arrow, Home|reset component" --workers=1
```

Expected: Unit additions fail until component data is exported; E2E fails because controls and stage do not exist.

- [ ] **Step 3: Implement original component data and stage renderer**

In `components-preview.js`, export a frozen `componentsByCategory` object with exactly four samples per category:

```text
actions: Primary action, Secondary action, Quiet action, Icon + label
inputs: Text field, Select field, Search field, Checkbox
feedback: Notice, Status tag, Progress, Empty hint
navigation: Breadcrumb, Pagination, Section switcher, Back link
```

Replace `renderContent` so it:

- creates three segmented controls named `category`, `theme`, and `size`;
- creates `section[data-component-stage]` with the three state data attributes;
- renders exactly four `[data-preview-component]` samples for the active category;
- gives input samples real labels and prevents form submission;
- uses plain anchor/button/input semantics without JS behavior unrelated to preview;
- calls `announce()` with `"<Category>, <theme> theme, <size> size"` after rendering;
- returns a cleanup function that performs no global mutation.

Because the shared controller rerenders the page on every state change, controls must read `state` and preserve the current pressed/tabindex values.

- [ ] **Step 4: Add the Components Preview SVG and scoped CSS**

Create `components-preview-board.svg` with four labeled abstract component groups and paper/ink halves.

Create `components-preview.css` with:

- `.components-preview__controls` as three aligned control groups on desktop and one-column groups on mobile;
- `.component-stage[data-preview-theme="paper"]` and `ink` theme variables scoped to the stage;
- `.component-stage[data-preview-size="compact"]` sample controls at 36px visual height and comfortable at 44px;
- actual page control buttons always at least 44px;
- category-specific sample composition, not four identical cards;
- focus-visible rings using yellow plus ink outline for both themes;
- no selectors outside `.components-preview`.

Add exactly this import after the home CSS import in `src/design-showcase/main.js`:

```js
import './components-preview.css';
```

- [ ] **Step 5: Mark Components in progress and run behavior tests**

Set its registry route to `dataModule: 'components-preview'`, `implementationStatus: 'in-progress'`, `visualStatus: 'no-baseline'`; update registry tests accordingly.

Run:

```powershell
npx.cmd vitest run tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "component category|Arrow, Home|reset component|Components Preview with the shared" --workers=1
```

Expected: all component state and browser behavior passes.

- [ ] **Step 6: Add and capture the five Components visual cases**

Append exact cases:

```js
test('Components Preview default at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/components-preview.html', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('components-preview-default-1440x900.png', { fullPage: true });
});

test('Components Preview ink compact at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/components-preview.html', { width: 1440, height: 900 });
  await page.locator('[data-control-group="theme"] [data-control-value="ink"]').click();
  await page.locator('[data-control-group="size"] [data-control-value="compact"]').click();
  await expect(page).toHaveScreenshot('components-preview-ink-compact-1440x900.png', { fullPage: true });
});

test('Components Preview default at 1280x720', async ({ page }) => {
  await openShowcase(page, '/design-system/components-preview.html', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('components-preview-default-1280x720.png', { fullPage: true });
});

test('Components Preview default at 390x844', async ({ page }) => {
  await openShowcase(page, '/design-system/components-preview.html', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('components-preview-default-390x844.png', { fullPage: true });
});

test('Components Preview controls at 390x844', async ({ page }) => {
  await openShowcase(page, '/design-system/components-preview.html', { width: 390, height: 844 });
  await page.locator('[data-control-group="category"] [data-control-value="feedback"]').click();
  await page.locator('[data-control-group="theme"] [data-control-value="ink"]').click();
  await expect(page.locator('.components-preview__workspace'))
    .toHaveScreenshot('components-preview-controls-390x844.png');
});
```

Use the Spec filenames exactly. Run with `--update-snapshots`, inspect all five full-size PNGs, and confirm theme contrast, category difference, compact/comfortable difference, wrapped controls, no horizontal overflow, and at least 44px real controls.

- [ ] **Step 7: Promote Components, regenerate inventory, verify, and commit**

Set `components-preview` to `implemented + matched`, then run:

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "component|Components Preview" --workers=1
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js --grep "Components Preview" --workers=1
git diff --check
git add src/design-showcase/main.js src/design-showcase/pages/components-preview.js src/design-showcase/components-preview.css public/assets/learning-placeholders/components-preview-board.svg src/portfolio/route-registry.js tests/unit/design-showcase-state.test.js tests/unit/portfolio-registry.test.js tests/e2e/design-showcase.spec.js tests/visual/design-showcase.visual.spec.js tests/visual/design-showcase.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "feat: add components preview showcase"
```

Expected: Components Preview is `implemented + matched`; the two later Showcase routes remain untouched.

---

### Task 6: Implement and visually approve ReadMe Cards

**Files:**

- Modify: `src/design-showcase/pages/readme-cards.js`
- Modify: `src/design-showcase/main.js`
- Create: `src/design-showcase/readme-cards.css`
- Create: `public/assets/learning-placeholders/readme-card-anatomy.svg`
- Modify: `src/portfolio/route-registry.js`
- Modify: `tests/unit/design-showcase-state.test.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/e2e/design-showcase.spec.js`
- Modify: `tests/visual/design-showcase.visual.spec.js`
- Add: five ReadMe Cards PNGs
- Modify generated: `docs/learning/internal-route-inventory.md`

**Interfaces:**

- Consumes `cards`, `filterReadmeCards`, shared controls, and the ReadMe reducer.
- Produces stable `[data-readme-card]`, `[data-card-category]`, and `[data-preview-state]` hooks.
- Promotes only `readme-cards` after category/state E2E and five reviewed baselines.

- [ ] **Step 1: Write failing ReadMe interaction E2E tests**

Append:

```js
test('filters ReadMe cards and previews default, hover, and focus states', async ({ page }) => {
  await page.goto('/design-system/readme-cards.html');
  await expect(page.locator('[data-readme-card]')).toHaveCount(6);
  await page.locator('[data-control-group="category"] [data-control-value="guide"]').click();
  await expect(page.locator('[data-readme-card]')).toHaveCount(2);
  await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-card-id', 'field-guide');
  await page.locator('[data-control-group="state"] [data-control-value="focus"]').click();
  await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-preview-state', 'focus');
  await expect(page.locator('[data-readme-card]').nth(1)).toHaveAttribute('data-preview-state', 'default');
  await expect(page.locator('[aria-live="polite"]')).toContainText('2 cards, focus preview');
  await page.locator('[data-control-group="category"] [data-control-value="all"]').click();
  await expect(page.locator('[data-readme-card]')).toHaveCount(6);
  await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-preview-state', 'focus');
});

test('keeps real keyboard focus visible above simulated card state', async ({ page }) => {
  await page.goto('/design-system/readme-cards.html');
  await page.locator('[data-control-group="state"] [data-control-value="hover"]').click();
  const action = page.locator('[data-readme-card]').nth(1).getByRole('link');
  await action.focus();
  await expect(action).toBeFocused();
  const outlineStyle = await action.evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(outlineStyle).not.toBe('none');
});
```

- [ ] **Step 2: Run focused E2E and verify the missing-renderer failure**

```powershell
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "filters ReadMe|real keyboard focus" --workers=1
```

Expected: FAIL because card controls and card DOM do not exist.

- [ ] **Step 3: Implement the ReadMe renderer**

Replace `renderContent` in `readme-cards.js` so it:

- creates segmented controls `category` and `state`;
- filters through `filterReadmeCards(cards, state.activeCategory)`;
- renders the approved six cards in source order;
- gives each card `data-readme-card`, `data-card-id`, and `data-card-category`;
- applies `data-preview-state=state.previewState` only to the first visible card and `default` to all others;
- uses a real anchor with `href="/design-system/"` for each Mock action so no dead interactive element exists;
- calls `announce()` with `"<count> cards, <state> preview"`;
- never mutates `cards` or stores selected card state.

- [ ] **Step 4: Add card anatomy SVG and scoped state CSS**

Create `readme-card-anatomy.svg` with five labeled anatomy regions: eyebrow, title, summary, meta, action.

Create `readme-cards.css` with:

- a readable asymmetric grid at 1440px, two columns at 1280px, and one column below 700px;
- card accents driven only by approved `yellow`, `green`, and `coral` values;
- explicit `[data-preview-state="hover"]` lift/background and `[data-preview-state="focus"]` double-ring styles;
- real `:focus-visible` on card action with higher specificity than simulated states;
- no nested inner card containers and no selectors outside `.readme-cards-page`.

Add exactly this import after the Components CSS import in `src/design-showcase/main.js`:

```js
import './readme-cards.css';
```

- [ ] **Step 5: Mark ReadMe in progress and run behavior tests**

Set `dataModule: 'readme-cards'`, `implementationStatus: 'in-progress'`, `visualStatus: 'no-baseline'` and extend registry tests.

```powershell
npx.cmd vitest run tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "ReadMe|card" --workers=1
```

Expected: filtering, stable order, state preview, live announcement, and true keyboard focus pass.

- [ ] **Step 6: Add and capture the five ReadMe visual cases**

Add cases using the exact filenames:

```js
test('ReadMe Cards default at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/readme-cards.html', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('readme-cards-default-1440x900.png', { fullPage: true });
});

test('ReadMe Cards guide focus at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/readme-cards.html', { width: 1440, height: 900 });
  await page.locator('[data-control-group="category"] [data-control-value="guide"]').click();
  await page.locator('[data-control-group="state"] [data-control-value="focus"]').click();
  await expect(page).toHaveScreenshot('readme-cards-guide-focus-1440x900.png', { fullPage: true });
});

test('ReadMe Cards default at 1280x720', async ({ page }) => {
  await openShowcase(page, '/design-system/readme-cards.html', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('readme-cards-default-1280x720.png', { fullPage: true });
});

test('ReadMe Cards default at 390x844', async ({ page }) => {
  await openShowcase(page, '/design-system/readme-cards.html', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('readme-cards-default-390x844.png', { fullPage: true });
});

test('ReadMe Cards guide focus at 390x844', async ({ page }) => {
  await openShowcase(page, '/design-system/readme-cards.html', { width: 390, height: 844 });
  await page.locator('[data-control-group="category"] [data-control-value="guide"]').click();
  await page.locator('[data-control-group="state"] [data-control-value="focus"]').click();
  await expect(page).toHaveScreenshot('readme-cards-guide-focus-390x844.png', { fullPage: true });
});
```

For guide-focus cases, click `guide`, then `focus`, then screenshot. Inspect all five PNGs and confirm the first filtered card alone shows the preview state, actual hierarchy is readable, actions remain distinct, and mobile cards do not become nested panels.

- [ ] **Step 7: Promote ReadMe, regenerate inventory, verify, and commit**

Set `readme-cards` to `implemented + matched`, then run:

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "ReadMe|card" --workers=1
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js --grep "ReadMe" --workers=1
git diff --check
git add src/design-showcase/main.js src/design-showcase/pages/readme-cards.js src/design-showcase/readme-cards.css public/assets/learning-placeholders/readme-card-anatomy.svg src/portfolio/route-registry.js tests/unit/design-showcase-state.test.js tests/unit/portfolio-registry.test.js tests/e2e/design-showcase.spec.js tests/visual/design-showcase.visual.spec.js tests/visual/design-showcase.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "feat: add readme card showcase"
```

Expected: ReadMe Cards is `implemented + matched`; Design Skill Story remains unstarted.

---

### Task 7: Implement and visually approve Design Skill Story

**Files:**

- Modify: `src/design-showcase/pages/design-skill-story.js`
- Modify: `src/design-showcase/main.js`
- Create: `src/design-showcase/design-skill-story.css`
- Create: `public/assets/learning-placeholders/design-skill-story.svg`
- Modify: `src/portfolio/route-registry.js`
- Modify: `tests/unit/design-showcase-pages.test.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/e2e/design-showcase.spec.js`
- Modify: `tests/visual/design-showcase.visual.spec.js`
- Add: four Design Skill Story PNGs
- Modify generated: `docs/learning/internal-route-inventory.md`

**Interfaces:**

- Consumes the static four-stage page data and shared shell.
- Produces ordered `[data-story-stage]` sections, one static anatomy, one boundary section, and two next-step links.
- Promotes the final route after narrative E2E and four reviewed baselines.

- [ ] **Step 1: Write failing story structure E2E and Unit assertions**

Append:

```js
test('tells the Design Skill Story in the approved four-stage order', async ({ page }) => {
  await page.goto('/design-system/design-skill-story.html');
  await expect(page.locator('[data-story-stage]')).toHaveCount(4);
  await expect(page.locator('[data-story-stage]').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-story-stage'))))
    .resolves.toEqual(['observe', 'name', 'compose', 'verify']);
  await expect(page.locator('[data-story-anatomy]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'What stays local' })).toBeVisible();
  await expect(page.locator('[data-story-next="components-preview"]'))
    .toHaveAttribute('href', '/design-system/components-preview.html');
  await expect(page.locator('[data-story-next="readme-cards"]'))
    .toHaveAttribute('href', '/design-system/readme-cards.html');
});
```

Extend Unit tests to assert the four exported stage IDs and that the reducer returns the identical initial state.

- [ ] **Step 2: Run focused tests and verify the temporary-renderer failure**

```powershell
npx.cmd vitest run tests/unit/design-showcase-pages.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "approved four-stage order" --workers=1
```

Expected: E2E FAIL because story DOM does not exist.

- [ ] **Step 3: Implement the static story renderer and original SVG**

Replace `renderContent` so it renders:

```text
intro with “Small decisions become a system when they can be named and verified.”
ol.design-story__rail
  li[data-story-stage="observe"]
  li[data-story-stage="name"]
  li[data-story-stage="compose"]
  li[data-story-stage="verify"]
section[data-story-anatomy]
  Raw note → named token → composed pattern → verified state
section
  h2 What stays local
  paragraph explaining page-specific composition remains local
nav
  two real next-step links
```

Create `design-skill-story.svg` showing the same four-step flow with original simple geometry and accessible title.

- [ ] **Step 4: Implement narrative CSS without card-grid regression**

Create `design-skill-story.css` with:

- an alternating desktop rail using CSS grid and a central rule;
- numbered stage markers and unequal text/image rhythm;
- a static anatomy band that is visually different from cards;
- a single-column mobile rail with the connector on the left and reading order unchanged;
- no scroll-driven animation, sticky story step, parallax, or selector outside `.design-skill-story`.

Add exactly this import after the ReadMe CSS import in `src/design-showcase/main.js`:

```js
import './design-skill-story.css';
```

- [ ] **Step 5: Mark Story in progress and verify behavior**

Set its route to `dataModule: 'design-skill-story'`, `implementationStatus: 'in-progress'`, `visualStatus: 'no-baseline'`.

```powershell
npx.cmd vitest run tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --grep "Design Skill Story|four-stage" --workers=1
```

Expected: story order, boundaries, links, shared shell, and static reducer pass.

- [ ] **Step 6: Add and capture the four Story visual cases**

Add exact filenames:

```js
test('Design Skill Story default at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/design-skill-story.html', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('design-skill-story-default-1440x900.png', { fullPage: true });
});

test('Design Skill Story process at 1440x900', async ({ page }) => {
  await openShowcase(page, '/design-system/design-skill-story.html', { width: 1440, height: 900 });
  await expect(page.locator('.design-story__rail')).toHaveScreenshot('design-skill-story-process-1440x900.png');
});

test('Design Skill Story default at 1280x720', async ({ page }) => {
  await openShowcase(page, '/design-system/design-skill-story.html', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('design-skill-story-default-1280x720.png', { fullPage: true });
});

test('Design Skill Story default at 390x844', async ({ page }) => {
  await openShowcase(page, '/design-system/design-skill-story.html', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('design-skill-story-default-390x844.png', { fullPage: true });
});
```

The process case screenshots `.design-story__rail`. Inspect full-size PNGs and confirm clear narrative rhythm, intact connector, no overlapping labels, one-column mobile reading order, and no repeated equal card grid.

- [ ] **Step 7: Promote Story, regenerate inventory, verify all eighteen Showcase visuals, and commit**

Set `design-skill-story` to `implemented + matched`, then run:

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js --workers=1
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js --workers=1
git diff --check
git add src/design-showcase/main.js src/design-showcase/pages/design-skill-story.js src/design-showcase/design-skill-story.css public/assets/learning-placeholders/design-skill-story.svg src/portfolio/route-registry.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js tests/e2e/design-showcase.spec.js tests/visual/design-showcase.visual.spec.js tests/visual/design-showcase.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "feat: add design skill story"
```

Expected: all four Showcase routes are now `implemented + matched` and all eighteen Showcase visual tests pass.

---

### Task 8: Correct the Works entry, register build inputs, and complete cross-page E2E

**Files:**

- Modify: `src/works/works-data.js`
- Modify: `vite.config.js`
- Modify: `tests/unit/works-data.test.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/e2e/entries.spec.js`
- Modify: `tests/e2e/works.spec.js`
- Modify: `tests/e2e/design-showcase.spec.js`
- Modify: `tests/visual/home.visual.spec.js`
- Replace: four Works PNGs under `tests/visual/home.visual.spec.js-snapshots/`
- Modify generated: `docs/learning/internal-route-inventory.md`

**Interfaces:**

- Consumes four implemented/matched Showcase routes.
- Produces the corrected Works item `design-system → learning-design-system`, four Vite inputs, direct-entry coverage, responsive/accessibility/error coverage, and reapproved Works visuals.
- Does not add OS icons, folders, window resources, or routing abstractions.

- [ ] **Step 1: Write failing final Works and build-entry assertions**

In `tests/unit/works-data.test.js`, replace any assertion for the old `components` Works item with:

```js
const visualExperiments = WORKS_DIMENSIONS.find(({ id }) => id === 'visual-experiments');
const designSystem = visualExperiments.items.find(({ id }) => id === 'design-system');
expect(designSystem).toEqual({
  id: 'design-system',
  icon: 'DS',
  title: 'Learning Design System',
  kind: 'internal',
  routeId: 'learning-design-system',
});
expect(resolveWorksItem(designSystem, PORTFOLIO_ROUTES)).toMatchObject({
  href: '/design-system/', interactive: true,
});
expect(visualExperiments.items.some(({ id }) => id === 'components')).toBe(false);
```

Append to `tests/e2e/works.spec.js`:

```js
test('opens the Learning Design System from Works', async ({ page }) => {
  await page.goto('/works.html');
  const item = page.locator('[data-work-item="design-system"]');
  await expect(item).toContainText('Learning Design System');
  await expect(item).toHaveAttribute('href', '/design-system/');
  await expect(page.locator('[data-work-item="components"]')).toHaveCount(0);
  await item.click();
  await expect(page).toHaveURL(/\/design-system\/$/);
  await expect(page.getByTestId('design-showcase-page')).toBeVisible();
});
```

Append to `tests/e2e/entries.spec.js`:

```js
for (const [title, path] of [
  ['Learning Design System', '/design-system/'],
  ['Components Preview', '/design-system/components-preview.html'],
  ['ReadMe Cards', '/design-system/readme-cards.html'],
  ['Design Skill Story', '/design-system/design-skill-story.html'],
]) {
  test(`keeps ${title} available at its standalone entry`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.getByTestId('design-showcase-page')).toBeVisible();
  });
}
```

- [ ] **Step 2: Run focused tests and verify the old Works item / missing build-input failure**

```powershell
npx.cmd vitest run tests/unit/works-data.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/works.spec.js tests/e2e/entries.spec.js --grep "Design System|Components Preview|ReadMe Cards|Design Skill Story" --workers=1
```

Expected: FAIL until the Works data is corrected; entry tests may pass in dev but production input coverage is still absent.

- [ ] **Step 3: Correct the Works data surgically**

In `src/works/works-data.js`, replace only this item:

```js
{ id: 'components', icon: 'CP', title: 'Components Preview', kind: 'internal', routeId: 'components-preview' },
```

with:

```js
{ id: 'design-system', icon: 'DS', title: 'Learning Design System', kind: 'internal', routeId: 'learning-design-system' },
```

Do not change the four dimensions, item counts, ordering, other titles, or Works renderer logic.

- [ ] **Step 4: Register the four Vite build inputs**

Add to `vite.config.js` under the existing `rollupOptions.input` object:

```js
learningDesignSystem: fileURLToPath(new URL('./design-system/index.html', import.meta.url)),
componentsPreview: fileURLToPath(new URL('./design-system/components-preview.html', import.meta.url)),
readmeCards: fileURLToPath(new URL('./design-system/readme-cards.html', import.meta.url)),
designSkillStory: fileURLToPath(new URL('./design-system/design-skill-story.html', import.meta.url)),
```

Preserve all integrated Article, Dashboard, Knowledge Network, Home, Works, and Canvas inputs.

- [ ] **Step 5: Add responsive, keyboard, reduced-motion, and error-free matrix tests**

Append to `tests/e2e/design-showcase.spec.js`:

```js
for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  for (const [, path] of routes) {
    test(`keeps ${path} usable at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const targetHeights = await page.locator('[data-back-to-works]:visible, [data-demo-link]:visible, [data-story-next]:visible, [data-showcase-group-nav] a:visible, button:visible').evaluateAll((nodes) =>
        nodes.map((node) => node.getBoundingClientRect().height));
      expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(40);
    });
  }
}

test('keeps core interactions usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/design-system/components-preview.html');
  await page.locator('[data-control-value="ink"]').click();
  await expect(page.locator('[data-component-stage]')).toHaveAttribute('data-preview-theme', 'ink');
  await page.goto('/design-system/readme-cards.html');
  await page.locator('[data-control-value="focus"]').click();
  await expect(page.locator('[data-readme-card]').first()).toHaveAttribute('data-preview-state', 'focus');
});

test('reports zero page and console errors across Showcase routes', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  for (const [, path] of routes) await page.goto(path);
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
```

Use `40` as the automated geometry floor because inline text links may be visually smaller; manually verify all primary segmented controls and major actions meet approximately 44px as required by the Spec.

- [ ] **Step 6: Run all Showcase and Works behavior tests**

```powershell
npx.cmd vitest run tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js tests/e2e/entries.spec.js tests/e2e/works.spec.js --workers=1
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
```

Expected: all four routes resolve as implemented/matched, Works uses the corrected home entry, all viewport/error cases pass, and inventory has no drift.

- [ ] **Step 7: Build and assert the final sixteen-entry output**

```powershell
npm.cmd run build
$expected = @(
  'dist/index.html',
  'dist/works.html',
  'dist/infinite-canvas.html',
  'dist/design-system/index.html',
  'dist/design-system/components-preview.html',
  'dist/design-system/readme-cards.html',
  'dist/design-system/design-skill-story.html'
)
foreach ($path in $expected) { if (-not (Test-Path $path)) { throw "Missing build entry: $path" } }
$htmlCount = (Get-ChildItem dist -Recurse -Filter *.html).Count
if ($htmlCount -ne 16) { throw "Expected 16 HTML entries, found $htmlCount" }
```

Expected: build succeeds and all sixteen integrated entries exist. If the approved freshness refresh changed the baseline count, replace `16` in this Plan and obtain approval before execution rather than silently accepting a different result.

- [ ] **Step 8: Update and inspect the four affected Works baselines**

The existing `tests/visual/home.visual.spec.js` Works cases already own these filenames:

```text
works-1440x900.png
works-1280x720.png
works-390x844.png
works-item-focus-1440x900.png
```

Run:

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --update-snapshots --workers=1
```

Inspect all four replaced PNGs. Confirm `Learning Design System` fits without clipping at all viewports, the DS icon remains legible, the link/focus state is obvious, and no unrelated Works content shifts unexpectedly.

- [ ] **Step 9: Verify all affected visuals and commit integration-facing changes**

```powershell
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js tests/visual/home.visual.spec.js --grep "Learning Design System|Components Preview|ReadMe|Design Skill Story|Works" --workers=1
git diff --check
git add src/works/works-data.js vite.config.js tests/unit/works-data.test.js tests/unit/portfolio-registry.test.js tests/e2e/entries.spec.js tests/e2e/works.spec.js tests/e2e/design-showcase.spec.js tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "feat: connect design system showcase routes"
```

Expected: four Showcase entries build, Works points to the group home, and all twenty-two affected visual cases pass.

---

### Task 9: Run the full Stage 4 gate, synchronize rules, and write Verification

**Files:**

- Modify: `CLAUDE.md`
- Generate: `AGENTS.md` through `scripts/sync-agent-rules.ps1`
- Create: `docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md`
- Read/verify: all files changed since the Monitor launch commit

**Interfaces:**

- Consumes a fully implemented, visually approved, clean S4-B5B child branch.
- Produces exact full-gate evidence, synchronized rules, a committed Verification, and a clean worktree ready for Monitor registration.

- [ ] **Step 1: Run focused Showcase verification once more**

```powershell
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/design-showcase-page.test.js tests/unit/design-showcase-state.test.js tests/unit/design-showcase-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/design-showcase.spec.js tests/e2e/entries.spec.js tests/e2e/works.spec.js --workers=1
npx.cmd playwright test tests/visual/design-showcase.visual.spec.js --workers=1
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --workers=1
npm.cmd run build
```

Expected: focused Unit, E2E, eighteen Showcase visuals, four Works visuals, inventory, and the sixteen-entry build all pass.

- [ ] **Step 2: Run the complete integrated regression gate**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
```

Expected: every Unit, non-performance E2E, Canvas performance, and visual test passes. Record literal counts from command output; do not use predicted totals in Verification.

- [ ] **Step 3: Run explicit HTML, error, overflow, accessibility, and scope checks**

```powershell
$htmlCount = (Get-ChildItem dist -Recurse -Filter *.html).Count
if ($htmlCount -ne 16) { throw "Expected 16 HTML entries, found $htmlCount" }

$base = git merge-base HEAD feature/works-portfolio
git diff --name-only $base..HEAD
git diff --check $base..HEAD

$forbidden = git diff --name-only $base..HEAD | Select-String -Pattern '^(src/home/|src/canvas/|src/content/|src/dashboards/|src/knowledge-network/|src/history-pages/|hero-playground\.html|interface-archive|website-ver)'
if ($forbidden) { throw "Out-of-scope product file changed: $forbidden" }

$unapproved = rg -n "localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|WebSocket|innerHTML\s*=|eval\(|new Function|draggable|contenteditable" src/design-showcase design-system
if ($LASTEXITCODE -eq 0) { throw "Unapproved capability found: $unapproved" }
```

Expected: sixteen entries, no diff whitespace errors, no forbidden product paths, and no persistence/network/injection/drag/editor capability in Showcase code.

- [ ] **Step 4: Update the authoritative rule source and synchronize its mirror**

Edit only `CLAUDE.md` so the Stage 4 scope section contains these exact facts:

```text
- Stage 4 fifth batch B is complete: Learning Design System, Components Preview, ReadMe Cards, and Design Skill Story are implemented with a shared scoped Showcase shell, approved switches, responsive layouts, corrected Works entry, and matched visual baselines.
- The next unimplemented Stage 4 scope is S4-B5C History / Hero Experiments; do not begin it without its separately approved specification and executable plan.
```

Remove or replace only the now-stale line that describes Design Showcase as unimplemented. Preserve all unrelated rules.

Then run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ after sync' }
git diff --check CLAUDE.md AGENTS.md
```

Expected: rule files are byte-equivalent and only the approved Stage 4 status lines change.

- [ ] **Step 5: Rerun the rule-sensitive inventory and full gate after synchronization**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
```

Expected: the same complete gate passes after rule synchronization.

- [ ] **Step 6: Write the exact Verification document**

Create `docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md` with no placeholders and this structure:

```markdown
# Stage Four B5B Design System Showcase Verification

## Batch Identity

- Batch: S4-B5B — Design System Showcase
- Implementation branch: feature/portfolio-design-showcase
- Integration target: feature/works-portfolio
- Dependency: S4-B5A integrated with post-merge gate passed
- Final implementation commit: record the literal output of `git rev-parse HEAD` before the Verification commit.

## Delivered Routes

| Route | Path | Data module | Status | Visual status |
|---|---|---|---|---|
| learning-design-system | /design-system/ | learning-design-system | implemented | matched |
| components-preview | /design-system/components-preview.html | components-preview | implemented | matched |
| readme-cards | /design-system/readme-cards.html | readme-cards | implemented | matched |
| design-skill-story | /design-system/design-skill-story.html | design-skill-story | implemented | matched |

## Behavior Evidence

- Shared shell, group navigation, Back to Works, Back to Design System, direct refresh, browser Back, and local error shell passed.
- Components categories, paper/ink theme, compact/comfortable size, roving keyboard, live announcements, and refresh reset passed.
- ReadMe categories, six-card order, default/hover/focus preview, true focus visibility, and live announcements passed.
- Design Story order Observe → Name → Compose → Verify and both next-step links passed.
- Works now exposes Learning Design System at /design-system/ and no longer exposes the old Components Preview Works item.

## Automated Gates

- Inherited Home visual stabilization: record launch-base commits `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` and `bd900aaba17d1e85cf97d42dcc86303a624e9ff0`, confirm their single changed path plus four-line clock and three-line exit contracts, and confirm no inherited baseline or threshold changed.
- Inventory: record the literal command and passing result.
- Unit: record the literal command, file count, and test count.
- E2E: record the literal non-performance count and passing result.
- Canvas performance: record the literal count and passing result.
- Visual: record the literal total count and passing result.
- Build: record the literal command and sixteen HTML entries.
- Rules: record both matching SHA-256 values.
- Scope audit: record the literal passing result and changed-path summary.

## Visual Review

- 18 new Showcase baselines reviewed at 1440×900, 1280×720, and 390×844.
- 4 affected Works baselines replaced and reviewed.
- Components paper/ink and compact/comfortable differences are visible.
- ReadMe default/hover/focus differences are visible without hiding true focus.
- Story retains narrative rhythm on desktop and single-column reading order on mobile.
- No horizontal overflow, clipped group navigation, nested-card regression, glassmorphism, or blue-purple gradient was observed.

## Assets and Content

- Four original project SVGs committed.
- No public reference screenshot, personal copy, portrait, Logo, or third-party component asset committed.
- Runtime reference dependency: none.

## Scope Confirmation

- The inherited Home visual clock and 25% exit synchronizations remained unchanged from launch; they are integration-base evidence, not S4-B5B child product scope.
- No Home, Canvas, Article, Dashboard, Knowledge Network, History, Hero playground, reference-loader, Stage 5 router, or global Token refactor was implemented.
- No persistence, network API, editor, export, download, drag, or scroll-driven animation was added.
- S4-B5C and S4-B6 remain unimplemented.

## Remaining Risks

- Public references may change after this audit; committed generic output remains deterministic.
- Showcase Tokens intentionally remain scoped and are not yet the Stage 5 global Token source.
```

Replace every `record the literal` instruction with the real command evidence. The committed document must not contain instructional evidence text, `TBD`, `TODO`, predicted counts, or unevaluated commands.

- [ ] **Step 7: Self-review Verification, commit rules and evidence, and confirm clean state**

```powershell
rg -n "TBD|TODO|record the literal|predicted|fill in" docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md
git diff --check
git status --short
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md
git commit -m "docs: mark design showcase batch complete"
git status --short --branch
```

Expected: `rg` returns no matches; the final commit contains synchronized rules and Verification only; the implementation worktree is clean.

- [ ] **Step 8: Report evidence to the Monitor without mutating it**

Report:

```text
branch: feature/portfolio-design-showcase
finalCommit: exact Verification commit
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md
routeStatus: four implemented + matched
visuals: 18 new + 4 Works reapproved
buildEntries: 16
worktree: clean
nextPermittedMonitorAction: register S4-B5B verified, then merge and run post-merge gate
```

Do not edit the Monitor or merge the branch from this Plan.

---

## Final Completion Checklist

- [ ] `S4-B5A` integration and freshness gate were verified before implementation.
- [ ] The refreshed launch base contains `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` and `bd900aaba17d1e85cf97d42dcc86303a624e9ff0`; their single changed path, four-line clock contract, and three-line exit contract were verified before reference audit or product work.
- [ ] The public reference audit was committed without reference screenshots.
- [ ] Four Showcase routes are `implemented + matched` with matching `dataModule` values.
- [ ] Four thin HTML entries load the shared Showcase runtime and appear in the sixteen-entry build.
- [ ] Showcase tokens and CSS remain scoped; no global Token refactor occurred.
- [ ] Components Preview supports four categories, two themes, two sizes, keyboard controls, live announcements, and refresh reset.
- [ ] ReadMe Cards supports four categories, six stable cards, three preview states, keyboard controls, and true focus visibility.
- [ ] Design Skill Story preserves the approved four-stage order and static navigation.
- [ ] Works exposes `Learning Design System` at `/design-system/`; the old Works Components Preview item is gone.
- [ ] All four routes pass direct-open, refresh, browser Back, Back to Works, child-home navigation, reduced-motion, error, console, and overflow checks.
- [ ] Eighteen new Showcase and four replaced Works baselines were reviewed at full size.
- [ ] Inventory, full Unit, full E2E, Canvas performance, full visual, and production build gates pass.
- [ ] No S4-B5C, S4-B6, Stage 5, OS, Canvas, Article, Dashboard, Knowledge Network, or reference-loader scope was implemented.
- [ ] `CLAUDE.md` and generated `AGENTS.md` have matching SHA-256 hashes.
- [ ] Verification is committed and the implementation worktree is clean.
