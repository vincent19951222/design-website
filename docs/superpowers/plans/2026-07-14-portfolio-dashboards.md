# Portfolio Dashboards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task with Inline Execution. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Implement and visually approve all three Stage 4 Dashboard routes with shared accessible controls, page-specific state and layouts, real Works links, and responsive operation.

**Architecture:** A small shared Dashboard layer owns page validation, navigation shell, controls, keyboard behavior, fonts, and common styling. Learning System, Local Tool Builder, and Personal Learning Dashboard each own their Mock data, pure reducer, composition, renderer, page CSS, and interaction-specific tests; no universal schema renderer or persistent store is introduced.

**Tech Stack:** Vanilla JavaScript ES modules, Vite multi-page build, DOM APIs, CSS, Vitest, Playwright, and Playwright screenshot assertions.

## Global Constraints

- Execute only after the Stage 4 Monitor records S4-B3 as integrated with postMergeGate passed and advances currentCursor to S4-B4.
- Create feature/portfolio-dashboards at E:\Projects\design-website\.worktrees\portfolio-dashboards from the then-current feature/works-portfolio launch commit.
- Use docs/superpowers/specs/2026-07-14-portfolio-dashboards-design.md at refreshed commit 2cad791 as the batch authority.
- Keep docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md unchanged inside the child branch; the integration Monitor owns status transitions.
- If the S4-B3 post-merge interfaces or gate counts differ from the approved B3 Plan assumptions, stop and refresh this Plan before product changes.
- Implement and visually approve in this order: Learning System, Local Tool Builder, Personal Learning Dashboard.
- Each page reaches implemented + matched before the next page begins visual refinement.
- Use shared shell and control primitives, but keep page data, reducer, composition, and CSS independent.
- Do not create a universal Dashboard schema renderer, state-management framework, router, backend, login, API, persistence, arbitrary code execution, file generation, or download flow.
- Commit only original generic English-first Mock content and project-owned SVG assets.
- Do not modify src/home/**, src/canvas/**, src/content/**, src/styles/canvas.css, or src/portfolio/reference-loader.js.
- Do not implement knowledge-network, design-showcase, history, Hero, Stage 5, or personalization scope.
- Every product task starts with a failing test, adds the minimum implementation, runs related tests, reviews the diff, and creates a task-level commit.
- Primary viewports are 1440×900, 1280×720, and 390×844; visible controls remain at least about 44px and document/body overflow remains zero.
- CLAUDE.md is authoritative. Never edit AGENTS.md directly; regenerate it only in the final verification task.
- Do not merge the child branch. The Monitor performs the verified non-fast-forward merge and post-merge gate.

## Execution Preflight

- [ ] **Step 1: Verify the Monitor launch record**

Run from the child worktree:

~~~powershell
$monitor = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
git status --short --branch
git log -10 --oneline --decorate
Select-String -Path $monitor -Pattern '^currentCursor: S4-B4$'
Select-String -Path $monitor -Pattern '^currentManagedUnit: S4-B4$'
Select-String -Path $monitor -Pattern '^status: in-progress$'
Select-String -Path $monitor -Pattern '^dependsOn: S4-B3$'
Select-String -Path $monitor -Pattern '^baseCommit: [0-9a-f]{7,40}$'
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
~~~

Expected: branch is feature/portfolio-dashboards, worktree is clean, S4-B3 is integrated, Monitor launch state owns S4-B4, and rule hashes match.

- [ ] **Step 2: Verify the S4-B3 baseline**

~~~powershell
npm.cmd install --package-lock=false
npm.cmd run portfolio:inventory:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert "@performance" --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
~~~

Expected approved B3 baseline: 22 Unit files / 145 Unit tests, 166 E2E, one Canvas performance test, 63 visual tests, and eight HTML entries. These literals match Monitor merge `60bf608` and its passing post-merge gate.

---


### Task 1: Record public reference drift and the approved local interpretation

**Files:**

- Create: docs/learning/dashboard-reference-audit.md

**Interfaces:**

- Consumes the current public routes and the approved S4-B4 Spec.
- Produces a committed evidence record that distinguishes the current public page types from the approved three-route local Dashboard product contract.

- [ ] **Step 1: Capture structural evidence**

Inspect these exact routes at 1440×900 and 390×844:

~~~text
https://hiesther.me/tutorials/人生系统/
https://hiesther.me/tutorials/Build-Your-Own-Tool/
https://hiesther.me/tutorials/personal-dashboard/
~~~

For each route record HTTP result, header and navigation structure, column count, actual control counts, mobile rearrangement, content density, and whether the approved local interpretation remains valid. Record default and changed states only when the public page actually exposes controls; for narrative pages record heading count, document height, image/text rhythm, whitespace, and mobile reading order. Store temporary screenshots only under:

~~~text
.superpowers/reference/stage-four-dashboards/
~~~

- [ ] **Step 2: Write the audit document**

Create docs/learning/dashboard-reference-audit.md with these headings and literal observations:

~~~markdown
# Stage Four Dashboard Reference Audit

## Audit conditions

- Date and timezone
- Browser and zoom
- Desktop viewport: 1440×900
- Mobile viewport: 390×844
- Asset policy: measurement only; no public personal assets committed

## Learning System

- Source and HTTP result
- Current public page type and control counts
- Desktop composition
- Mobile composition
- Narrative hierarchy, document height, and image/text rhythm
- Visual cues retained for the local Dashboard interpretation
- Information density
- Approved local system views and guided workflow contract
- Scope conclusion

## Local Tool Builder

- Source and HTTP result
- Current public page type and control counts
- Desktop composition
- Mobile composition
- Narrative hierarchy, document height, and image/text rhythm
- Visual cues retained for the local Tool Demo interpretation
- Approved local tabs, filters, expansion, and preview contract
- Scope conclusion

## Personal Learning Dashboard

- Source and HTTP result
- Current public page type and control counts
- Desktop composition
- Mobile composition
- Tabs and filters
- View switching
- Empty state
- Approved local interpretation
- Scope conclusion

## Batch conclusion

- Learning System and Local Tool Builder are currently narrative public pages; Personal Learning Dashboard remains interactive
- All three local inventory routes deliberately retain the approved dashboard pageType and interaction contracts
- Public pages provide factual visual and information-structure references, not local route taxonomy
- No network, authentication, persistence, editor, graph, or drag-and-drop scope is required
- Shared shell plus page-specific composition remains valid
- Refreshed Spec 2cad791 explicitly authorizes the approved local three-Dashboard interpretation
~~~

Replace every label-only bullet with observed evidence. The accepted audit baseline is: Learning System HTTP 200, 18 headings, 0 buttons/links/inputs/tabs, heights about 6,359px and 7,922px; Local Tool Builder HTTP 200, 21 headings, 0 buttons/links/inputs/tabs, heights about 7,857px and 6,845px; Personal Learning Dashboard HTTP 200 with 50 buttons, 17 links, and 18 inputs; all three have zero horizontal overflow at both viewports. If the live evidence materially differs from this refreshed baseline or invalidates the approved local interaction contract, stop and have the Monitor mark S4-B4 needs-refresh. Do not stop merely because the first two public pages are narrative; that known drift is the reason for refreshed Spec 2cad791.

- [ ] **Step 3: Review and commit**

~~~powershell
rg -n '\b(TBD|TODO)\b|待定|unknown later' docs/learning/dashboard-reference-audit.md
git diff --check
git diff -- docs/learning/dashboard-reference-audit.md
git add docs/learning/dashboard-reference-audit.md
git commit -m "docs: audit portfolio dashboard references"
~~~

Expected: placeholder scan returns no matches and no public screenshot or asset is staged.

---


### Task 2: Implement Dashboard validation and pure state helpers

**Files:**

- Create: src/dashboards/dashboard-page.js
- Create: src/dashboards/dashboard-state.js
- Create: tests/unit/dashboard-page.test.js
- Create: tests/unit/dashboard-state.test.js
- Modify: src/portfolio/registry-validation.js
- Modify: tests/unit/portfolio-registry.test.js

**Interfaces:**

- Produces validateDashboardPage(page, routes) → string[].
- Produces getNextTabId(ids, currentId, key), selectSingleFilter(current, requested, allowed), toggleExclusivePanel(current, requested), normalizeViewMode(requested), and filterDashboardItems(items, filters).
- Adds 12 Unit tests: five page-contract tests and seven state-helper tests.
- Extends the existing started-route dataModule contract from article to article and dashboard without adding a new test count.

- [ ] **Step 1: Write the failing page-contract tests**

Create tests/unit/dashboard-page.test.js:

~~~js
import { describe, expect, it } from 'vitest';
import { validateDashboardPage } from '../../src/dashboards/dashboard-page.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';

const validPage = {
  routeId: 'learning-system',
  eyebrow: 'LEARNING SYSTEM / 01',
  title: 'Learning System',
  summary: 'A practical learning loop.',
  cover: {
    src: '/assets/learning-placeholders/learning-system-map.svg',
    alt: 'Learning system map',
  },
  initialState: { activeView: 'today' },
};

describe('dashboard page contract', () => {
  it('accepts a registered dashboard page', () => {
    expect(validateDashboardPage(validPage, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('rejects unknown and non-dashboard routes', () => {
    expect(validateDashboardPage({ ...validPage, routeId: 'missing' }, PORTFOLIO_ROUTES))
      .toContain('routeId must reference a registered dashboard route');
    expect(validateDashboardPage({ ...validPage, routeId: 'domain-basics' }, PORTFOLIO_ROUTES))
      .toContain('routeId must reference a registered dashboard route');
  });

  it('requires page copy and initial state', () => {
    expect(validateDashboardPage({ ...validPage, title: '', initialState: null }, PORTFOLIO_ROUTES))
      .toEqual(expect.arrayContaining(['title must be a non-empty string', 'initialState must be an object']));
  });

  it('allows only project asset covers with alt text', () => {
    expect(validateDashboardPage({
      ...validPage,
      cover: { src: 'https://example.com/source.png', alt: '' },
    }, PORTFOLIO_ROUTES)).toEqual(expect.arrayContaining([
      'cover.src must use a project asset',
      'cover.alt must be a non-empty string',
    ]));
  });

  it('rejects executable data keys recursively', () => {
    expect(validateDashboardPage({
      ...validPage,
      initialState: { activeView: 'today', onclick: 'alert(1)' },
    }, PORTFOLIO_ROUTES)).toContain('page data contains an executable field: onclick');
  });
});
~~~

- [ ] **Step 2: Write the failing state-helper tests**

Create tests/unit/dashboard-state.test.js:

~~~js
import { describe, expect, it } from 'vitest';
import {
  filterDashboardItems,
  getNextTabId,
  normalizeViewMode,
  selectSingleFilter,
  toggleExclusivePanel,
} from '../../src/dashboards/dashboard-state.js';

describe('dashboard state helpers', () => {
  const tabs = ['today', 'projects', 'review'];

  it('moves tabs left and right with wrapping', () => {
    expect(getNextTabId(tabs, 'today', 'ArrowLeft')).toBe('review');
    expect(getNextTabId(tabs, 'review', 'ArrowRight')).toBe('today');
  });

  it('moves tabs to Home and End', () => {
    expect(getNextTabId(tabs, 'projects', 'Home')).toBe('today');
    expect(getNextTabId(tabs, 'projects', 'End')).toBe('review');
  });

  it('keeps the current tab for unsupported input', () => {
    expect(getNextTabId(tabs, 'projects', 'Enter')).toBe('projects');
    expect(getNextTabId(tabs, 'missing', 'ArrowRight')).toBe('today');
  });

  it('keeps a valid single filter selected', () => {
    expect(selectSingleFilter('all', 'active', ['all', 'active'])).toBe('active');
    expect(selectSingleFilter('active', 'missing', ['all', 'active'])).toBe('active');
  });

  it('allows one accordion panel or none', () => {
    expect(toggleExclusivePanel(null, 'brief-builder')).toBe('brief-builder');
    expect(toggleExclusivePanel('brief-builder', 'decision-log')).toBe('decision-log');
    expect(toggleExclusivePanel('brief-builder', 'brief-builder')).toBeNull();
  });

  it('normalizes the local view mode', () => {
    expect(normalizeViewMode('list')).toBe('list');
    expect(normalizeViewMode('grid')).toBe('grid');
    expect(normalizeViewMode('table')).toBe('grid');
  });

  it('filters without reordering or mutating the source items', () => {
    const items = [
      { id: 'a', status: 'active', topic: 'design' },
      { id: 'b', status: 'paused', topic: 'writing' },
      { id: 'c', status: 'active', topic: 'writing' },
    ];
    const result = filterDashboardItems(items, { status: 'active', topic: 'writing' });
    expect(result.map((item) => item.id)).toEqual(['c']);
    expect(items.map((item) => item.id)).toEqual(['a', 'b', 'c']);
  });
});
~~~

- [ ] **Step 3: Run the tests and verify failure**

~~~powershell
npx.cmd vitest run tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js
~~~

Expected: FAIL because both modules are missing.

- [ ] **Step 4: Extend the existing started-route registry test**

Rename the existing portfolio-registry Unit case to requires a data module for started article and dashboard routes. Keep its article assertion and add:

~~~js
const invalidDashboard = PORTFOLIO_ROUTES.map((route) => (
  route.id === 'learning-system'
    ? { ...route, implementationStatus: 'in-progress', dataModule: null }
    : route
));
expect(validatePortfolioRoutes(invalidDashboard)).toContain(
  'route[1].started dashboard must define dataModule',
);
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js
~~~

Expected: FAIL because registry validation currently enforces dataModule only for articles.

- [ ] **Step 5: Implement the page validator**

Create src/dashboards/dashboard-page.js:

~~~js
function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function findExecutableField(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findExecutableField(item);
      if (found) return found;
    }
    return null;
  }
  if (!isObject(value)) return null;
  for (const [key, child] of Object.entries(value)) {
    if (/^on/i.test(key) || ['html', 'script', 'style'].includes(key.toLowerCase())) return key;
    const found = findExecutableField(child);
    if (found) return found;
  }
  return null;
}

export function validateDashboardPage(page, routes) {
  if (!isObject(page)) return ['page must be an object'];
  const errors = [];
  const route = routes.find((candidate) => candidate.id === page.routeId);
  if (!route || route.pageType !== 'dashboard') {
    errors.push('routeId must reference a registered dashboard route');
  }
  for (const field of ['eyebrow', 'title', 'summary']) {
    if (typeof page[field] !== 'string' || page[field].trim() === '') {
      errors.push(field + ' must be a non-empty string');
    }
  }
  if (!isObject(page.cover)) {
    errors.push('cover must be an object');
  } else {
    if (typeof page.cover.src !== 'string' || !page.cover.src.startsWith('/assets/')) {
      errors.push('cover.src must use a project asset');
    }
    if (typeof page.cover.alt !== 'string' || page.cover.alt.trim() === '') {
      errors.push('cover.alt must be a non-empty string');
    }
  }
  if (!isObject(page.initialState)) errors.push('initialState must be an object');
  const executableField = findExecutableField(page);
  if (executableField) errors.push('page data contains an executable field: ' + executableField);
  return errors;
}
~~~

- [ ] **Step 6: Implement the pure state helpers**

Create src/dashboards/dashboard-state.js:

~~~js
export function getNextTabId(ids, currentId, key) {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  const currentIndex = ids.indexOf(currentId);
  if (currentIndex < 0) return ids[0];
  if (key === 'Home') return ids[0];
  if (key === 'End') return ids.at(-1);
  if (key === 'ArrowLeft') return ids[(currentIndex - 1 + ids.length) % ids.length];
  if (key === 'ArrowRight') return ids[(currentIndex + 1) % ids.length];
  return ids[currentIndex];
}

export function selectSingleFilter(current, requested, allowed) {
  return allowed.includes(requested) ? requested : current;
}

export function toggleExclusivePanel(current, requested) {
  return current === requested ? null : requested;
}

export function normalizeViewMode(requested) {
  return requested === 'list' ? 'list' : 'grid';
}

export function filterDashboardItems(items, { status = 'all', topic = 'all' } = {}) {
  return items.filter((item) => (
    (status === 'all' || item.status === status)
    && (topic === 'all' || item.topic === topic)
  ));
}
~~~

- [ ] **Step 7: Extend registry validation**

Replace the article-only started-route condition in src/portfolio/registry-validation.js with:

~~~js
if (
  ['article', 'dashboard'].includes(route.pageType)
  && route.implementationStatus !== 'not-started'
  && !route.dataModule
) {
  errors.push(prefix + '.started ' + route.pageType + ' must define dataModule');
}
~~~

- [ ] **Step 8: Verify, review, and commit**

~~~powershell
npx.cmd vitest run tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js
npx.cmd vitest run tests/unit/portfolio-registry.test.js
git diff --check
git diff -- src/dashboards/dashboard-page.js src/dashboards/dashboard-state.js src/portfolio/registry-validation.js tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js tests/unit/portfolio-registry.test.js
git add src/dashboards/dashboard-page.js src/dashboards/dashboard-state.js src/portfolio/registry-validation.js tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js tests/unit/portfolio-registry.test.js
git commit -m "feat: add dashboard state contracts"
~~~

Expected: 12 new Unit tests pass.

---


### Task 3: Implement the shared Dashboard shell and controls

**Files:**

- Create: src/dashboards/dashboard-shell.js
- Create: src/dashboards/dashboard-controls.js
- Create: src/dashboards/dashboard-interactions.js
- Create: src/dashboards/dashboards.css
- Create: src/dashboards/main.js
- Create: src/dashboards/pages/index.js

**Interfaces:**

- Produces createDashboardShell(root, page), createDashboardError(root, message), renderTabs(options), renderFilterGroup(options), renderAccordionButton(options), renderViewToggle(options), and bindTabKeyboard(tablist, activate).
- Produces getDashboardPage(routeId) → registration|null.
- main.js owns one render loop and exposes window.__dashboardApp only in development.

- [ ] **Step 1: Create the shared DOM primitives**

Create src/dashboards/dashboard-controls.js:

~~~js
export function dashboardNode(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function renderTabs(documentRef, { label, items, activeId, onActivate }) {
  const tablist = dashboardNode(documentRef, 'div', 'dashboard-tabs');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', label);
  const panels = new Map();
  items.forEach((item) => {
    const tab = dashboardNode(documentRef, 'button', 'dashboard-tab', item.label);
    tab.type = 'button';
    tab.id = 'tab-' + item.id;
    tab.dataset.tabId = item.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'panel-' + item.id);
    tab.setAttribute('aria-selected', String(item.id === activeId));
    tab.tabIndex = item.id === activeId ? 0 : -1;
    tab.addEventListener('click', () => onActivate(item.id));
    tablist.append(tab);
    panels.set(item.id, item);
  });
  return { tablist, panels };
}

export function renderFilterGroup(documentRef, { label, items, activeId, onSelect }) {
  const group = dashboardNode(documentRef, 'div', 'dashboard-filter-group');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  items.forEach((item) => {
    const button = dashboardNode(documentRef, 'button', 'dashboard-filter', item.label);
    button.type = 'button';
    button.dataset.filterId = item.id;
    button.setAttribute('aria-pressed', String(item.id === activeId));
    button.addEventListener('click', () => onSelect(item.id));
    group.append(button);
  });
  return group;
}

export function renderAccordionButton(documentRef, {
  id, label, expanded, onToggle,
}) {
  const button = dashboardNode(documentRef, 'button', 'dashboard-accordion__button', label);
  button.type = 'button';
  button.id = 'accordion-control-' + id;
  button.dataset.accordionId = id;
  button.setAttribute('aria-controls', 'accordion-panel-' + id);
  button.setAttribute('aria-expanded', String(expanded));
  button.addEventListener('click', () => onToggle(id));
  return button;
}

export function renderViewToggle(documentRef, { activeMode, onSelect }) {
  const group = dashboardNode(documentRef, 'div', 'dashboard-view-toggle');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Project view');
  for (const mode of ['grid', 'list']) {
    const button = dashboardNode(documentRef, 'button', '', mode === 'grid' ? 'Grid' : 'List');
    button.type = 'button';
    button.dataset.viewMode = mode;
    button.setAttribute('aria-pressed', String(activeMode === mode));
    button.addEventListener('click', () => onSelect(mode));
    group.append(button);
  }
  return group;
}
~~~

- [ ] **Step 2: Create keyboard handling**

Create src/dashboards/dashboard-interactions.js:

~~~js
import { getNextTabId } from './dashboard-state.js';

export function bindTabKeyboard(tablist, activate) {
  function onKeydown(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const ids = tabs.map((tab) => tab.dataset.tabId);
    const current = event.target.closest('[role="tab"]');
    if (!current) return;
    event.preventDefault();
    const nextId = getNextTabId(ids, current.dataset.tabId, event.key);
    activate(nextId);
    requestAnimationFrame(() => {
      tablist.ownerDocument.querySelector('[data-tab-id="' + nextId + '"]')?.focus();
    });
  }
  tablist.addEventListener('keydown', onKeydown);
  return () => tablist.removeEventListener('keydown', onKeydown);
}
~~~

- [ ] **Step 3: Create the shared shell**

Create src/dashboards/dashboard-shell.js:

~~~js
import { dashboardNode } from './dashboard-controls.js';

export function createDashboardError(root, message = 'This dashboard is unavailable.') {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('dashboard-document');
  const main = dashboardNode(documentRef, 'main', 'dashboard-error');
  const back = dashboardNode(documentRef, 'a', 'dashboard-back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  main.append(
    back,
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', 'APP / UNAVAILABLE'),
    dashboardNode(documentRef, 'h1', '', 'Dashboard unavailable'),
    dashboardNode(documentRef, 'p', '', message),
  );
  root.replaceChildren(main);
  return {
    getSnapshot: () => ({ status: 'error' }),
    destroy() {
      root.replaceChildren();
      documentRef.body.classList.remove('dashboard-document');
    },
  };
}

export function createDashboardShell(root, page) {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('dashboard-document');
  const skip = dashboardNode(documentRef, 'a', 'dashboard-skip', 'Skip to dashboard');
  skip.href = '#dashboard-main';
  const masthead = dashboardNode(documentRef, 'header', 'dashboard-masthead');
  const back = dashboardNode(documentRef, 'a', 'dashboard-back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  masthead.append(back, dashboardNode(documentRef, 'span', 'dashboard-marker', 'APP / LOCAL'));
  const header = dashboardNode(documentRef, 'header', 'dashboard-hero');
  header.append(
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', page.eyebrow),
    dashboardNode(documentRef, 'h1', 'dashboard-title', page.title),
    dashboardNode(documentRef, 'p', 'dashboard-summary', page.summary),
  );
  const cover = dashboardNode(documentRef, 'img', 'dashboard-cover');
  cover.src = page.cover.src;
  cover.alt = page.cover.alt;
  cover.addEventListener('error', () => {
    cover.replaceWith(dashboardNode(documentRef, 'span', 'dashboard-image-fallback', 'Image unavailable'));
  }, { once: true });
  header.append(cover);
  const main = dashboardNode(documentRef, 'main', 'dashboard-main');
  main.id = 'dashboard-main';
  main.tabIndex = -1;
  main.dataset.testid = 'dashboard-page';
  const live = dashboardNode(documentRef, 'p', 'dashboard-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  root.replaceChildren(skip, masthead, header, main, live);
  return {
    refs: { main, live },
    getSnapshot: () => ({ status: 'ready', routeId: page.routeId }),
    destroy() {
      root.replaceChildren();
      documentRef.body.classList.remove('dashboard-document');
    },
  };
}
~~~

- [ ] **Step 4: Create the page registry and entry controller**

Create src/dashboards/pages/index.js:

~~~js
const DASHBOARD_PAGES = new Map();

export function getDashboardPage(routeId) {
  return DASHBOARD_PAGES.get(routeId) ?? null;
}

export function registerDashboardPage(registration) {
  DASHBOARD_PAGES.set(registration.page.routeId, registration);
}
~~~

Create src/dashboards/main.js:

~~~js
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './dashboards.css';
import { validateDashboardPage } from './dashboard-page.js';
import { createDashboardError, createDashboardShell } from './dashboard-shell.js';
import { getDashboardPage } from './pages/index.js';
import { PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
const registration = getDashboardPage(routeId);
let app;

if (!registration) {
  app = createDashboardError(root, 'The requested route has no registered dashboard data.');
} else {
  const errors = validateDashboardPage(registration.page, PORTFOLIO_ROUTES);
  if (errors.length) {
    app = createDashboardError(root, 'The dashboard data could not be validated.');
  } else {
    const shell = createDashboardShell(root, registration.page);
    let state = registration.createInitialState();
    let cleanup = () => {};
    const dispatch = (action) => {
      state = registration.reducer(state, action);
      cleanup();
      cleanup = registration.renderContent({
        root: shell.refs.main,
        live: shell.refs.live,
        state,
        dispatch,
      });
    };
    try {
      dispatch({ type: 'INIT' });
      app = {
        dispatch,
        getSnapshot: () => ({ ...shell.getSnapshot(), state }),
        destroy() {
          cleanup();
          shell.destroy();
        },
      };
      document.title = registration.page.title + ' — Learning Portfolio';
    } catch {
      cleanup();
      shell.destroy();
      app = createDashboardError(root, 'The dashboard could not be initialized.');
    }
  }
}

if (import.meta.env.DEV) window.__dashboardApp = app;
~~~

- [ ] **Step 5: Create the shared stylesheet**

Create src/dashboards/dashboards.css with these complete base rules:

~~~css
@import './learning-system.css';
@import './local-tool-builder.css';
@import './personal-learning-dashboard.css';

:root {
  color: #112a50;
  background: #f6efdf;
  font-family: "Noto Sans SC Variable", sans-serif;
  font-synthesis: none;
}
* { box-sizing: border-box; }
html { min-width: 0; background: #f6efdf; }
body { margin: 0; min-width: 0; overflow-x: hidden; background: #f6efdf; color: #112a50; }
button, a, input, select { font: inherit; }
button { color: inherit; }
.dashboard-skip { position: fixed; left: 16px; top: -80px; z-index: 100; padding: 12px 16px; background: #112a50; color: #fffdf8; }
.dashboard-skip:focus { top: 16px; }
.dashboard-masthead { min-height: 64px; display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 0 40px; border-bottom: 2px solid #112a50; }
.dashboard-back { min-height: 44px; display: inline-flex; align-items: center; color: inherit; font-weight: 700; }
.dashboard-marker, .dashboard-eyebrow { font-family: "Fira Code Variable", monospace; letter-spacing: .08em; text-transform: uppercase; }
.dashboard-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(260px, 420px); gap: 48px; align-items: end; padding: 56px clamp(24px, 6vw, 88px) 40px; }
.dashboard-title { margin: 8px 0 16px; max-width: 12ch; font: 650 clamp(48px, 7vw, 96px)/.94 "Fraunces Variable", serif; }
.dashboard-summary { max-width: 64ch; margin: 0; font-size: clamp(16px, 1.5vw, 20px); line-height: 1.7; }
.dashboard-cover { width: 100%; max-height: 300px; object-fit: cover; border: 3px solid #112a50; background: #fffdf8; }
.dashboard-main { width: min(1320px, calc(100% - 48px)); margin: 0 auto 96px; }
.dashboard-tabs, .dashboard-filter-group, .dashboard-view-toggle { display: flex; flex-wrap: wrap; gap: 8px; }
.dashboard-tab, .dashboard-filter, .dashboard-view-toggle button, .dashboard-accordion__button { min-height: 44px; border: 2px solid #112a50; background: #fffdf8; padding: 10px 16px; cursor: pointer; }
.dashboard-tab[aria-selected="true"], .dashboard-filter[aria-pressed="true"], .dashboard-view-toggle button[aria-pressed="true"] { background: #f1c84a; }
.dashboard-tab:focus-visible, .dashboard-filter:focus-visible, .dashboard-view-toggle button:focus-visible, .dashboard-accordion__button:focus-visible, .dashboard-back:focus-visible { outline: 4px solid #f1c84a; outline-offset: 3px; }
.dashboard-live { position: fixed; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.dashboard-image-fallback, .dashboard-empty { display: grid; min-height: 180px; place-items: center; border: 2px dashed #112a50; padding: 24px; background: #fffdf8; text-align: center; }
.dashboard-error { width: min(720px, calc(100% - 40px)); margin: 80px auto; }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; animation-duration: .01ms !important; } }
@media (max-width: 720px) {
  .dashboard-masthead { min-height: 56px; padding: 0 18px; }
  .dashboard-marker { display: none; }
  .dashboard-hero { grid-template-columns: 1fr; gap: 24px; padding: 36px 20px 28px; }
  .dashboard-title { font-size: clamp(44px, 15vw, 64px); }
  .dashboard-cover { max-height: 220px; }
  .dashboard-main { width: calc(100% - 32px); margin-bottom: 64px; }
  .dashboard-tab, .dashboard-filter, .dashboard-view-toggle button { flex: 1 1 auto; }
}
~~~

Create empty page CSS files so the imports resolve:

~~~css
/* Page-specific rules are added with the page implementation task. */
~~~

for src/dashboards/learning-system.css, src/dashboards/local-tool-builder.css, and src/dashboards/personal-learning-dashboard.css.

- [ ] **Step 6: Verify module boundaries and commit**

~~~powershell
npx.cmd vitest run tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js
npm.cmd run build
git diff --check
git diff --stat
git add src/dashboards/dashboard-shell.js src/dashboards/dashboard-controls.js src/dashboards/dashboard-interactions.js src/dashboards/dashboards.css src/dashboards/main.js src/dashboards/pages/index.js src/dashboards/learning-system.css src/dashboards/local-tool-builder.css src/dashboards/personal-learning-dashboard.css
git commit -m "feat: add shared dashboard shell"
~~~

Expected: existing Unit passes and the current eight-entry build remains green. No Dashboard route is registered yet.

---

### Task 4: Implement the Learning System page

**Files:**

- Create: src/dashboards/pages/learning-system.js
- Replace: src/dashboards/learning-system.css
- Create: dashboards/learning-system/index.html
- Create: public/assets/learning-placeholders/learning-system-map.svg
- Create: tests/unit/dashboard-pages.test.js
- Create: tests/e2e/dashboards.spec.js
- Modify: src/dashboards/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces LEARNING_SYSTEM_REGISTRATION with page, createInitialState(), reducer(state, action), and renderContent(context).
- Adds Vite input learningSystem and /dashboards/learning-system/.
- Sets learning-system to in-progress / no-baseline.
- Adds three page Unit tests and three E2E tests.

- [ ] **Step 1: Write failing Learning System Unit tests**

Create tests/unit/dashboard-pages.test.js:

~~~js
import { describe, expect, it } from 'vitest';
import {
  LEARNING_SYSTEM_PAGE,
  createLearningSystemState,
  reduceLearningSystem,
} from '../../src/dashboards/pages/learning-system.js';
import { validateDashboardPage } from '../../src/dashboards/dashboard-page.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';

describe('Learning System page', () => {
  it('defines a valid default dashboard state', () => {
    expect(validateDashboardPage(LEARNING_SYSTEM_PAGE, PORTFOLIO_ROUTES)).toEqual([]);
    expect(createLearningSystemState()).toEqual({
      activeView: 'today',
      activeWorkflowStep: 'capture',
      completedStepIds: [],
    });
  });

  it('switches views and advances the workflow without duplicate completion', () => {
    let state = createLearningSystemState();
    state = reduceLearningSystem(state, { type: 'SET_VIEW', viewId: 'projects' });
    state = reduceLearningSystem(state, { type: 'CONTINUE' });
    state = reduceLearningSystem(state, { type: 'SET_STEP', stepId: 'capture' });
    state = reduceLearningSystem(state, { type: 'CONTINUE' });
    expect(state.activeView).toBe('projects');
    expect(state.activeWorkflowStep).toBe('connect');
    expect(state.completedStepIds).toEqual(['capture']);
  });

  it('moves backward and restarts only the workflow', () => {
    let state = {
      activeView: 'review',
      activeWorkflowStep: 'practice',
      completedStepIds: ['capture', 'connect'],
    };
    state = reduceLearningSystem(state, { type: 'BACK' });
    expect(state.activeWorkflowStep).toBe('connect');
    state = reduceLearningSystem(state, { type: 'RESTART' });
    expect(state).toEqual({
      activeView: 'review',
      activeWorkflowStep: 'capture',
      completedStepIds: [],
    });
  });
});
~~~

- [ ] **Step 2: Write failing Learning System E2E tests**

Create tests/e2e/dashboards.spec.js:

~~~js
import { expect, test } from '@playwright/test';

test('opens Learning System with its default view and real navigation', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learning System');
  await expect(page.locator('[role="tab"][aria-selected="true"]')).toHaveText('Today');
  await expect(page.locator('[data-workflow-step][aria-current="step"]')).toHaveAttribute('data-workflow-step', 'capture');
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});

test('switches Learning System views with click and keyboard', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  await page.getByRole('tab', { name: 'Projects' }).click();
  await expect(page.locator('[role="tabpanel"]')).toContainText('Interface study');
  await page.getByRole('tab', { name: 'Projects' }).press('End');
  await expect(page.getByRole('tab', { name: 'Review' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: 'Review' })).toBeFocused();
});

test('completes and restarts the Learning System workflow once', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  for (let index = 0; index < 4; index += 1) {
    await page.locator('[data-workflow-continue]').click();
  }
  await expect(page.locator('[data-workflow-status]')).toHaveText('Cycle complete');
  await expect(page.locator('[data-workflow-continue]')).toBeDisabled();
  await page.locator('[data-workflow-restart]').click();
  await expect(page.locator('[data-workflow-step][aria-current="step"]')).toHaveAttribute('data-workflow-step', 'capture');
  await expect(page.locator('[data-workflow-status]')).toHaveText('Step 1 of 4');
});
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/dashboard-pages.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Learning System" --workers=1
~~~

Expected: FAIL because the page module and HTML entry do not exist.

- [ ] **Step 3: Implement the Learning System data and reducer**

Create src/dashboards/pages/learning-system.js with these data exports and reducer:

~~~js
import { bindTabKeyboard } from '../dashboard-interactions.js';
import { dashboardNode, renderTabs } from '../dashboard-controls.js';

const VIEWS = Object.freeze([
  Object.freeze({ id: 'today', label: 'Today' }),
  Object.freeze({ id: 'projects', label: 'Projects' }),
  Object.freeze({ id: 'review', label: 'Review' }),
]);
const STEPS = Object.freeze([
  Object.freeze({ id: 'capture', label: 'Capture', description: 'Save one concrete signal and its source.' }),
  Object.freeze({ id: 'connect', label: 'Connect', description: 'Relate the signal to one existing idea or project.' }),
  Object.freeze({ id: 'practice', label: 'Practice', description: 'Turn the connection into one small test.' }),
  Object.freeze({ id: 'reflect', label: 'Reflect', description: 'Record what changed and what should happen next.' }),
]);
const PROJECTS = Object.freeze([
  Object.freeze({ title: 'Interface study', stage: 'Practice', next: 'Compare the two mobile navigation versions.' }),
  Object.freeze({ title: 'Reading synthesis', stage: 'Connect', next: 'Link three notes to the current question.' }),
  Object.freeze({ title: 'Writing routine', stage: 'Capture', next: 'Save one useful example from today.' }),
]);

export const LEARNING_SYSTEM_PAGE = Object.freeze({
  routeId: 'learning-system',
  eyebrow: 'LEARNING SYSTEM / 01',
  title: 'Learning System',
  summary: 'A small operating rhythm for turning signals into connected practice and useful reflection.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/learning-system-map.svg',
    alt: 'Capture, connect, practice, and reflect arranged as a learning system',
  }),
  initialState: Object.freeze({
    activeView: 'today',
    activeWorkflowStep: 'capture',
    completedStepIds: Object.freeze([]),
  }),
});

export function createLearningSystemState() {
  return { activeView: 'today', activeWorkflowStep: 'capture', completedStepIds: [] };
}

export function reduceLearningSystem(state, action) {
  if (action.type === 'SET_VIEW' && VIEWS.some((view) => view.id === action.viewId)) {
    return { ...state, activeView: action.viewId };
  }
  if (action.type === 'SET_STEP' && STEPS.some((step) => step.id === action.stepId)) {
    return { ...state, activeWorkflowStep: action.stepId };
  }
  const index = STEPS.findIndex((step) => step.id === state.activeWorkflowStep);
  if (action.type === 'BACK') {
    return { ...state, activeWorkflowStep: STEPS[Math.max(0, index - 1)].id };
  }
  if (action.type === 'CONTINUE') {
    const completedStepIds = state.completedStepIds.includes(state.activeWorkflowStep)
      ? state.completedStepIds
      : [...state.completedStepIds, state.activeWorkflowStep];
    return {
      ...state,
      completedStepIds,
      activeWorkflowStep: STEPS[Math.min(STEPS.length - 1, index + 1)].id,
    };
  }
  if (action.type === 'RESTART') {
    return { ...state, activeWorkflowStep: 'capture', completedStepIds: [] };
  }
  return state;
}
~~~

- [ ] **Step 4: Implement the Learning System renderer**

Append to src/dashboards/pages/learning-system.js:

~~~js
function renderView(documentRef, state) {
  const panel = dashboardNode(documentRef, 'section', 'learning-system__view');
  panel.id = 'panel-' + state.activeView;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-' + state.activeView);
  if (state.activeView === 'today') {
    panel.append(
      dashboardNode(documentRef, 'h2', '', 'Today’s learning focus'),
      dashboardNode(documentRef, 'p', '', 'Turn one observation into a test before collecting more material.'),
      dashboardNode(documentRef, 'strong', 'learning-system__next', 'Next: compare the mobile navigation study.'),
    );
  }
  if (state.activeView === 'projects') {
    panel.append(dashboardNode(documentRef, 'h2', '', 'Current projects'));
    const list = dashboardNode(documentRef, 'div', 'learning-system__projects');
    PROJECTS.forEach((project) => {
      const article = dashboardNode(documentRef, 'article', 'learning-system__project');
      article.append(
        dashboardNode(documentRef, 'p', 'dashboard-eyebrow', project.stage),
        dashboardNode(documentRef, 'h3', '', project.title),
        dashboardNode(documentRef, 'p', '', project.next),
      );
      list.append(article);
    });
    panel.append(list);
  }
  if (state.activeView === 'review') {
    panel.append(
      dashboardNode(documentRef, 'h2', '', 'Weekly review'),
      dashboardNode(documentRef, 'p', '', 'What became clearer after practice?'),
      dashboardNode(documentRef, 'p', '', 'Which open question deserves another loop?'),
      dashboardNode(documentRef, 'p', '', 'What can be reused in the next project?'),
    );
  }
  return panel;
}

export function renderLearningSystemContent({ root, live, state, dispatch }) {
  const documentRef = root.ownerDocument;
  const page = dashboardNode(documentRef, 'div', 'learning-system');
  const { tablist } = renderTabs(documentRef, {
    label: 'Learning system views',
    items: VIEWS,
    activeId: state.activeView,
    onActivate: (viewId) => dispatch({ type: 'SET_VIEW', viewId }),
  });
  const workflow = dashboardNode(documentRef, 'section', 'learning-system__workflow');
  workflow.append(dashboardNode(documentRef, 'h2', '', 'Guided workflow'));
  const stepList = dashboardNode(documentRef, 'div', 'learning-system__steps');
  STEPS.forEach((step, index) => {
    const button = dashboardNode(documentRef, 'button', 'learning-system__step');
    button.type = 'button';
    button.dataset.workflowStep = step.id;
    button.setAttribute('aria-current', step.id === state.activeWorkflowStep ? 'step' : 'false');
    button.dataset.completed = String(state.completedStepIds.includes(step.id));
    button.append(
      dashboardNode(documentRef, 'span', '', String(index + 1).padStart(2, '0')),
      dashboardNode(documentRef, 'strong', '', step.label),
    );
    button.addEventListener('click', () => dispatch({ type: 'SET_STEP', stepId: step.id }));
    stepList.append(button);
  });
  const activeIndex = STEPS.findIndex((step) => step.id === state.activeWorkflowStep);
  const cycleComplete = state.completedStepIds.length === STEPS.length;
  const detail = dashboardNode(documentRef, 'div', 'learning-system__step-detail');
  detail.append(
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', cycleComplete ? 'COMPLETE' : 'CURRENT STEP'),
    dashboardNode(documentRef, 'h3', '', STEPS[activeIndex].label),
    dashboardNode(documentRef, 'p', '', STEPS[activeIndex].description),
  );
  const status = dashboardNode(documentRef, 'p', 'learning-system__status', cycleComplete ? 'Cycle complete' : 'Step ' + (activeIndex + 1) + ' of 4');
  status.dataset.workflowStatus = '';
  const actions = dashboardNode(documentRef, 'div', 'learning-system__actions');
  const back = dashboardNode(documentRef, 'button', '', 'Back');
  back.type = 'button';
  back.disabled = activeIndex === 0;
  back.addEventListener('click', () => dispatch({ type: 'BACK' }));
  const next = dashboardNode(documentRef, 'button', '', 'Continue');
  next.type = 'button';
  next.dataset.workflowContinue = '';
  next.disabled = cycleComplete;
  next.addEventListener('click', () => dispatch({ type: 'CONTINUE' }));
  const restart = dashboardNode(documentRef, 'button', '', 'Restart');
  restart.type = 'button';
  restart.dataset.workflowRestart = '';
  restart.addEventListener('click', () => dispatch({ type: 'RESTART' }));
  actions.append(back, next, restart);
  detail.append(status, actions);
  workflow.append(stepList, detail);
  page.append(tablist, renderView(documentRef, state), workflow);
  root.replaceChildren(page);
  live.textContent = cycleComplete ? 'Learning cycle complete.' : STEPS[activeIndex].label + ', step ' + (activeIndex + 1) + ' of 4.';
  return bindTabKeyboard(root.querySelector('[role="tablist"]'), (viewId) => dispatch({ type: 'SET_VIEW', viewId }));
}

export const LEARNING_SYSTEM_REGISTRATION = Object.freeze({
  page: LEARNING_SYSTEM_PAGE,
  createInitialState: createLearningSystemState,
  reducer: reduceLearningSystem,
  renderContent: renderLearningSystemContent,
});
~~~

- [ ] **Step 5: Add Learning System CSS and asset**

Replace src/dashboards/learning-system.css:

~~~css
.learning-system { display: grid; gap: 28px; }
.learning-system__view, .learning-system__workflow { border-top: 3px solid #112a50; padding-top: 24px; }
.learning-system__projects { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 2px solid #112a50; }
.learning-system__project { min-width: 0; padding: 24px; background: #fffdf8; }
.learning-system__project + .learning-system__project { border-left: 2px solid #112a50; }
.learning-system__next { display: block; margin-top: 24px; padding: 20px; border: 2px solid #112a50; background: #f1c84a; }
.learning-system__workflow { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(280px, .75fr); gap: 28px; }
.learning-system__workflow > h2 { grid-column: 1 / -1; }
.learning-system__steps { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.learning-system__step { min-height: 96px; display: grid; justify-items: start; gap: 8px; border: 2px solid #112a50; background: #fffdf8; padding: 18px; text-align: left; }
.learning-system__step[aria-current="step"] { background: #f1c84a; }
.learning-system__step[data-completed="true"] { box-shadow: inset 8px 0 #112a50; }
.learning-system__step-detail { border: 2px solid #112a50; background: #fffdf8; padding: 24px; }
.learning-system__actions { display: flex; flex-wrap: wrap; gap: 8px; }
.learning-system__actions button { min-height: 44px; border: 2px solid #112a50; background: #fffdf8; padding: 10px 16px; }
@media (max-width: 720px) {
  .learning-system__projects, .learning-system__workflow { grid-template-columns: 1fr; }
  .learning-system__project + .learning-system__project { border-left: 0; border-top: 2px solid #112a50; }
  .learning-system__steps { grid-template-columns: 1fr 1fr; }
}
~~~

Create public/assets/learning-placeholders/learning-system-map.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Learning system map</title><desc id="desc">Capture, connect, practice, and reflect linked in a learning cycle.</desc>
  <rect width="1200" height="720" fill="#fff8e8"/><circle cx="600" cy="360" r="225" fill="none" stroke="#112a50" stroke-width="10" stroke-dasharray="260 70"/>
  <g fill="#f1c84a" stroke="#112a50" stroke-width="5"><circle cx="600" cy="135" r="76"/><circle cx="825" cy="360" r="76"/><circle cx="600" cy="585" r="76"/><circle cx="375" cy="360" r="76"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="25" font-weight="700" text-anchor="middle"><text x="600" y="143">CAPTURE</text><text x="825" y="368">CONNECT</text><text x="600" y="593">PRACTICE</text><text x="375" y="368">REFLECT</text></g>
</svg>
~~~

- [ ] **Step 6: Register the page, route, build input, and HTML**

Replace src/dashboards/pages/index.js with:

~~~js
import { LEARNING_SYSTEM_REGISTRATION } from './learning-system.js';

const DASHBOARD_PAGES = new Map([
  [LEARNING_SYSTEM_REGISTRATION.page.routeId, LEARNING_SYSTEM_REGISTRATION],
]);

export function getDashboardPage(routeId) {
  return DASHBOARD_PAGES.get(routeId) ?? null;
}
~~~

Set learning-system route fields:

~~~js
dataModule: 'learning-system',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add Vite input:

~~~js
learningSystem: fileURLToPath(new URL('./dashboards/learning-system/index.html', import.meta.url)),
~~~

Create dashboards/learning-system/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic learning system for capturing, connecting, practicing, and reflecting." />
    <meta property="og:title" content="Learning System — Learning Portfolio" />
    <meta property="og:description" content="A practical four-step learning workflow." />
    <meta property="og:image" content="/assets/learning-placeholders/learning-system-map.svg" />
    <link rel="icon" href="/assets/learning-placeholders/learning-system-map.svg" />
    <title>Learning System — Learning Portfolio</title>
  </head>
  <body data-route-id="learning-system">
    <div id="app"></div>
    <script type="module" src="/src/dashboards/main.js"></script>
  </body>
</html>
~~~

- [ ] **Step 7: Verify and commit**

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Learning System" --workers=1
npm.cmd run build
Test-Path dist/dashboards/learning-system/index.html
git diff --check
git diff --stat
git add src/dashboards/pages/learning-system.js src/dashboards/pages/index.js src/dashboards/learning-system.css dashboards/learning-system/index.html public/assets/learning-placeholders/learning-system-map.svg src/portfolio/route-registry.js vite.config.js tests/unit/dashboard-pages.test.js tests/e2e/dashboards.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Learning System dashboard"
~~~

Expected: 15 new Dashboard Unit tests pass in total, three Learning System E2E tests pass, route remains in-progress, and the build has nine entries.

---


### Task 5: Approve Learning System visuals and activate the route

**Files:**

- Create: tests/visual/dashboards.visual.spec.js
- Create: five Learning System PNG baselines
- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Promotes learning-system to implemented + matched.
- Creates reusable openDashboard(page, routeId, viewport) and five Learning System visual cases.

- [ ] **Step 1: Write the failing route-status assertion**

Add learning-system to the final implemented-route expectation in tests/unit/portfolio-registry.test.js and assert:

~~~js
expect(getPortfolioRoute('learning-system')).toMatchObject({
  dataModule: 'learning-system',
  implementationStatus: 'implemented',
  visualStatus: 'matched',
});
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js
~~~

Expected: FAIL while the route is in-progress / no-baseline.

- [ ] **Step 2: Create the visual test helper and matrix**

Create tests/visual/dashboards.visual.spec.js:

~~~js
import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'Dashboard baselines are approved on Windows Chromium.');

async function openDashboard(page, routeId, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/' + (routeId === 'local-tool-builder' ? 'tools' : 'dashboards') + '/' + (
    routeId === 'personal-learning-dashboard' ? 'personal-learning' : routeId
  ) + '/');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'APP'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Learning'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, font.name + ' should load').toBe(true));
  await page.locator('img').evaluateAll((images) => Promise.all(images.map(async (img) => {
    try { await img.decode(); } catch { /* E2E exposes actual image failures. */ }
  })));
}

test('Learning System default at 1440x900', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('learning-system-default-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System workflow at 1440x900', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 1440, height: 900 });
  await page.locator('[data-workflow-continue]').click();
  await page.locator('[data-workflow-continue]').click();
  await expect(page).toHaveScreenshot('learning-system-workflow-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System default at 1280x720', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('learning-system-default-1280x720.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System default at 390x844', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('learning-system-default-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Learning System workflow at 390x844', async ({ page }) => {
  await openDashboard(page, 'learning-system', { width: 390, height: 844 });
  await page.locator('[data-workflow-step="practice"]').click();
  await expect(page).toHaveScreenshot('learning-system-workflow-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
~~~

- [ ] **Step 3: Capture and inspect five baselines**

~~~powershell
npx.cmd playwright test tests/visual/dashboards.visual.spec.js --grep "Learning System" --update-snapshots --workers=1
~~~

Inspect all five PNGs at native size. Confirm no nested-card effect, tabs and step state are clear, 1280 keeps the primary workflow, mobile rearranges vertically, and no text or control clips.

- [ ] **Step 4: Promote, verify, and commit**

Set learning-system to:

~~~js
dataModule: 'learning-system',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Learning System" --workers=1
npx.cmd playwright test tests/visual/dashboards.visual.spec.js --grep "Learning System" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/visual/dashboards.visual.spec.js tests/visual/dashboards.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "test: approve Learning System dashboard"
~~~

Expected: the route is implemented + matched and all Learning System checks pass.

---


### Task 6: Implement the Local Tool Builder page

**Files:**

- Create: src/dashboards/pages/local-tool-builder.js
- Replace: src/dashboards/local-tool-builder.css
- Create: tools/local-tool-builder/index.html
- Create: public/assets/learning-placeholders/tool-builder-workbench.svg
- Modify: src/dashboards/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Modify: tests/unit/dashboard-pages.test.js
- Modify: tests/e2e/dashboards.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces LOCAL_TOOL_BUILDER_REGISTRATION and getToolPreview(toolId, mode).
- Adds Vite input localToolBuilder and /tools/local-tool-builder/.
- Sets local-tool-builder to in-progress / no-baseline.
- Adds four Unit tests and three E2E tests.

- [ ] **Step 1: Add failing Tool Builder Unit tests**

Extend tests/unit/dashboard-pages.test.js:

~~~js
import {
  LOCAL_TOOL_BUILDER_PAGE,
  createLocalToolBuilderState,
  getToolPreview,
  reduceLocalToolBuilder,
} from '../../src/dashboards/pages/local-tool-builder.js';

describe('Local Tool Builder page', () => {
  it('defines a valid workbench default state', () => {
    expect(validateDashboardPage(LOCAL_TOOL_BUILDER_PAGE, PORTFOLIO_ROUTES)).toEqual([]);
    expect(createLocalToolBuilderState()).toEqual({
      activeTab: 'explore',
      activeCategory: 'all',
      expandedToolId: null,
      selectedToolId: 'brief-builder',
      mode: 'compact',
    });
  });

  it('filters tools and folds a hidden expanded row', () => {
    let state = { ...createLocalToolBuilderState(), expandedToolId: 'brief-builder' };
    state = reduceLocalToolBuilder(state, { type: 'SET_CATEGORY', categoryId: 'research' });
    expect(state.activeCategory).toBe('research');
    expect(state.expandedToolId).toBeNull();
  });

  it('toggles one tool and selects it for configuration', () => {
    let state = createLocalToolBuilderState();
    state = reduceLocalToolBuilder(state, { type: 'TOGGLE_TOOL', toolId: 'decision-log' });
    expect(state.expandedToolId).toBe('decision-log');
    state = reduceLocalToolBuilder(state, { type: 'SELECT_TOOL', toolId: 'decision-log' });
    expect(state).toMatchObject({ selectedToolId: 'decision-log', activeTab: 'configure' });
  });

  it('returns deterministic compact and guided previews', () => {
    expect(getToolPreview('brief-builder', 'compact')).toEqual([
      'Name the user and outcome.',
      'List three constraints.',
      'Write the first review question.',
    ]);
    expect(getToolPreview('brief-builder', 'guided')).toHaveLength(5);
  });
});
~~~

- [ ] **Step 2: Add failing Tool Builder E2E tests**

Append to tests/e2e/dashboards.spec.js:

~~~js
test('opens Local Tool Builder with tabs and all tools', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Local Tool Builder');
  await expect(page.getByRole('tab', { name: 'Explore' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-tool-row]')).toHaveCount(4);
  await expect(page.locator('[data-tool-result-count]')).toHaveText('4 tools');
});

test('filters and expands one Local Tool Builder row', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  await page.getByRole('button', { name: 'Research' }).click();
  await expect(page.locator('[data-tool-row]')).toHaveCount(1);
  await expect(page.locator('[data-tool-result-count]')).toHaveText('1 tool');
  const row = page.locator('[data-tool-row="reading-synthesizer"]');
  await row.locator('[data-accordion-id]').click();
  await expect(row.locator('[data-tool-details]')).toBeVisible();
  await row.locator('[data-accordion-id]').click();
  await expect(row.locator('[data-tool-details]')).toHaveCount(0);
});

test('selects, configures, and previews a local tool deterministically', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  const row = page.locator('[data-tool-row="decision-log"]');
  await row.locator('[data-accordion-id]').click();
  await row.locator('[data-select-tool]').click();
  await expect(page.getByRole('tab', { name: 'Configure' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'Guided' }).click();
  await page.getByRole('tab', { name: 'Preview' }).click();
  await expect(page.locator('[data-preview-title]')).toHaveText('Decision Log · Guided');
  await expect(page.locator('[data-preview-step]')).toHaveCount(5);
  await page.getByRole('tab', { name: 'Explore' }).click();
  await expect(page.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
});
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/dashboard-pages.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Local Tool Builder" --workers=1
~~~

Expected: FAIL because the page module and entry are missing.

- [ ] **Step 3: Implement Tool Builder data, preview, and reducer**

Create src/dashboards/pages/local-tool-builder.js:

~~~js
import { bindTabKeyboard } from '../dashboard-interactions.js';
import {
  dashboardNode,
  renderAccordionButton,
  renderFilterGroup,
  renderTabs,
} from '../dashboard-controls.js';
import { selectSingleFilter, toggleExclusivePanel } from '../dashboard-state.js';

const TABS = Object.freeze([
  Object.freeze({ id: 'explore', label: 'Explore' }),
  Object.freeze({ id: 'configure', label: 'Configure' }),
  Object.freeze({ id: 'preview', label: 'Preview' }),
]);
const CATEGORIES = Object.freeze([
  Object.freeze({ id: 'all', label: 'All' }),
  Object.freeze({ id: 'writing', label: 'Writing' }),
  Object.freeze({ id: 'research', label: 'Research' }),
  Object.freeze({ id: 'planning', label: 'Planning' }),
]);
const TOOLS = Object.freeze([
  Object.freeze({ id: 'brief-builder', title: 'Brief Builder', category: 'writing', summary: 'Shape one outcome and the constraints around it.', inputs: 'Audience, outcome, constraints', output: 'Reviewable one-page brief', bestFor: 'Starting a focused learning artifact' }),
  Object.freeze({ id: 'reading-synthesizer', title: 'Reading Synthesizer', category: 'research', summary: 'Turn several reading notes into one comparison.', inputs: 'Claims, evidence, open questions', output: 'Comparison and next reading path', bestFor: 'Connecting references without writing a summary pile' }),
  Object.freeze({ id: 'decision-log', title: 'Decision Log', category: 'planning', summary: 'Record a choice, evidence, tradeoff, and revisit date.', inputs: 'Decision, options, evidence', output: 'Compact decision record', bestFor: 'Making reversible project choices visible' }),
  Object.freeze({ id: 'practice-planner', title: 'Practice Planner', category: 'planning', summary: 'Convert a broad goal into repeatable small sessions.', inputs: 'Skill, constraint, feedback signal', output: 'Four-session practice sequence', bestFor: 'Moving from reading to deliberate practice' }),
]);

const PREVIEWS = Object.freeze({
  'brief-builder': Object.freeze({
    compact: Object.freeze(['Name the user and outcome.', 'List three constraints.', 'Write the first review question.']),
    guided: Object.freeze(['Name the user.', 'Describe the outcome.', 'List three constraints.', 'Add one concrete example.', 'Write the first review question.']),
  }),
  'reading-synthesizer': Object.freeze({
    compact: Object.freeze(['Name the shared question.', 'Compare two claims.', 'Record the next source.']),
    guided: Object.freeze(['Name the shared question.', 'List each source.', 'Compare two claims.', 'Record disagreement.', 'Choose the next source.']),
  }),
  'decision-log': Object.freeze({
    compact: Object.freeze(['State the decision.', 'Record the strongest evidence.', 'Set a revisit date.']),
    guided: Object.freeze(['State the decision.', 'List considered options.', 'Record evidence.', 'Name the accepted tradeoff.', 'Set a revisit date.']),
  }),
  'practice-planner': Object.freeze({
    compact: Object.freeze(['Choose one skill.', 'Plan four short sessions.', 'Name the feedback signal.']),
    guided: Object.freeze(['Choose one skill.', 'Define a starting sample.', 'Plan four short sessions.', 'Add feedback after each.', 'Schedule a reflection.']),
  }),
});

export const LOCAL_TOOL_BUILDER_PAGE = Object.freeze({
  routeId: 'local-tool-builder',
  eyebrow: 'LOCAL TOOL BUILDER / 02',
  title: 'Local Tool Builder',
  summary: 'A small workbench for choosing a learning tool, understanding its structure, and previewing a deterministic workflow.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/tool-builder-workbench.svg',
    alt: 'Explore, configure, and preview arranged as a local tool workbench',
  }),
  initialState: Object.freeze({
    activeTab: 'explore',
    activeCategory: 'all',
    expandedToolId: null,
    selectedToolId: 'brief-builder',
    mode: 'compact',
  }),
});

export function createLocalToolBuilderState() {
  return {
    activeTab: 'explore',
    activeCategory: 'all',
    expandedToolId: null,
    selectedToolId: 'brief-builder',
    mode: 'compact',
  };
}

export function getToolPreview(toolId, mode) {
  return [...(PREVIEWS[toolId]?.[mode] ?? PREVIEWS['brief-builder'].compact)];
}

export function reduceLocalToolBuilder(state, action) {
  if (action.type === 'SET_TAB' && TABS.some((tab) => tab.id === action.tabId)) {
    return { ...state, activeTab: action.tabId };
  }
  if (action.type === 'SET_CATEGORY') {
    const activeCategory = selectSingleFilter(state.activeCategory, action.categoryId, CATEGORIES.map((item) => item.id));
    const expanded = TOOLS.find((tool) => tool.id === state.expandedToolId);
    return {
      ...state,
      activeCategory,
      expandedToolId: expanded && activeCategory !== 'all' && expanded.category !== activeCategory
        ? null
        : state.expandedToolId,
    };
  }
  if (action.type === 'TOGGLE_TOOL' && TOOLS.some((tool) => tool.id === action.toolId)) {
    return { ...state, expandedToolId: toggleExclusivePanel(state.expandedToolId, action.toolId) };
  }
  if (action.type === 'SELECT_TOOL' && TOOLS.some((tool) => tool.id === action.toolId)) {
    return { ...state, selectedToolId: action.toolId, activeTab: 'configure' };
  }
  if (action.type === 'SET_MODE' && ['compact', 'guided'].includes(action.mode)) {
    return { ...state, mode: action.mode };
  }
  return state;
}
~~~

- [ ] **Step 4: Implement the Tool Builder renderer**

Append to src/dashboards/pages/local-tool-builder.js:

~~~js
function renderExplore(documentRef, state, dispatch) {
  const panel = dashboardNode(documentRef, 'section', 'tool-builder__panel');
  panel.id = 'panel-explore';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-explore');
  panel.append(renderFilterGroup(documentRef, {
    label: 'Tool category',
    items: CATEGORIES,
    activeId: state.activeCategory,
    onSelect: (categoryId) => dispatch({ type: 'SET_CATEGORY', categoryId }),
  }));
  const visible = TOOLS.filter((tool) => state.activeCategory === 'all' || tool.category === state.activeCategory);
  const count = dashboardNode(documentRef, 'p', 'tool-builder__count', visible.length + (visible.length === 1 ? ' tool' : ' tools'));
  count.dataset.toolResultCount = '';
  const list = dashboardNode(documentRef, 'div', 'tool-builder__list');
  visible.forEach((tool) => {
    const row = dashboardNode(documentRef, 'article', 'tool-builder__row');
    row.dataset.toolRow = tool.id;
    const expanded = state.expandedToolId === tool.id;
    row.append(
      dashboardNode(documentRef, 'p', 'dashboard-eyebrow', tool.category),
      dashboardNode(documentRef, 'h3', '', tool.title),
      dashboardNode(documentRef, 'p', '', tool.summary),
      renderAccordionButton(documentRef, {
        id: tool.id,
        label: expanded ? 'Hide details' : 'Show details',
        expanded,
        onToggle: (toolId) => dispatch({ type: 'TOGGLE_TOOL', toolId }),
      }),
    );
    if (expanded) {
      const details = dashboardNode(documentRef, 'div', 'tool-builder__details');
      details.id = 'accordion-panel-' + tool.id;
      details.dataset.toolDetails = '';
      details.setAttribute('role', 'region');
      details.setAttribute('aria-labelledby', 'accordion-control-' + tool.id);
      details.append(
        dashboardNode(documentRef, 'p', '', 'Inputs: ' + tool.inputs),
        dashboardNode(documentRef, 'p', '', 'Output: ' + tool.output),
        dashboardNode(documentRef, 'p', '', 'Best for: ' + tool.bestFor),
      );
      const select = dashboardNode(documentRef, 'button', '', 'Select tool');
      select.type = 'button';
      select.dataset.selectTool = '';
      select.addEventListener('click', () => dispatch({ type: 'SELECT_TOOL', toolId: tool.id }));
      details.append(select);
      row.append(details);
    }
    list.append(row);
  });
  panel.append(count, list);
  return panel;
}

function renderConfigure(documentRef, state, dispatch) {
  const tool = TOOLS.find((item) => item.id === state.selectedToolId) ?? TOOLS[0];
  const panel = dashboardNode(documentRef, 'section', 'tool-builder__panel tool-builder__configure');
  panel.id = 'panel-configure';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-configure');
  panel.append(
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', 'SELECTED TOOL'),
    dashboardNode(documentRef, 'h2', '', tool.title),
    dashboardNode(documentRef, 'p', '', tool.summary),
  );
  const modes = dashboardNode(documentRef, 'div', 'tool-builder__modes');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Preview mode');
  for (const mode of ['compact', 'guided']) {
    const button = dashboardNode(documentRef, 'button', '', mode === 'compact' ? 'Compact' : 'Guided');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.mode === mode));
    button.addEventListener('click', () => dispatch({ type: 'SET_MODE', mode }));
    modes.append(button);
  }
  const preview = dashboardNode(documentRef, 'button', '', 'Open preview');
  preview.type = 'button';
  preview.addEventListener('click', () => dispatch({ type: 'SET_TAB', tabId: 'preview' }));
  panel.append(modes, preview);
  return panel;
}

function renderPreview(documentRef, state, dispatch) {
  const tool = TOOLS.find((item) => item.id === state.selectedToolId) ?? TOOLS[0];
  const panel = dashboardNode(documentRef, 'section', 'tool-builder__panel tool-builder__preview');
  panel.id = 'panel-preview';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-preview');
  const title = dashboardNode(documentRef, 'h2', '', tool.title + ' · ' + (state.mode === 'guided' ? 'Guided' : 'Compact'));
  title.dataset.previewTitle = '';
  const list = dashboardNode(documentRef, 'ol', 'tool-builder__preview-list');
  getToolPreview(tool.id, state.mode).forEach((step) => {
    const item = dashboardNode(documentRef, 'li', '', step);
    item.dataset.previewStep = '';
    list.append(item);
  });
  const back = dashboardNode(documentRef, 'button', '', 'Back to Explore');
  back.type = 'button';
  back.addEventListener('click', () => dispatch({ type: 'SET_TAB', tabId: 'explore' }));
  panel.append(title, list, back);
  return panel;
}

export function renderLocalToolBuilderContent({ root, live, state, dispatch }) {
  const documentRef = root.ownerDocument;
  const page = dashboardNode(documentRef, 'div', 'tool-builder');
  const { tablist } = renderTabs(documentRef, {
    label: 'Tool builder views',
    items: TABS,
    activeId: state.activeTab,
    onActivate: (tabId) => dispatch({ type: 'SET_TAB', tabId }),
  });
  const panel = state.activeTab === 'explore'
    ? renderExplore(documentRef, state, dispatch)
    : state.activeTab === 'configure'
      ? renderConfigure(documentRef, state, dispatch)
      : renderPreview(documentRef, state, dispatch);
  page.append(tablist, panel);
  root.replaceChildren(page);
  live.textContent = state.activeTab === 'explore'
    ? 'Showing ' + root.querySelectorAll('[data-tool-row]').length + ' tools.'
    : 'Opened ' + state.activeTab + ' for ' + state.selectedToolId + '.';
  return bindTabKeyboard(root.querySelector('[role="tablist"]'), (tabId) => dispatch({ type: 'SET_TAB', tabId }));
}

export const LOCAL_TOOL_BUILDER_REGISTRATION = Object.freeze({
  page: LOCAL_TOOL_BUILDER_PAGE,
  createInitialState: createLocalToolBuilderState,
  reducer: reduceLocalToolBuilder,
  renderContent: renderLocalToolBuilderContent,
});
~~~

- [ ] **Step 5: Add Tool Builder CSS, asset, page registration, and entry**

Replace src/dashboards/local-tool-builder.css:

~~~css
.tool-builder { display: grid; gap: 28px; }
.tool-builder__panel { border-top: 3px solid #112a50; padding-top: 24px; }
.tool-builder__count { font-family: "Fira Code Variable", monospace; }
.tool-builder__list { border: 2px solid #112a50; }
.tool-builder__row { display: grid; grid-template-columns: 130px minmax(180px, .7fr) minmax(260px, 1fr) auto; gap: 18px; align-items: center; padding: 20px; background: #fffdf8; }
.tool-builder__row + .tool-builder__row { border-top: 2px solid #112a50; }
.tool-builder__row h3, .tool-builder__row p { margin: 0; }
.tool-builder__details { grid-column: 2 / -1; display: grid; gap: 10px; border-top: 2px solid #112a50; padding-top: 18px; }
.tool-builder__details button, .tool-builder__modes button, .tool-builder__panel > button { min-height: 44px; width: fit-content; border: 2px solid #112a50; background: #f1c84a; padding: 10px 16px; }
.tool-builder__configure, .tool-builder__preview { max-width: 820px; border: 2px solid #112a50; background: #fffdf8; padding: 28px; }
.tool-builder__modes { display: flex; flex-wrap: wrap; gap: 8px; margin: 24px 0; }
.tool-builder__modes button[aria-pressed="true"] { background: #f1c84a; }
.tool-builder__preview-list { display: grid; gap: 12px; padding-left: 28px; }
@media (max-width: 720px) {
  .tool-builder__row { grid-template-columns: 1fr; }
  .tool-builder__details { grid-column: 1; }
  .tool-builder__configure, .tool-builder__preview { padding: 20px; }
}
~~~

Create public/assets/learning-placeholders/tool-builder-workbench.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Local tool workbench</title><desc id="desc">Explore, configure, and preview arranged as three connected workbench areas.</desc>
  <rect width="1200" height="720" fill="#112a50"/>
  <g fill="#fffdf8" stroke="#f1c84a" stroke-width="6"><rect x="70" y="100" width="310" height="520" rx="24"/><rect x="445" y="100" width="310" height="520" rx="24"/><rect x="820" y="100" width="310" height="520" rx="24"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="30" font-weight="700" text-anchor="middle"><text x="225" y="170">EXPLORE</text><text x="600" y="170">CONFIGURE</text><text x="975" y="170">PREVIEW</text></g>
  <g fill="#f1c84a"><rect x="120" y="230" width="210" height="70" rx="12"/><rect x="120" y="330" width="210" height="70" rx="12"/><circle cx="600" cy="300" r="78"/><rect x="520" y="430" width="160" height="56" rx="12"/><rect x="875" y="230" width="200" height="260" rx="16"/></g>
</svg>
~~~

Modify src/dashboards/pages/index.js:

~~~js
import { LEARNING_SYSTEM_REGISTRATION } from './learning-system.js';
import { LOCAL_TOOL_BUILDER_REGISTRATION } from './local-tool-builder.js';

const DASHBOARD_PAGES = new Map([
  [LEARNING_SYSTEM_REGISTRATION.page.routeId, LEARNING_SYSTEM_REGISTRATION],
  [LOCAL_TOOL_BUILDER_REGISTRATION.page.routeId, LOCAL_TOOL_BUILDER_REGISTRATION],
]);
~~~

Set local-tool-builder to:

~~~js
dataModule: 'local-tool-builder',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add:

~~~js
localToolBuilder: fileURLToPath(new URL('./tools/local-tool-builder/index.html', import.meta.url)),
~~~

Create tools/local-tool-builder/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic local tool workbench for exploring, configuring, and previewing learning workflows." />
    <meta property="og:title" content="Local Tool Builder — Learning Portfolio" />
    <meta property="og:description" content="Explore four local learning tools and preview deterministic workflows." />
    <meta property="og:image" content="/assets/learning-placeholders/tool-builder-workbench.svg" />
    <link rel="icon" href="/assets/learning-placeholders/tool-builder-workbench.svg" />
    <title>Local Tool Builder — Learning Portfolio</title>
  </head>
  <body data-route-id="local-tool-builder">
    <div id="app"></div>
    <script type="module" src="/src/dashboards/main.js"></script>
  </body>
</html>
~~~

- [ ] **Step 6: Verify and commit**

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Local Tool Builder" --workers=1
npm.cmd run build
Test-Path dist/tools/local-tool-builder/index.html
git diff --check
git diff --stat
git add src/dashboards/pages/local-tool-builder.js src/dashboards/pages/index.js src/dashboards/local-tool-builder.css tools/local-tool-builder/index.html public/assets/learning-placeholders/tool-builder-workbench.svg src/portfolio/route-registry.js vite.config.js tests/unit/dashboard-pages.test.js tests/e2e/dashboards.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Local Tool Builder dashboard"
~~~

Expected: 19 new Dashboard Unit tests and six Dashboard E2E tests pass; build has ten entries.

---


### Task 7: Approve Local Tool Builder visuals and activate the route

**Files:**

- Modify: tests/visual/dashboards.visual.spec.js
- Create: five Local Tool Builder PNG baselines
- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Promotes local-tool-builder to implemented + matched.

- [ ] **Step 1: Write the failing status assertion**

Add and run:

~~~js
expect(getPortfolioRoute('local-tool-builder')).toMatchObject({
  dataModule: 'local-tool-builder',
  implementationStatus: 'implemented',
  visualStatus: 'matched',
});
~~~

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js
~~~

Expected: FAIL while Local Tool Builder is in-progress.

- [ ] **Step 2: Add five visual cases**

Append to tests/visual/dashboards.visual.spec.js:

~~~js
test('Local Tool Builder default at 1440x900', async ({ page }) => {
  await openDashboard(page, 'local-tool-builder', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('local-tool-builder-default-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Local Tool Builder filtered at 1440x900', async ({ page }) => {
  await openDashboard(page, 'local-tool-builder', { width: 1440, height: 900 });
  await page.getByRole('button', { name: 'Planning' }).click();
  await page.locator('[data-tool-row="decision-log"] [data-accordion-id]').click();
  await expect(page).toHaveScreenshot('local-tool-builder-filtered-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Local Tool Builder default at 1280x720', async ({ page }) => {
  await openDashboard(page, 'local-tool-builder', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('local-tool-builder-default-1280x720.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Local Tool Builder default at 390x844', async ({ page }) => {
  await openDashboard(page, 'local-tool-builder', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('local-tool-builder-default-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Local Tool Builder preview at 390x844', async ({ page }) => {
  await openDashboard(page, 'local-tool-builder', { width: 390, height: 844 });
  const row = page.locator('[data-tool-row="brief-builder"]');
  await row.locator('[data-accordion-id]').click();
  await row.locator('[data-select-tool]').click();
  await page.getByRole('button', { name: 'Guided' }).click();
  await page.getByRole('tab', { name: 'Preview' }).click();
  await expect(page).toHaveScreenshot('local-tool-builder-preview-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
~~~

- [ ] **Step 3: Capture, inspect, promote, and commit**

~~~powershell
npx.cmd playwright test tests/visual/dashboards.visual.spec.js --grep "Local Tool Builder" --update-snapshots --workers=1
~~~

Inspect all five PNGs. Set local-tool-builder to:

~~~js
dataModule: 'local-tool-builder',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Regenerate inventory, then run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Local Tool Builder" --workers=1
npx.cmd playwright test tests/visual/dashboards.visual.spec.js --grep "Local Tool Builder" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/visual/dashboards.visual.spec.js tests/visual/dashboards.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "test: approve Local Tool Builder dashboard"
~~~

Expected: Local Tool Builder is implemented + matched; filter, accordion, configuration, and preview states remain green.

---


### Task 8: Implement the Personal Learning Dashboard page

**Files:**

- Create: src/dashboards/pages/personal-learning-dashboard.js
- Replace: src/dashboards/personal-learning-dashboard.css
- Create: dashboards/personal-learning/index.html
- Create: public/assets/learning-placeholders/personal-learning-board.svg
- Modify: src/dashboards/pages/index.js
- Modify: src/portfolio/route-registry.js
- Modify: vite.config.js
- Modify: tests/unit/dashboard-pages.test.js
- Modify: tests/e2e/dashboards.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Produces PERSONAL_LEARNING_DASHBOARD_REGISTRATION and getVisibleProjects(state).
- Adds Vite input personalLearningDashboard and /dashboards/personal-learning/.
- Sets personal-learning-dashboard to in-progress / no-baseline.
- Adds three Unit tests and three E2E tests, reaching 22 new Unit and nine new Dashboard E2E tests.

- [ ] **Step 1: Add failing Personal Dashboard Unit tests**

Extend tests/unit/dashboard-pages.test.js:

~~~js
import {
  PERSONAL_LEARNING_DASHBOARD_PAGE,
  createPersonalLearningState,
  getVisibleProjects,
  reducePersonalLearning,
} from '../../src/dashboards/pages/personal-learning-dashboard.js';
import { getDashboardPage } from '../../src/dashboards/pages/index.js';

describe('Personal Learning Dashboard page', () => {
  it('defines a valid projects-first default state', () => {
    expect(validateDashboardPage(PERSONAL_LEARNING_DASHBOARD_PAGE, PORTFOLIO_ROUTES)).toEqual([]);
    expect(createPersonalLearningState()).toEqual({
      activeTab: 'projects',
      statusFilter: 'all',
      topicFilter: 'all',
      viewMode: 'grid',
    });
    expect(getVisibleProjects(createPersonalLearningState())).toHaveLength(6);
    expect(['learning-system', 'local-tool-builder', 'personal-learning-dashboard']
      .map((routeId) => getDashboardPage(routeId)?.page.routeId))
      .toEqual(['learning-system', 'local-tool-builder', 'personal-learning-dashboard']);
    expect(getDashboardPage('missing')).toBeNull();
  });

  it('combines status and topic filters and clears them', () => {
    let state = createPersonalLearningState();
    state = reducePersonalLearning(state, { type: 'SET_STATUS', status: 'paused' });
    state = reducePersonalLearning(state, { type: 'SET_TOPIC', topic: 'engineering' });
    expect(getVisibleProjects(state)).toEqual([]);
    state = reducePersonalLearning(state, { type: 'CLEAR_FILTERS' });
    expect(getVisibleProjects(state)).toHaveLength(6);
  });

  it('preserves filters and view mode across tab changes', () => {
    let state = createPersonalLearningState();
    state = reducePersonalLearning(state, { type: 'SET_STATUS', status: 'active' });
    state = reducePersonalLearning(state, { type: 'SET_VIEW_MODE', mode: 'list' });
    state = reducePersonalLearning(state, { type: 'SET_TAB', tabId: 'notes' });
    expect(state).toMatchObject({
      activeTab: 'notes',
      statusFilter: 'active',
      viewMode: 'list',
    });
  });
});
~~~

- [ ] **Step 2: Add failing Personal Dashboard E2E tests**

Append to tests/e2e/dashboards.spec.js:

~~~js
test('opens Personal Learning Dashboard with six project cards', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal Learning Dashboard');
  await expect(page.getByRole('tab', { name: 'Projects' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-project-item]')).toHaveCount(6);
  await expect(page.locator('[data-project-count]')).toHaveText('6 projects');
});

test('combines Personal Dashboard filters and preserves them in list view', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await page.getByRole('button', { name: 'Active', exact: true }).click();
  await page.getByRole('button', { name: 'Writing', exact: true }).click();
  await expect(page.locator('[data-project-item]')).toHaveCount(1);
  await page.getByRole('button', { name: 'List' }).click();
  await expect(page.locator('[data-project-list][data-view-mode="list"]')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Active', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Writing', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('shows and clears a recoverable empty state', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await page.getByRole('button', { name: 'Paused', exact: true }).click();
  await page.getByRole('button', { name: 'Engineering', exact: true }).click();
  await expect(page.locator('[data-project-empty]')).toBeVisible();
  await page.locator('[data-clear-project-filters]').click();
  await expect(page.locator('[data-project-item]')).toHaveCount(6);
  await page.getByRole('tab', { name: 'Notes' }).click();
  await expect(page.locator('[role="tabpanel"]')).toContainText('Design notes');
  await page.getByRole('tab', { name: 'Projects' }).click();
  await expect(page.getByRole('button', { name: 'Grid' })).toHaveAttribute('aria-pressed', 'true');
});
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/dashboard-pages.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Personal Learning Dashboard|Personal Dashboard" --workers=1
~~~

Expected: FAIL because the module and entry are missing.

- [ ] **Step 3: Implement Personal Dashboard data and reducer**

Create src/dashboards/pages/personal-learning-dashboard.js:

~~~js
import { bindTabKeyboard } from '../dashboard-interactions.js';
import {
  dashboardNode,
  renderFilterGroup,
  renderTabs,
  renderViewToggle,
} from '../dashboard-controls.js';
import {
  filterDashboardItems,
  normalizeViewMode,
  selectSingleFilter,
} from '../dashboard-state.js';

const TABS = Object.freeze([
  Object.freeze({ id: 'projects', label: 'Projects' }),
  Object.freeze({ id: 'notes', label: 'Notes' }),
  Object.freeze({ id: 'review', label: 'Review' }),
]);
const STATUSES = Object.freeze([
  Object.freeze({ id: 'all', label: 'All status' }),
  Object.freeze({ id: 'active', label: 'Active' }),
  Object.freeze({ id: 'paused', label: 'Paused' }),
  Object.freeze({ id: 'complete', label: 'Complete' }),
]);
const TOPICS = Object.freeze([
  Object.freeze({ id: 'all', label: 'All topics' }),
  Object.freeze({ id: 'design', label: 'Design' }),
  Object.freeze({ id: 'engineering', label: 'Engineering' }),
  Object.freeze({ id: 'writing', label: 'Writing' }),
]);
const PROJECTS = Object.freeze([
  Object.freeze({ id: 'interface-navigation', title: 'Interface Navigation Study', summary: 'Compare two small-screen navigation patterns.', nextAction: 'Review keyboard order.', progress: 70, updatedLabel: 'today', status: 'active', topic: 'design' }),
  Object.freeze({ id: 'release-checklist', title: 'Release Checklist Lab', summary: 'Turn deployment notes into a reusable verification path.', nextAction: 'Run the rollback exercise.', progress: 45, updatedLabel: 'yesterday', status: 'active', topic: 'engineering' }),
  Object.freeze({ id: 'weekly-field-note', title: 'Weekly Field Note', summary: 'Publish one precise observation from current practice.', nextAction: 'Choose the strongest example.', progress: 55, updatedLabel: '2 days ago', status: 'active', topic: 'writing' }),
  Object.freeze({ id: 'layout-archive', title: 'Layout Archive', summary: 'Record useful layout decisions from previous studies.', nextAction: 'Resume after the current interface test.', progress: 30, updatedLabel: '1 week ago', status: 'paused', topic: 'design' }),
  Object.freeze({ id: 'data-shape-notes', title: 'Data Shape Notes', summary: 'Collect examples of small, testable data contracts.', nextAction: 'Write the final comparison.', progress: 100, updatedLabel: 'last week', status: 'complete', topic: 'engineering' }),
  Object.freeze({ id: 'editing-routine', title: 'Editing Routine', summary: 'Practice removing a second argument from short drafts.', nextAction: 'Reuse the checklist in the next article.', progress: 100, updatedLabel: 'last month', status: 'complete', topic: 'writing' }),
]);

export const PERSONAL_LEARNING_DASHBOARD_PAGE = Object.freeze({
  routeId: 'personal-learning-dashboard',
  eyebrow: 'PERSONAL LEARNING / 03',
  title: 'Personal Learning Dashboard',
  summary: 'A grounded view of current projects, connected notes, and questions for the next review.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/personal-learning-board.svg',
    alt: 'Projects, notes, and review arranged on a personal learning board',
  }),
  initialState: Object.freeze({
    activeTab: 'projects',
    statusFilter: 'all',
    topicFilter: 'all',
    viewMode: 'grid',
  }),
});

export function createPersonalLearningState() {
  return { activeTab: 'projects', statusFilter: 'all', topicFilter: 'all', viewMode: 'grid' };
}

export function getVisibleProjects(state) {
  return filterDashboardItems(PROJECTS, {
    status: state.statusFilter,
    topic: state.topicFilter,
  });
}

export function reducePersonalLearning(state, action) {
  if (action.type === 'SET_TAB' && TABS.some((tab) => tab.id === action.tabId)) {
    return { ...state, activeTab: action.tabId };
  }
  if (action.type === 'SET_STATUS') {
    return { ...state, statusFilter: selectSingleFilter(state.statusFilter, action.status, STATUSES.map((item) => item.id)) };
  }
  if (action.type === 'SET_TOPIC') {
    return { ...state, topicFilter: selectSingleFilter(state.topicFilter, action.topic, TOPICS.map((item) => item.id)) };
  }
  if (action.type === 'SET_VIEW_MODE') {
    return { ...state, viewMode: normalizeViewMode(action.mode) };
  }
  if (action.type === 'CLEAR_FILTERS') {
    return { ...state, statusFilter: 'all', topicFilter: 'all' };
  }
  return state;
}
~~~

- [ ] **Step 4: Implement Personal Dashboard rendering**

Append to src/dashboards/pages/personal-learning-dashboard.js:

~~~js
function renderProjects(documentRef, state, dispatch) {
  const panel = dashboardNode(documentRef, 'section', 'personal-dashboard__panel');
  panel.id = 'panel-projects';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-projects');
  const controls = dashboardNode(documentRef, 'div', 'personal-dashboard__controls');
  controls.append(
    renderFilterGroup(documentRef, {
      label: 'Project status',
      items: STATUSES,
      activeId: state.statusFilter,
      onSelect: (status) => dispatch({ type: 'SET_STATUS', status }),
    }),
    renderFilterGroup(documentRef, {
      label: 'Project topic',
      items: TOPICS,
      activeId: state.topicFilter,
      onSelect: (topic) => dispatch({ type: 'SET_TOPIC', topic }),
    }),
    renderViewToggle(documentRef, {
      activeMode: state.viewMode,
      onSelect: (mode) => dispatch({ type: 'SET_VIEW_MODE', mode }),
    }),
  );
  const projects = getVisibleProjects(state);
  const count = dashboardNode(documentRef, 'p', 'personal-dashboard__count', projects.length + (projects.length === 1 ? ' project' : ' projects'));
  count.dataset.projectCount = '';
  panel.append(controls, count);
  if (projects.length === 0) {
    const empty = dashboardNode(documentRef, 'div', 'dashboard-empty');
    empty.dataset.projectEmpty = '';
    empty.append(
      dashboardNode(documentRef, 'h2', '', 'No projects match'),
      dashboardNode(documentRef, 'p', '', 'Clear the current filters to return to the complete project list.'),
    );
    const clear = dashboardNode(documentRef, 'button', '', 'Clear filters');
    clear.type = 'button';
    clear.dataset.clearProjectFilters = '';
    clear.addEventListener('click', () => dispatch({ type: 'CLEAR_FILTERS' }));
    empty.append(clear);
    panel.append(empty);
    return panel;
  }
  const list = dashboardNode(documentRef, 'div', 'personal-dashboard__projects');
  list.dataset.projectList = '';
  list.dataset.viewMode = state.viewMode;
  projects.forEach((project) => {
    const article = dashboardNode(documentRef, 'article', 'personal-dashboard__project');
    article.dataset.projectItem = project.id;
    article.append(
      dashboardNode(documentRef, 'p', 'dashboard-eyebrow', project.topic + ' · ' + project.status),
      dashboardNode(documentRef, 'h3', '', project.title),
      dashboardNode(documentRef, 'p', '', project.summary),
      dashboardNode(documentRef, 'p', 'personal-dashboard__next', 'Next: ' + project.nextAction),
      dashboardNode(documentRef, 'span', 'personal-dashboard__updated', project.progress + '% · ' + project.updatedLabel),
    );
    list.append(article);
  });
  panel.append(list);
  return panel;
}

function renderNotes(documentRef) {
  const panel = dashboardNode(documentRef, 'section', 'personal-dashboard__panel personal-dashboard__notes');
  panel.id = 'panel-notes';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-notes');
  for (const [title, text] of [
    ['Design notes', 'Navigation hierarchy, focus order, and responsive composition.'],
    ['Engineering notes', 'Data contracts, release checks, and observable state changes.'],
    ['Writing notes', 'Useful promises, concrete examples, and revision questions.'],
  ]) {
    const article = dashboardNode(documentRef, 'article', '');
    article.append(dashboardNode(documentRef, 'h2', '', title), dashboardNode(documentRef, 'p', '', text));
    panel.append(article);
  }
  return panel;
}

function renderReview(documentRef) {
  const panel = dashboardNode(documentRef, 'section', 'personal-dashboard__panel personal-dashboard__review');
  panel.id = 'panel-review';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-review');
  panel.append(
    dashboardNode(documentRef, 'h2', '', 'Review the actual work'),
    dashboardNode(documentRef, 'p', '', 'Completed: Data Shape Notes and Editing Routine.'),
    dashboardNode(documentRef, 'p', '', 'Blocked: Layout Archive is paused while the navigation study is active.'),
    dashboardNode(documentRef, 'p', '', 'Next question: Which practice produced evidence worth reusing?'),
  );
  return panel;
}

export function renderPersonalLearningContent({ root, live, state, dispatch }) {
  const documentRef = root.ownerDocument;
  const page = dashboardNode(documentRef, 'div', 'personal-dashboard');
  const { tablist } = renderTabs(documentRef, {
    label: 'Personal learning views',
    items: TABS,
    activeId: state.activeTab,
    onActivate: (tabId) => dispatch({ type: 'SET_TAB', tabId }),
  });
  const panel = state.activeTab === 'projects'
    ? renderProjects(documentRef, state, dispatch)
    : state.activeTab === 'notes'
      ? renderNotes(documentRef)
      : renderReview(documentRef);
  page.append(tablist, panel);
  root.replaceChildren(page);
  live.textContent = state.activeTab === 'projects'
    ? getVisibleProjects(state).length + ' projects, ' + state.viewMode + ' view.'
    : state.activeTab + ' view opened.';
  return bindTabKeyboard(root.querySelector('[role="tablist"]'), (tabId) => dispatch({ type: 'SET_TAB', tabId }));
}

export const PERSONAL_LEARNING_DASHBOARD_REGISTRATION = Object.freeze({
  page: PERSONAL_LEARNING_DASHBOARD_PAGE,
  createInitialState: createPersonalLearningState,
  reducer: reducePersonalLearning,
  renderContent: renderPersonalLearningContent,
});
~~~

- [ ] **Step 5: Add CSS, asset, registration, and entry**

Replace src/dashboards/personal-learning-dashboard.css:

~~~css
.personal-dashboard { display: grid; gap: 28px; }
.personal-dashboard__panel { border-top: 3px solid #112a50; padding-top: 24px; }
.personal-dashboard__controls { display: grid; grid-template-columns: 1fr 1fr auto; gap: 20px; align-items: end; }
.personal-dashboard__count { font-family: "Fira Code Variable", monospace; }
.personal-dashboard__projects { border: 2px solid #112a50; }
.personal-dashboard__projects[data-view-mode="grid"] { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
.personal-dashboard__project { min-width: 0; padding: 22px; background: #fffdf8; border: 1px solid #112a50; }
.personal-dashboard__projects[data-view-mode="list"] .personal-dashboard__project { display: grid; grid-template-columns: 150px minmax(180px, .7fr) minmax(260px, 1fr) 160px; gap: 18px; align-items: start; }
.personal-dashboard__project h3, .personal-dashboard__project p { margin-top: 0; }
.personal-dashboard__next { font-weight: 700; }
.personal-dashboard__updated { font-family: "Fira Code Variable", monospace; }
.personal-dashboard__notes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border: 2px solid #112a50; }
.personal-dashboard__notes article { padding: 24px; background: #fffdf8; }
.personal-dashboard__notes article + article { border-left: 2px solid #112a50; }
.personal-dashboard__review { max-width: 820px; display: grid; gap: 14px; }
.dashboard-empty button { min-height: 44px; border: 2px solid #112a50; background: #f1c84a; padding: 10px 16px; }
@media (max-width: 900px) {
  .personal-dashboard__controls { grid-template-columns: 1fr; }
  .personal-dashboard__projects[data-view-mode="grid"] { grid-template-columns: 1fr 1fr; }
  .personal-dashboard__projects[data-view-mode="list"] .personal-dashboard__project { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 720px) {
  .personal-dashboard__projects[data-view-mode="grid"], .personal-dashboard__projects[data-view-mode="list"] .personal-dashboard__project, .personal-dashboard__notes { grid-template-columns: 1fr; }
  .personal-dashboard__notes article + article { border-left: 0; border-top: 2px solid #112a50; }
}
~~~

Create public/assets/learning-placeholders/personal-learning-board.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Personal learning board</title><desc id="desc">Projects, notes, and review arranged as three connected learning areas.</desc>
  <rect width="1200" height="720" fill="#fff8e8"/>
  <g fill="#fffdf8" stroke="#112a50" stroke-width="6"><rect x="80" y="100" width="650" height="520" rx="24"/><rect x="790" y="100" width="330" height="240" rx="24"/><rect x="790" y="380" width="330" height="240" rx="24"/></g>
  <g fill="#f1c84a"><rect x="130" y="190" width="160" height="130" rx="14"/><rect x="325" y="190" width="160" height="130" rx="14"/><rect x="520" y="190" width="160" height="130" rx="14"/><rect x="130" y="370" width="260" height="150" rx="14"/><rect x="430" y="370" width="250" height="150" rx="14"/><rect x="840" y="175" width="230" height="90" rx="14"/><rect x="840" y="455" width="230" height="90" rx="14"/></g>
  <g fill="#112a50" font-family="ui-monospace,monospace" font-size="28" font-weight="700"><text x="120" y="155">PROJECTS</text><text x="830" y="155">NOTES</text><text x="830" y="435">REVIEW</text></g>
</svg>
~~~

Modify pages/index.js to import:

~~~js
import { PERSONAL_LEARNING_DASHBOARD_REGISTRATION } from './personal-learning-dashboard.js';
~~~

and add:

~~~js
[PERSONAL_LEARNING_DASHBOARD_REGISTRATION.page.routeId, PERSONAL_LEARNING_DASHBOARD_REGISTRATION],
~~~

Set personal-learning-dashboard to:

~~~js
dataModule: 'personal-learning-dashboard',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
~~~

Add:

~~~js
personalLearningDashboard: fileURLToPath(new URL('./dashboards/personal-learning/index.html', import.meta.url)),
~~~

Create dashboards/personal-learning/index.html:

~~~html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic personal learning dashboard for projects, notes, and review." />
    <meta property="og:title" content="Personal Learning Dashboard — Learning Portfolio" />
    <meta property="og:description" content="Browse six learning projects with filters and grid or list views." />
    <meta property="og:image" content="/assets/learning-placeholders/personal-learning-board.svg" />
    <link rel="icon" href="/assets/learning-placeholders/personal-learning-board.svg" />
    <title>Personal Learning Dashboard — Learning Portfolio</title>
  </head>
  <body data-route-id="personal-learning-dashboard">
    <div id="app"></div>
    <script type="module" src="/src/dashboards/main.js"></script>
  </body>
</html>
~~~

- [ ] **Step 6: Verify and commit**

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js --grep "Personal Learning Dashboard|Personal Dashboard" --workers=1
npm.cmd run build
Test-Path dist/dashboards/personal-learning/index.html
git diff --check
git diff --stat
git add src/dashboards/pages/personal-learning-dashboard.js src/dashboards/pages/index.js src/dashboards/personal-learning-dashboard.css dashboards/personal-learning/index.html public/assets/learning-placeholders/personal-learning-board.svg src/portfolio/route-registry.js vite.config.js tests/unit/dashboard-pages.test.js tests/e2e/dashboards.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: add Personal Learning Dashboard"
~~~

Expected: all 22 new Dashboard Unit tests and nine Dashboard E2E tests pass; build has eleven entries.

---


### Task 9: Approve Personal Dashboard visuals and activate all Works links

**Files:**

- Modify: tests/visual/dashboards.visual.spec.js
- Create: five Personal Learning Dashboard PNG baselines
- Replace: four Works PNG baselines under tests/visual/home.visual.spec.js-snapshots/
- Modify: src/portfolio/route-registry.js
- Modify: tests/unit/portfolio-registry.test.js
- Modify: tests/unit/works-data.test.js
- Modify: tests/e2e/works.spec.js
- Regenerate: docs/learning/internal-route-inventory.md

**Interfaces:**

- Promotes personal-learning-dashboard to implemented + matched.
- Confirms all three Dashboard routes and Works items are active.
- Reapproves Works after learning-system, tool-builder, and learning-dashboard become links.

- [ ] **Step 1: Write failing final route and Works assertions**

The final Dashboard route expectation must be:

~~~js
for (const id of ['learning-system', 'local-tool-builder', 'personal-learning-dashboard']) {
  expect(getPortfolioRoute(id)).toMatchObject({
    dataModule: id,
    implementationStatus: 'implemented',
    visualStatus: 'matched',
  });
}
~~~

Extend the existing implemented-internal Works Unit test with:

~~~js
for (const [routeId, href] of [
  ['learning-system', '/dashboards/learning-system/'],
  ['local-tool-builder', '/tools/local-tool-builder/'],
  ['personal-learning-dashboard', '/dashboards/personal-learning/'],
]) {
  expect(resolveWorksItem(
    { id: routeId, title: routeId, icon: 'AP', kind: 'internal', routeId },
    PORTFOLIO_ROUTES,
  )).toMatchObject({ interactive: true, href, kind: 'internal' });
}
~~~

Extend Works E2E:

~~~js
await expect(page.locator('[data-work-item="learning-system"]'))
  .toHaveAttribute('href', '/dashboards/learning-system/');
await expect(page.locator('[data-work-item="tool-builder"]'))
  .toHaveAttribute('href', '/tools/local-tool-builder/');
await expect(page.locator('[data-work-item="learning-dashboard"]'))
  .toHaveAttribute('href', '/dashboards/personal-learning/');
~~~

Run:

~~~powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/works.spec.js --grep "link semantics" --workers=1
~~~

Expected: FAIL until Personal Learning Dashboard is promoted; Works link assertions reflect the final desired state.

- [ ] **Step 2: Add five Personal Dashboard visual cases**

Append:

~~~js
test('Personal Learning Dashboard default at 1440x900', async ({ page }) => {
  await openDashboard(page, 'personal-learning-dashboard', { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('personal-learning-dashboard-default-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Personal Learning Dashboard list filtered at 1440x900', async ({ page }) => {
  await openDashboard(page, 'personal-learning-dashboard', { width: 1440, height: 900 });
  await page.getByRole('button', { name: 'Active', exact: true }).click();
  await page.getByRole('button', { name: 'Writing', exact: true }).click();
  await page.getByRole('button', { name: 'List' }).click();
  await expect(page).toHaveScreenshot('personal-learning-dashboard-list-filtered-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Personal Learning Dashboard default at 1280x720', async ({ page }) => {
  await openDashboard(page, 'personal-learning-dashboard', { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('personal-learning-dashboard-default-1280x720.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Personal Learning Dashboard default at 390x844', async ({ page }) => {
  await openDashboard(page, 'personal-learning-dashboard', { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('personal-learning-dashboard-default-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
test('Personal Learning Dashboard empty at 390x844', async ({ page }) => {
  await openDashboard(page, 'personal-learning-dashboard', { width: 390, height: 844 });
  await page.getByRole('button', { name: 'Paused', exact: true }).click();
  await page.getByRole('button', { name: 'Engineering', exact: true }).click();
  await expect(page).toHaveScreenshot('personal-learning-dashboard-empty-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
~~~

- [ ] **Step 3: Capture and inspect Personal Dashboard and Works visuals**

~~~powershell
npx.cmd playwright test tests/visual/dashboards.visual.spec.js --grep "Personal Learning Dashboard" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --update-snapshots --workers=1
~~~

Inspect all nine affected PNGs. Confirm grid/list are visibly distinct, filters are legible, empty recovery is above the mobile fold, three Works entries are active, and the focused Works item remains obvious.

- [ ] **Step 4: Promote, verify, and commit**

Set personal-learning-dashboard to:

~~~js
dataModule: 'personal-learning-dashboard',
implementationStatus: 'implemented',
visualStatus: 'matched',
~~~

Run:

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js tests/e2e/works.spec.js --grep "Personal|link semantics" --workers=1
npx.cmd playwright test tests/visual/dashboards.visual.spec.js tests/visual/home.visual.spec.js --grep "Personal Learning Dashboard|Works" --workers=1
git diff --check
git diff --stat
git add src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/works.spec.js tests/visual/dashboards.visual.spec.js tests/visual/dashboards.visual.spec.js-snapshots tests/visual/home.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "test: approve portfolio dashboards"
~~~

Expected: all three Dashboard routes are implemented + matched, all three Works items are real links, and 15 Dashboard visual cases pass.

---

### Task 10: Complete cross-page gates and write Verification evidence

**Files:**

- Modify: tests/e2e/entries.spec.js
- Modify: tests/e2e/dashboards.spec.js
- Create: docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md
- Modify: CLAUDE.md
- Regenerate: AGENTS.md through scripts/sync-agent-rules.ps1
- Verify only: all product and test files changed in Tasks 1–9

**Interfaces:**

- Adds three entry E2E tests, one browser-Back test, one cross-page keyboard test, and nine responsive tests.
- Produces the Verification commit consumed by the Monitor.
- Does not edit the Monitor, merge the child branch, create S4-B5A documents, or delete the worktree.

- [ ] **Step 1: Add three real-entry E2E cases**

Append to tests/e2e/entries.spec.js:

~~~js
test('keeps Learning System available at its nested entry', async ({ page }) => {
  await page.goto('/dashboards/learning-system/');
  await expect(page).toHaveTitle('Learning System — Learning Portfolio');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});

test('keeps Local Tool Builder available at its nested entry', async ({ page }) => {
  await page.goto('/tools/local-tool-builder/');
  await expect(page).toHaveTitle('Local Tool Builder — Learning Portfolio');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});

test('keeps Personal Learning Dashboard available at its nested entry', async ({ page }) => {
  await page.goto('/dashboards/personal-learning/');
  await expect(page).toHaveTitle('Personal Learning Dashboard — Learning Portfolio');
  await expect(page.getByTestId('dashboard-page')).toBeVisible();
});
~~~

- [ ] **Step 2: Add browser Back and cross-page keyboard coverage**

Append to tests/e2e/dashboards.spec.js:

~~~js
test('opens every Dashboard from Works and preserves browser Back', async ({ page }) => {
  for (const item of [
    ['learning-system', /\/dashboards\/learning-system\/$/],
    ['tool-builder', /\/tools\/local-tool-builder\/$/],
    ['learning-dashboard', /\/dashboards\/personal-learning\/$/],
  ]) {
    await page.goto('/works.html');
    await page.locator('[data-work-item="' + item[0] + '"]').click();
    await expect(page).toHaveURL(item[1]);
    await page.goBack();
    await expect(page).toHaveURL(/\/works\.html$/);
    await expect(page.getByTestId('works-page')).toBeVisible();
  }
});

test('keeps every Dashboard tablist keyboard operable', async ({ page }) => {
  for (const entry of [
    ['/dashboards/learning-system/', 'Review'],
    ['/tools/local-tool-builder/', 'Preview'],
    ['/dashboards/personal-learning/', 'Review'],
  ]) {
    await page.goto(entry[0]);
    const active = page.locator('[role="tab"][aria-selected="true"]');
    await active.press('End');
    await expect(page.getByRole('tab', { name: entry[1] })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { name: entry[1] })).toBeFocused();
  }
});
~~~

- [ ] **Step 3: Add the three-page responsive matrix**

Append:

~~~js
const DASHBOARD_RESPONSIVE_CASES = [
  { id: 'learning-system', path: '/dashboards/learning-system/', control: '[data-tab-id="projects"]' },
  { id: 'local-tool-builder', path: '/tools/local-tool-builder/', control: '[data-filter-id="research"]' },
  { id: 'personal-learning-dashboard', path: '/dashboards/personal-learning/', control: '[data-view-mode="list"]' },
];

for (const dashboard of DASHBOARD_RESPONSIVE_CASES) {
  for (const viewport of [
    { name: '1440x900', width: 1440, height: 900 },
    { name: '1280x720', width: 1280, height: 720 },
    { name: '390x844', width: 390, height: 844 },
  ]) {
    test('keeps ' + dashboard.id + ' usable at ' + viewport.name, async ({ page }) => {
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
      await page.setViewportSize(viewport);
      if (viewport.name === '1280x720') await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(dashboard.path);
      await page.locator(dashboard.control).click();
      await expect(page.getByTestId('dashboard-page')).toBeVisible();
      const overflow = await page.evaluate(() => ({
        document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: document.body.scrollWidth - document.body.clientWidth,
      }));
      expect(overflow.document).toBeLessThanOrEqual(0);
      expect(overflow.body).toBeLessThanOrEqual(0);
      const targetHeights = await page.locator(
        '[data-back-to-works], [role="tab"], .dashboard-filter, .dashboard-view-toggle button, .dashboard-accordion__button, .learning-system__actions button, [data-select-tool], [data-clear-project-filters]',
      ).evaluateAll((elements) => elements
        .filter((element) => element.offsetParent !== null)
        .map((element) => element.getBoundingClientRect().height));
      expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(44);
      expect(errors).toEqual([]);
    });
  }
}
~~~

The selectors exercise one visible primary control per page without page-specific test branching.

- [ ] **Step 4: Run the focused completion gate and commit tests**

~~~powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/dashboard-page.test.js tests/unit/dashboard-state.test.js tests/unit/dashboard-pages.test.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/dashboards.spec.js tests/e2e/entries.spec.js tests/e2e/works.spec.js --workers=1
npm.cmd run build
$entries = @(
  'dist/index.html',
  'dist/works.html',
  'dist/infinite-canvas.html',
  'dist/tutorials/domain-basics/index.html',
  'dist/tutorials/deployment-notes/index.html',
  'dist/tutorials/live-sharing-notes/index.html',
  'dist/tutorials/creator-workflow-notes/index.html',
  'dist/tutorials/architecture-to-ai/index.html',
  'dist/dashboards/learning-system/index.html',
  'dist/tools/local-tool-builder/index.html',
  'dist/dashboards/personal-learning/index.html'
)
$missing = $entries | Where-Object { -not (Test-Path $_) }
if ($missing) { throw "Missing build entries: $($missing -join ', ')" }
git diff --check
git diff --stat
git add tests/e2e/dashboards.spec.js tests/e2e/entries.spec.js docs/learning/internal-route-inventory.md
git commit -m "test: complete portfolio dashboard matrix"
~~~

Expected: 25 Unit files / 167 Unit tests are reachable, 23 new Dashboard-related E2E tests pass, and all eleven HTML entries exist.

- [ ] **Step 5: Run the complete Unit gate**

~~~powershell
npm.cmd test
~~~

Expected: 25 Unit files and 167 Unit tests pass.

- [ ] **Step 6: Run the complete E2E and Canvas performance gates**

~~~powershell
npx.cmd playwright test tests/e2e --grep-invert "@performance" --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
~~~

Expected: 189 E2E tests and one Infinite Canvas performance test pass. If the refreshed S4-B3 baseline changed, use the approved refreshed literal total.

- [ ] **Step 7: Run the complete visual gate**

~~~powershell
npm.cmd run test:visual
~~~

Expected: 78 visual tests pass on bundled Windows Chromium: the S4-B3 baseline plus 15 new Dashboard cases, with the four Works PNGs reapproved rather than added.

- [ ] **Step 8: Run the production build and scope audit**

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
  'dist/tutorials/architecture-to-ai/index.html',
  'dist/dashboards/learning-system/index.html',
  'dist/tools/local-tool-builder/index.html',
  'dist/dashboards/personal-learning/index.html'
)
$missing = $entries | Where-Object { -not (Test-Path $_) }
if ($missing) { throw "Missing build entries: $($missing -join ', ')" }
$base = git merge-base HEAD feature/works-portfolio
git diff --name-only $base HEAD
git diff --check $base HEAD
~~~

Expected: build succeeds with eleven entries. Changed product paths are limited to src/dashboards/**, three nested HTML entries, three project SVGs, route registry/validation, Vite inputs, Works/registry tests, Dashboard tests, generated inventory, audit, Verification, and synchronized rules. No Home, Canvas, article, knowledge-network, design-showcase, history, or Stage 5 file appears.

- [ ] **Step 9: Update authoritative rules and mirror AGENTS.md**

Verify the S4-B3 scope lines exist:

~~~powershell
Select-String -Path CLAUDE.md -SimpleMatch 'Stage 4 third batch is complete'
Select-String -Path CLAUDE.md -SimpleMatch 'The next unimplemented Stage 4 scope is the App / Dashboard page group'
~~~

Replace only those two scope lines with:

~~~markdown
- Stage 4 fourth batch is complete: Learning System, Local Tool Builder, and Personal Learning Dashboard are implemented with shared accessible controls, page-specific state, responsive layouts, Works links, and matched visual baselines.
- The next unimplemented Stage 4 scope is S4-B5A Knowledge Network; do not begin it without a separately approved specification and executable plan.
~~~

Regenerate and verify:

~~~powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
~~~

- [ ] **Step 10: Write the Verification document**

Create docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md:

~~~markdown
# Portfolio Dashboards Verification

## Scope

- Batch: S4-B4 — App / Dashboard Pages
- Branch: feature/portfolio-dashboards
- Integration target: feature/works-portfolio
- Dependency: S4-B3 integrated with post-merge gate passed
- Product result: three Dashboard routes implemented + matched
- Excluded scope remained unchanged: knowledge network, design showcase, history, Stage 5, OS Home, Infinite Canvas, Article renderer

## Route result

| Route | Local path | Data module | Implementation | Visual |
|---|---|---|---|---|
| Learning System | /dashboards/learning-system/ | learning-system | implemented | matched |
| Local Tool Builder | /tools/local-tool-builder/ | local-tool-builder | implemented | matched |
| Personal Learning Dashboard | /dashboards/personal-learning/ | personal-learning-dashboard | implemented | matched |

## Reference audit result

- Public Learning System: narrative page, 18 headings, zero interactive controls at audit time
- Public Local Tool Builder: narrative page, 21 headings, zero interactive controls at audit time
- Public Personal Learning Dashboard: interactive page with buttons, links, and inputs
- Approved interpretation: all three local routes intentionally remain interactive Dashboard／Tool Demo portfolio pages; public references provide visual and information-structure cues only

## Interaction result

- Learning System: Today／Projects／Review tabs and Capture／Connect／Practice／Reflect workflow passed
- Local Tool Builder: tabs, four category filters, exclusive accordion, selection, Compact／Guided mode, and deterministic Preview passed
- Personal Learning Dashboard: tabs, status/topic filters, grid/list mode, empty state, and Clear filters passed
- Keyboard tab navigation: Arrow, Home, and End passed
- reduced-motion primary paths passed

## Verification results

- Route inventory drift check: passed
- Unit: 25 files / 167 tests passed
- E2E: 189 tests passed
- Infinite Canvas performance: 1 test passed
- Visual regression: 78 tests passed
- Production build: passed with 11 HTML entries
- CLAUDE.md / AGENTS.md SHA-256: identical
- Console and page errors in Dashboard matrix: 0
- Horizontal overflow at 1440×900, 1280×720, and 390×844: 0

## Visual evidence

- 15 new Dashboard baselines approved
- Four Works baselines reapproved after three Dashboard placeholders became real links
- Windows Chromium and committed local fonts used for approval

## Content and asset policy

- All page data is original generic Learning Portfolio Mock content
- All committed Dashboard imagery is project-owned SVG
- No public personal text, image, experience, Logo, screenshot, or brand asset was committed
- No runtime reference loader, API, login, persistence, arbitrary code execution, file generation, or download was added

## Git evidence

- Verification commit: this document and synchronized rule files
- Merge status: not merged; Stage 4 Monitor owns integration

## Remaining risks

- Public Learning System and Local Tool Builder are narrative pages rather than interactive Dashboard sources; the local interactions are an intentional approved portfolio interpretation
- Public reference layouts may evolve after the recorded audit date
- In-memory state intentionally resets on refresh
- Visual approval remains tied to bundled Windows Chromium and committed fonts
~~~

Append one Markdown bullet under Git evidence for every literal Task 1–9 commit hash and subject from:

~~~powershell
$base = git merge-base HEAD feature/works-portfolio
git log --reverse --format='%h %s' "$base..HEAD"
~~~

If the S4-B3 freshness gate changed counts, write the refreshed literal passing totals rather than the predicted numbers above. Do not leave instructions or unevaluated commands in the committed Verification.

- [ ] **Step 11: Final review and Verification commit**

~~~powershell
rg -n '\b(TBD|TODO)\b|待定|not-recorded|not-created|unknown later' docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md
git diff --check
git diff --stat
git diff -- CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md
git status --short
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md
git commit -m "docs: verify portfolio dashboard rollout"
git status --short --branch
~~~

Expected: placeholder scan has no matches, worktree is clean, and final child HEAD contains the Verification. Report literal gate results and commit evidence to the Monitor; do not merge.

---

## Completion Checklist

- [ ] S4-B3 was integrated and the S4-B4 launch gate passed.
- [ ] Three public references were re-audited without committing source assets, and the approved narrative-reference versus local-interaction distinction was recorded.
- [ ] Shared validation, state helpers, shell, controls, keyboard behavior, and CSS are implemented.
- [ ] Learning System, Local Tool Builder, and Personal Learning Dashboard are implemented + matched.
- [ ] Three Works items are real same-site links.
- [ ] Three routes support direct load, Back, tabs, approved page interactions, keyboard use, reduced motion, and zero-error responsive operation.
- [ ] Fifteen new visual baselines and four affected Works baselines were reviewed.
- [ ] Inventory, 167 Unit, 189 E2E, one Canvas performance test, 78 visual tests, and eleven-entry build passed.
- [ ] Verification and synchronized project rules were committed.
- [ ] Monitor, main, later Stage 4 batches, Stage 5, Home, Canvas, Article renderer, and reference loader remain untouched.
