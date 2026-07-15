# Works Portfolio First Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Stage 4 portfolio foundation with a freshly audited route registry, generated inventory, responsive data-driven Works index, standalone `/works.html`, minimal `/#works` bridge, and OS navigation integration.

**Architecture:** Keep route facts in one immutable registry validated by pure functions and rendered into a generated Markdown inventory. Render Works from separate workflow/dimension data, and use one injected hash bridge to mount either the existing Home controller or the Works controller without introducing the full Stage 5 router.

**Tech Stack:** Vanilla JavaScript ES modules, Vite multi-page build, DOM rendering, CSS Grid, Vitest, Playwright, and Playwright screenshot assertions.

## Global Constraints

- Use `feature/os-home@02d39c6` or a later approved Stage 3 completion as the implementation base.
- Implement only route inventory, portfolio registry, Works index, `/works.html`, minimal `/#works` bridging, and the existing OS Works navigation intent.
- Do not create article templates, detail pages, dashboards, graph pages, Design System demos, history pages, reference loaders, CMS features, backend services, authentication, or the full Stage 5 router.
- Do not modify `src/canvas/**`, `src/styles/canvas.css`, or Infinite Canvas behavior.
- Commit only generic mock content and generic assets; do not commit Esther's personal articles, photos, Logo, or brand assets.
- Use Vanilla JavaScript and existing dependencies only.
- Preserve Home Stage 3 behavior and cleanup contracts.
- Every behavior change follows failing test → minimal implementation → focused regression → diff review → task-level commit.

---

## Implementation precondition

After explicit coding approval, inspect the repository:

```powershell
Set-Location E:\Projects\design-website
git status --short
git rev-parse --short feature/os-home
git log -1 --oneline feature/os-home
git worktree list
```

Expected: `feature/os-home` contains Stage 3 completion `02d39c6` or a later accepted commit. Existing worktrees are clean or their dirty state is understood and untouched.

Create:

```text
branch: feature/works-portfolio-foundation
worktree: E:\Projects\design-website\.worktrees\works-portfolio-foundation
```

Bring planning commits `e62a0b9`, `fd2a207`, and the commit containing this plan into the implementation branch only when they are not already ancestors. Do not duplicate commits.

The untracked master plan in the root worktree must remain untracked and unchanged.

## File map

### Create

- `works.html`
- `src/site/main.js`
- `src/site/hash-works-bridge.js`
- `src/portfolio/route-registry.js`
- `src/portfolio/registry-validation.js`
- `src/works/works-data.js`
- `src/works/works.js`
- `src/works/works.css`
- `src/works/main.js`
- `scripts/write-route-inventory.mjs`
- `docs/learning/internal-route-inventory.md`
- `tests/unit/portfolio-registry.test.js`
- `tests/unit/works-data.test.js`
- `tests/unit/hash-works-bridge.test.js`
- `tests/e2e/works.spec.js`
- Four snapshot PNG files under `tests/visual/home.visual.spec.js-snapshots/`
- `docs/superpowers/plans/2026-07-14-works-portfolio-first-batch-verification.md`

### Modify

- `CLAUDE.md`
- `AGENTS.md`, regenerated from `CLAUDE.md`
- `index.html`
- `src/home/main.js`
- `src/home/window-resources.js`
- `vite.config.js`
- `package.json`
- `tests/unit/window-resources.test.js`
- `tests/e2e/entries.spec.js`
- `tests/e2e/home-windows.spec.js`
- `tests/visual/home.visual.spec.js`

### Must not change

- `src/canvas/**`
- `src/styles/canvas.css`
- `src/home/home.js`
- `src/home/desktop.js`
- `src/home/window-manager.js`
- `src/home/desktop-icons.js`
- `src/home/desktop-stars.js`
- `src/home/desktop-stickers.js`
- `src/home/exit-transition.js`
- `src/home/home-loop.js`

---

### Task 1: Audit routes and add the validated portfolio registry

**Files:**

- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`
- Create: `src/portfolio/route-registry.js`
- Create: `src/portfolio/registry-validation.js`
- Create: `scripts/write-route-inventory.mjs`
- Create: `docs/learning/internal-route-inventory.md`
- Create: `tests/unit/portfolio-registry.test.js`
- Modify: `package.json`

**Interfaces:**

- Produces `PORTFOLIO_INVENTORY_META`, `PORTFOLIO_ROUTES`, `getPortfolioRoute(id)`, `validatePortfolioRoutes(routes)`, and `renderRouteInventory(meta, routes)`.
- Later tasks consume route objects with exact fields from the first-batch spec.

- [ ] **Step 1: Mark the approved implementation scope**

Update only `CLAUDE.md` so the active scope is the approved Stage 4 first-batch implementation. Retain every exclusion. Then run:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

- [ ] **Step 2: Perform the fresh public route audit**

Use the in-app browser or the user's Chrome browser to inspect `https://hiesther.me/` at 1440×900 and 390×844. Record every internal URL reachable from:

```text
main Home navigation
OS desktop and folder/window entries
Works cards and links
```

For every route, record the exact source path, source entry, page type, viewport behavior, primary interactions, required asset categories, and planned screenshot names.

Start from this approved seed set and add/remove entries according to observed public facts:

```text
tutorials/域名教程/
tutorials/人生系统/
tutorials/部署教程/
tutorials/直播分享/
tutorials/cola+ob自媒体分享/
tutorials/09-心理学书库知识网络.html
tutorials/Build-Your-Own-Tool/
tutorials/personal-dashboard/
tutorials/arch-to-ai/
tutorials/esther-design-system/
tutorials/esther-design-system/demo-readme-cards.html
tutorials/esther-design-system/design-skill-story.html
tutorials/esther-design-system/components-preview.html
website-ver1.html
website-ver2.html
hero-playground.html
infinite-canvas.html
```

If the site is unavailable, use this exact seed as provisional data, set `sourceStatus: 'provisional'`, and record the access failure in `notes`. If the audit reveals a page type outside the six approved page types, stop before coding and update the first-batch spec.

- [ ] **Step 3: Write failing registry tests using the audited route ids**

Create `tests/unit/portfolio-registry.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  PORTFOLIO_INVENTORY_META,
  PORTFOLIO_ROUTES,
  getPortfolioRoute,
} from '../../src/portfolio/route-registry.js';
import { validatePortfolioRoutes } from '../../src/portfolio/registry-validation.js';
import { renderRouteInventory } from '../../scripts/write-route-inventory.mjs';

const APPROVED_PAGE_TYPES = new Set([
  'article',
  'dashboard',
  'network',
  'design-showcase',
  'history',
  'canvas',
]);

describe('portfolio route registry', () => {
  it('records a deterministic audit source and capture date', () => {
    expect(PORTFOLIO_INVENTORY_META).toMatchObject({
      capturedAt: '2026-07-14',
      sourceUrl: 'https://hiesther.me/',
    });
    expect(['captured', 'provisional']).toContain(PORTFOLIO_INVENTORY_META.sourceStatus);
  });

  it('contains the approved audited route identities', () => {
    const ids = PORTFOLIO_ROUTES.map((route) => route.id);
    expect(ids).toEqual(expect.arrayContaining([
      'domain-basics',
      'learning-system',
      'deployment-notes',
      'knowledge-library-network',
      'local-tool-builder',
      'personal-learning-dashboard',
      'architecture-to-ai',
      'learning-design-system',
      'readme-cards',
      'components-preview',
      'interface-archive-v1',
      'interface-archive-v2',
      'hero-type-playground',
      'infinite-canvas',
    ]));
  });

  it('uses unique ids and paths with approved enums', () => {
    const errors = validatePortfolioRoutes(PORTFOLIO_ROUTES);
    expect(errors).toEqual([]);
    expect(new Set(PORTFOLIO_ROUTES.map((route) => route.id)).size)
      .toBe(PORTFOLIO_ROUTES.length);
    expect(new Set(PORTFOLIO_ROUTES.map((route) => route.sourceRoute)).size)
      .toBe(PORTFOLIO_ROUTES.length);
    expect(new Set(PORTFOLIO_ROUTES.map((route) => route.localRoute)).size)
      .toBe(PORTFOLIO_ROUTES.length);
    PORTFOLIO_ROUTES.forEach((route) => {
      expect(APPROVED_PAGE_TYPES.has(route.pageType)).toBe(true);
    });
  });

  it('keeps only the existing Canvas route implemented in batch one', () => {
    const implemented = PORTFOLIO_ROUTES.filter(
      (route) => route.implementationStatus === 'implemented',
    );
    expect(implemented).toHaveLength(1);
    expect(implemented[0]).toMatchObject({
      id: 'infinite-canvas',
      pageType: 'canvas',
      localRoute: '/infinite-canvas.html',
      visualStatus: 'matched',
    });
  });

  it('looks up a route without exposing mutable registry state', () => {
    const route = getPortfolioRoute('domain-basics');
    expect(route).toMatchObject({ id: 'domain-basics', pageType: 'article' });
    expect(getPortfolioRoute('missing')).toBeNull();
    expect(Object.isFrozen(route)).toBe(true);
    expect(Object.isFrozen(route.primaryInteractions)).toBe(true);
  });

  it('renders a stable generated inventory', () => {
    const markdown = renderRouteInventory(PORTFOLIO_INVENTORY_META, PORTFOLIO_ROUTES);
    expect(markdown).toContain('# Internal Portfolio Route Inventory');
    expect(markdown).toContain('Generated from `src/portfolio/route-registry.js`');
    expect(markdown).toContain('| domain-basics |');
    expect(markdown).toContain('| infinite-canvas |');
    expect(markdown).toContain('implemented');
    expect(markdown).toContain('matched');
    expect(markdown).toContain('## Page Type Summary');
    expect(markdown).toContain('- article:');
  });
});

describe('portfolio route validation', () => {
  it('reports duplicate ids, invalid enums, and invalid paths', () => {
    const invalid = [
      {
        id: 'Bad Id',
        sourceRoute: '/same',
        sourceEntry: 'Works',
        localRoute: 'missing-slash',
        pageType: 'unknown',
        title: 'Invalid',
        summary: 'Invalid',
        viewportBehavior: 'responsive',
        primaryInteractions: [],
        requiredAssets: [],
        referenceScreenshots: [],
        implementationStatus: 'done',
        visualStatus: 'done',
      },
      {
        id: 'Bad Id',
        sourceRoute: '/same',
        sourceEntry: 'Works',
        localRoute: 'missing-slash',
        pageType: 'article',
        title: 'Duplicate',
        summary: 'Duplicate',
        viewportBehavior: 'responsive',
        primaryInteractions: [],
        requiredAssets: [],
        referenceScreenshots: [],
        implementationStatus: 'not-started',
        visualStatus: 'no-baseline',
      },
    ];
    const errors = validatePortfolioRoutes(invalid);
    expect(errors).toEqual(expect.arrayContaining([
      'route[0].id must use lowercase kebab-case',
      'duplicate id: Bad Id',
      'duplicate sourceRoute: /same',
      'duplicate localRoute: missing-slash',
      'route[0].localRoute must start with /',
      'route[0].pageType is invalid: unknown',
      'route[0].implementationStatus is invalid: done',
      'route[0].visualStatus is invalid: done',
    ]));
  });
});
```

- [ ] **Step 4: Run tests and observe missing modules**

```powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js
```

Expected: FAIL because the registry, validator, and generator modules do not exist.

- [ ] **Step 5: Implement the registry validator**

Create `src/portfolio/registry-validation.js`:

```js
export const PORTFOLIO_PAGE_TYPES = Object.freeze([
  'article',
  'dashboard',
  'network',
  'design-showcase',
  'history',
  'canvas',
]);

export const IMPLEMENTATION_STATUSES = Object.freeze([
  'not-started',
  'in-progress',
  'implemented',
]);

export const VISUAL_STATUSES = Object.freeze([
  'no-baseline',
  'baseline-captured',
  'matched',
]);

function duplicateErrors(routes, field) {
  const seen = new Set();
  const errors = [];
  routes.forEach((route) => {
    const value = route[field];
    if (seen.has(value)) errors.push(`duplicate ${field}: ${value}`);
    seen.add(value);
  });
  return errors;
}

export function validatePortfolioRoutes(routes) {
  if (!Array.isArray(routes) || routes.length === 0) {
    return ['routes must be a non-empty array'];
  }

  const errors = [
    ...duplicateErrors(routes, 'id'),
    ...duplicateErrors(routes, 'sourceRoute'),
    ...duplicateErrors(routes, 'localRoute'),
  ];

  routes.forEach((route, index) => {
    const prefix = `route[${index}]`;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route.id)) {
      errors.push(`${prefix}.id must use lowercase kebab-case`);
    }
    if (typeof route.localRoute !== 'string' || !route.localRoute.startsWith('/')) {
      errors.push(`${prefix}.localRoute must start with /`);
    }
    if (!PORTFOLIO_PAGE_TYPES.includes(route.pageType)) {
      errors.push(`${prefix}.pageType is invalid: ${route.pageType}`);
    }
    if (!IMPLEMENTATION_STATUSES.includes(route.implementationStatus)) {
      errors.push(`${prefix}.implementationStatus is invalid: ${route.implementationStatus}`);
    }
    if (!VISUAL_STATUSES.includes(route.visualStatus)) {
      errors.push(`${prefix}.visualStatus is invalid: ${route.visualStatus}`);
    }
    ['primaryInteractions', 'requiredAssets', 'referenceScreenshots'].forEach((field) => {
      if (!Array.isArray(route[field])) errors.push(`${prefix}.${field} must be an array`);
    });
    if (route.pageType === 'canvas' && route.localRoute !== '/infinite-canvas.html') {
      errors.push(`${prefix}.canvas route must be /infinite-canvas.html`);
    }
  });

  return errors;
}
```

- [ ] **Step 6: Implement the audited route registry**

Create `src/portfolio/route-registry.js`. Use the actual audit facts from Step 2. The approved seed implementation uses this exact helper and local mapping:

```js
const freezeRoute = (route) => Object.freeze({
  ...route,
  viewportBehavior: route.viewportBehavior ?? 'responsive desktop and mobile',
  primaryInteractions: Object.freeze([...(route.primaryInteractions ?? [])]),
  requiredAssets: Object.freeze([...(route.requiredAssets ?? ['generic mock content'])]),
  referenceScreenshots: Object.freeze([...(route.referenceScreenshots ?? [
    `${route.id}-desktop-1440x900.png`,
    `${route.id}-mobile-390x844.png`,
  ])]),
  implementationStatus: route.implementationStatus ?? 'not-started',
  visualStatus: route.visualStatus ?? 'no-baseline',
});

export const PORTFOLIO_INVENTORY_META = Object.freeze({
  capturedAt: '2026-07-14',
  sourceUrl: 'https://hiesther.me/',
  sourceStatus: 'captured',
  notes: 'Public routes re-audited from Home, OS entries, and Works.',
});

export const PORTFOLIO_ROUTES = Object.freeze([
  freezeRoute({ id: 'domain-basics', sourceRoute: '/tutorials/域名教程/', sourceEntry: 'Works / Notes', localRoute: '/tutorials/domain-basics/', pageType: 'article', title: 'Domain Basics', summary: 'A practical domain setup guide.' }),
  freezeRoute({ id: 'learning-system', sourceRoute: '/tutorials/人生系统/', sourceEntry: 'Works / Systems', localRoute: '/dashboards/learning-system/', pageType: 'dashboard', title: 'Learning System', summary: 'A personal learning system dashboard.' }),
  freezeRoute({ id: 'deployment-notes', sourceRoute: '/tutorials/部署教程/', sourceEntry: 'Works / Notes', localRoute: '/tutorials/deployment-notes/', pageType: 'article', title: 'Deployment Notes', summary: 'A compact deployment workflow.' }),
  freezeRoute({ id: 'live-sharing-notes', sourceRoute: '/tutorials/直播分享/', sourceEntry: 'Works / Notes', localRoute: '/tutorials/live-sharing-notes/', pageType: 'article', title: 'Live Sharing Notes', summary: 'A repeatable live sharing process.' }),
  freezeRoute({ id: 'creator-workflow-notes', sourceRoute: '/tutorials/cola+ob自媒体分享/', sourceEntry: 'Works / Notes', localRoute: '/tutorials/creator-workflow-notes/', pageType: 'article', title: 'Creator Workflow Notes', summary: 'A structured publishing workflow.' }),
  freezeRoute({ id: 'knowledge-library-network', sourceRoute: '/tutorials/09-心理学书库知识网络.html', sourceEntry: 'Works / Systems', localRoute: '/knowledge-library-network.html', pageType: 'network', title: 'Knowledge Library Network', summary: 'A connected map of learning references.', primaryInteractions: ['node selection', 'category filter', 'basic pan'] }),
  freezeRoute({ id: 'local-tool-builder', sourceRoute: '/tutorials/Build-Your-Own-Tool/', sourceEntry: 'Works / Tools', localRoute: '/tools/local-tool-builder/', pageType: 'dashboard', title: 'Local Tool Builder', summary: 'A guided tool-building workspace.', primaryInteractions: ['tabs', 'filters', 'expand panels'] }),
  freezeRoute({ id: 'personal-learning-dashboard', sourceRoute: '/tutorials/personal-dashboard/', sourceEntry: 'Works / Systems', localRoute: '/dashboards/personal-learning/', pageType: 'dashboard', title: 'Personal Learning Dashboard', summary: 'A dashboard for projects and reflections.', primaryInteractions: ['tabs', 'filters', 'view switch'] }),
  freezeRoute({ id: 'architecture-to-ai', sourceRoute: '/tutorials/arch-to-ai/', sourceEntry: 'Works / Notes', localRoute: '/tutorials/architecture-to-ai/', pageType: 'article', title: 'Architecture to AI', summary: 'A visual workflow from spatial ideas to AI studies.' }),
  freezeRoute({ id: 'learning-design-system', sourceRoute: '/tutorials/esther-design-system/', sourceEntry: 'Works / Visual', localRoute: '/design-system/', pageType: 'design-showcase', title: 'Learning Design System', summary: 'Tokens and components for learning interfaces.' }),
  freezeRoute({ id: 'readme-cards', sourceRoute: '/tutorials/esther-design-system/demo-readme-cards.html', sourceEntry: 'Design System', localRoute: '/design-system/readme-cards.html', pageType: 'design-showcase', title: 'ReadMe Cards', summary: 'A set of readable project cards.', primaryInteractions: ['category switch', 'state preview'] }),
  freezeRoute({ id: 'design-skill-story', sourceRoute: '/tutorials/esther-design-system/design-skill-story.html', sourceEntry: 'Design System', localRoute: '/design-system/design-skill-story.html', pageType: 'design-showcase', title: 'Design Skill Story', summary: 'A visual story of a reusable design skill.' }),
  freezeRoute({ id: 'components-preview', sourceRoute: '/tutorials/esther-design-system/components-preview.html', sourceEntry: 'Design System', localRoute: '/design-system/components-preview.html', pageType: 'design-showcase', title: 'Components Preview', summary: 'Interactive component states and sizes.', primaryInteractions: ['component category', 'theme switch', 'size switch'] }),
  freezeRoute({ id: 'interface-archive-v1', sourceRoute: '/website-ver1.html', sourceEntry: 'Works / Visual', localRoute: '/interface-archive-v1.html', pageType: 'history', title: 'Interface Archive V1', summary: 'An early interface direction.' }),
  freezeRoute({ id: 'interface-archive-v2', sourceRoute: '/website-ver2.html', sourceEntry: 'Works / Visual', localRoute: '/interface-archive-v2.html', pageType: 'history', title: 'Interface Archive V2', summary: 'A later interface direction.' }),
  freezeRoute({ id: 'hero-type-playground', sourceRoute: '/hero-playground.html', sourceEntry: 'Works / Visual', localRoute: '/hero-type-playground.html', pageType: 'history', title: 'Hero Type Playground', summary: 'A focused typography experiment.', primaryInteractions: ['variant switch'] }),
  freezeRoute({ id: 'infinite-canvas', sourceRoute: '/infinite-canvas.html', sourceEntry: 'OS Canvas Lab / Works Tools', localRoute: '/infinite-canvas.html', pageType: 'canvas', title: 'Infinite Canvas Lab', summary: 'A local spatial learning canvas.', primaryInteractions: ['pan', 'zoom', 'cards', 'connections'], implementationStatus: 'implemented', visualStatus: 'matched' }),
]);

const ROUTES_BY_ID = new Map(PORTFOLIO_ROUTES.map((route) => [route.id, route]));

export function getPortfolioRoute(id) {
  return ROUTES_BY_ID.get(id) ?? null;
}
```

If the live audit changes the route list, keep the same field names, generic local slugs, and status rules. Update the test's expected ids to the observed set before implementation.

- [ ] **Step 7: Implement the inventory generator**

Create `scripts/write-route-inventory.mjs`:

```js
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import {
  PORTFOLIO_INVENTORY_META,
  PORTFOLIO_ROUTES,
} from '../src/portfolio/route-registry.js';
import { validatePortfolioRoutes } from '../src/portfolio/registry-validation.js';

const INVENTORY_URL = new URL('../docs/learning/internal-route-inventory.md', import.meta.url);
const INVENTORY_DIRECTORY_URL = new URL('../docs/learning/', import.meta.url);

function cell(value) {
  if (Array.isArray(value)) return value.join('<br>') || '—';
  return String(value ?? '—').replaceAll('|', '\\|').replaceAll('\n', '<br>');
}

export function renderRouteInventory(meta, routes) {
  const sorted = [...routes].sort((a, b) =>
    a.pageType.localeCompare(b.pageType) || a.sourceRoute.localeCompare(b.sourceRoute));
  const pageTypeCounts = sorted.reduce((counts, route) => ({
    ...counts,
    [route.pageType]: (counts[route.pageType] ?? 0) + 1,
  }), {});
  const lines = [
    '# Internal Portfolio Route Inventory',
    '',
    '> Generated from `src/portfolio/route-registry.js`. Do not edit manually.',
    '',
    `- Captured: ${meta.capturedAt}`,
    `- Source: ${meta.sourceUrl}`,
    `- Status: ${meta.sourceStatus}`,
    `- Notes: ${meta.notes}`,
    '',
    '## Page Type Summary',
    '',
    `- Routes: ${sorted.length}`,
    ...Object.entries(pageTypeCounts).map(([pageType, count]) => `- ${pageType}: ${count}`),
    '',
    '## Routes',
    '',
    '| id | sourceRoute | sourceEntry | pageType | localRoute | viewportBehavior | primaryInteractions | requiredAssets | referenceScreenshots | implementationStatus | visualStatus |',
    '|---|---|---|---|---|---|---|---|---|---|---|',
    ...sorted.map((route) => `| ${[
      route.id,
      route.sourceRoute,
      route.sourceEntry,
      route.pageType,
      route.localRoute,
      route.viewportBehavior,
      route.primaryInteractions,
      route.requiredAssets,
      route.referenceScreenshots,
      route.implementationStatus,
      route.visualStatus,
    ].map(cell).join(' | ')} |`),
    '',
  ];
  return lines.join('\n');
}

async function main() {
  const errors = validatePortfolioRoutes(PORTFOLIO_ROUTES);
  if (errors.length > 0) throw new Error(errors.join('\n'));
  const output = renderRouteInventory(PORTFOLIO_INVENTORY_META, PORTFOLIO_ROUTES);
  if (process.argv.includes('--check')) {
    const current = await readFile(INVENTORY_URL, 'utf8');
    const normalized = current.replaceAll('\r\n', '\n');
    if (normalized !== output) throw new Error('Portfolio route inventory is out of date');
    return;
  }
  await mkdir(INVENTORY_DIRECTORY_URL, { recursive: true });
  await writeFile(INVENTORY_URL, output, 'utf8');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await main();
}
```

Replace the `scripts` object in `package.json` with:

```json
"scripts": {
  "dev": "vite --host 127.0.0.1",
  "build": "vite build",
  "test": "vitest run",
  "test:watch": "vitest",
  "test:e2e": "playwright test tests/e2e --grep-invert @performance --workers=4 && playwright test tests/e2e/performance.spec.js --workers=1",
  "test:visual": "playwright test tests/visual",
  "portfolio:inventory": "node scripts/write-route-inventory.mjs",
  "portfolio:inventory:check": "node scripts/write-route-inventory.mjs --check"
}
```

- [ ] **Step 8: Generate and verify the inventory**

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/portfolio-registry.test.js
git diff --check
```

Expected: the generated Markdown exists, check mode exits zero, and registry tests pass.

- [ ] **Step 9: Review and commit**

```powershell
git diff -- CLAUDE.md AGENTS.md package.json src/portfolio scripts/write-route-inventory.mjs docs/learning/internal-route-inventory.md tests/unit/portfolio-registry.test.js
git add CLAUDE.md AGENTS.md package.json src/portfolio scripts/write-route-inventory.mjs docs/learning/internal-route-inventory.md tests/unit/portfolio-registry.test.js
git commit -m "feat: add portfolio registry and inventory generator"
```

---

### Task 2: Specify and implement Works dimensions and link resolution

**Files:**

- Create: `src/works/works-data.js`
- Create: `tests/unit/works-data.test.js`

**Interfaces:**

- Consumes `getPortfolioRoute(routeId)` from Task 1.
- Produces `WORKFLOW_COLUMNS`, `WORKS_DIMENSIONS`, `resolveWorksItem(item, routes)`, and `validateWorksDimensions(dimensions, routes)`.

- [ ] **Step 1: Write the failing Works data tests**

Create `tests/unit/works-data.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import {
  WORKFLOW_COLUMNS,
  WORKS_DIMENSIONS,
  resolveWorksItem,
  validateWorksDimensions,
} from '../../src/works/works-data.js';

describe('Works portfolio data', () => {
  it('defines the approved three-step workflow', () => {
    expect(WORKFLOW_COLUMNS.map((column) => column.label)).toEqual([
      'OBSERVE',
      'BUILD',
      'REFLECT',
    ]);
  });

  it('defines exactly four unique portfolio dimensions', () => {
    expect(WORKS_DIMENSIONS).toHaveLength(4);
    expect(WORKS_DIMENSIONS.map((dimension) => dimension.number)).toEqual([
      '01', '02', '03', '04',
    ]);
    expect(new Set(WORKS_DIMENSIONS.map((dimension) => dimension.id)).size).toBe(4);
    WORKS_DIMENSIONS.forEach((dimension) => {
      expect(dimension.items.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('references only registered internal routes', () => {
    expect(validateWorksDimensions(WORKS_DIMENSIONS, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('turns implemented internal items into same-site links', () => {
    expect(resolveWorksItem(
      { id: 'canvas', title: 'Infinite Canvas Lab', icon: '∞', kind: 'internal', routeId: 'infinite-canvas' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: true,
      href: '/infinite-canvas.html',
      kind: 'internal',
    });
  });

  it('turns unfinished internal items into honest placeholders', () => {
    expect(resolveWorksItem(
      { id: 'domain', title: 'Domain Basics', icon: 'DB', kind: 'internal', routeId: 'domain-basics' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: false,
      href: null,
      kind: 'placeholder',
      statusLabel: '整理中',
    });
  });

  it('keeps external and explicit placeholder semantics separate', () => {
    expect(resolveWorksItem(
      { id: 'reference', title: 'Learning Reference', icon: '↗', kind: 'external', href: 'https://developer.mozilla.org/', target: '_blank' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({ interactive: true, target: '_blank', rel: 'noopener noreferrer' });
    expect(resolveWorksItem(
      { id: 'future', title: 'Studio Experiments', icon: 'SE', kind: 'placeholder', statusLabel: '整理中' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({ interactive: false, href: null, kind: 'placeholder' });
  });
});
```

- [ ] **Step 2: Run the test and observe the missing module**

```powershell
npx.cmd vitest run tests/unit/works-data.test.js
```

Expected: FAIL because `src/works/works-data.js` does not exist.

- [ ] **Step 3: Implement the Works data module**

Create `src/works/works-data.js`:

```js
export const WORKFLOW_COLUMNS = Object.freeze([
  Object.freeze({ label: 'OBSERVE', title: 'Read the situation', description: '记录问题、约束与参考，让每次制作都有清晰起点。' }),
  Object.freeze({ label: 'BUILD', title: 'Make a working version', description: '制作可运行的学习原型，用真实反馈替代抽象猜测。' }),
  Object.freeze({ label: 'REFLECT', title: 'Turn practice into method', description: '通过测试与复盘形成可以重复使用的学习方法。' }),
]);

const item = (definition) => Object.freeze(definition);
const dimension = (definition) => Object.freeze({
  ...definition,
  items: Object.freeze(definition.items.map(item)),
});

export const WORKS_DIMENSIONS = Object.freeze([
  dimension({
    id: 'learning-systems',
    number: '01',
    title: 'Learning Systems',
    description: 'Structures for projects, references, and reflection.',
    status: 'ONGOING',
    items: [
      { id: 'learning-dashboard', icon: 'LD', title: 'Personal Learning Dashboard', kind: 'internal', routeId: 'personal-learning-dashboard' },
      { id: 'learning-system', icon: 'LS', title: 'Learning System', kind: 'internal', routeId: 'learning-system' },
      { id: 'knowledge-network', icon: 'KN', title: 'Knowledge Library Network', kind: 'internal', routeId: 'knowledge-library-network' },
    ],
  }),
  dimension({
    id: 'interactive-tools',
    number: '02',
    title: 'Interactive Tools',
    description: 'Small tools that make learning tangible and editable.',
    status: 'BUILDING',
    items: [
      { id: 'infinite-canvas', icon: '∞', title: 'Infinite Canvas Lab', kind: 'internal', routeId: 'infinite-canvas' },
      { id: 'tool-builder', icon: 'TB', title: 'Local Tool Builder', kind: 'internal', routeId: 'local-tool-builder' },
      { id: 'learning-reference', icon: '↗', title: 'Learning Reference', kind: 'external', href: 'https://developer.mozilla.org/', target: '_blank' },
    ],
  }),
  dimension({
    id: 'visual-experiments',
    number: '03',
    title: 'Visual Experiments',
    description: 'Interface directions, components, and typography studies.',
    status: 'ARCHIVE',
    items: [
      { id: 'archive-v1', icon: 'V1', title: 'Interface Archive V1', kind: 'internal', routeId: 'interface-archive-v1' },
      { id: 'archive-v2', icon: 'V2', title: 'Interface Archive V2', kind: 'internal', routeId: 'interface-archive-v2' },
      { id: 'hero-playground', icon: 'HP', title: 'Hero Type Playground', kind: 'internal', routeId: 'hero-type-playground' },
      { id: 'components', icon: 'CP', title: 'Components Preview', kind: 'internal', routeId: 'components-preview' },
    ],
  }),
  dimension({
    id: 'notes-tutorials',
    number: '04',
    title: 'Notes & Tutorials',
    description: 'Practical notes written while building and testing.',
    status: 'WRITING',
    items: [
      { id: 'domain-basics', icon: 'DB', title: 'Domain Basics', kind: 'internal', routeId: 'domain-basics' },
      { id: 'deployment', icon: 'DN', title: 'Deployment Notes', kind: 'internal', routeId: 'deployment-notes' },
      { id: 'architecture-ai', icon: 'AI', title: 'Architecture to AI', kind: 'internal', routeId: 'architecture-to-ai' },
      { id: 'future-notes', icon: 'FN', title: 'Field Notes Collection', kind: 'placeholder', statusLabel: '整理中' },
    ],
  }),
]);

export function resolveWorksItem(itemDefinition, routes) {
  if (itemDefinition.kind === 'external') {
    return { ...itemDefinition, interactive: true, rel: 'noopener noreferrer' };
  }
  if (itemDefinition.kind === 'placeholder') {
    return { ...itemDefinition, kind: 'placeholder', href: null, interactive: false };
  }
  const route = routes.find((candidate) => candidate.id === itemDefinition.routeId);
  if (!route || route.implementationStatus !== 'implemented') {
    return {
      ...itemDefinition,
      kind: 'placeholder',
      href: null,
      target: null,
      interactive: false,
      statusLabel: '整理中',
    };
  }
  return {
    ...itemDefinition,
    href: route.localRoute,
    target: null,
    rel: null,
    interactive: true,
  };
}

export function validateWorksDimensions(dimensions, routes) {
  const errors = [];
  if (!Array.isArray(dimensions) || dimensions.length !== 4) {
    errors.push('Works must define exactly four dimensions');
    return errors;
  }
  const routeIds = new Set(routes.map((route) => route.id));
  const dimensionIds = new Set();
  const numbers = new Set();
  dimensions.forEach((entry, dimensionIndex) => {
    if (dimensionIds.has(entry.id)) errors.push(`duplicate dimension id: ${entry.id}`);
    if (numbers.has(entry.number)) errors.push(`duplicate dimension number: ${entry.number}`);
    dimensionIds.add(entry.id);
    numbers.add(entry.number);
    if (!Array.isArray(entry.items) || entry.items.length < 2) {
      errors.push(`dimension[${dimensionIndex}] must contain at least two items`);
      return;
    }
    entry.items.forEach((workItem, itemIndex) => {
      if (workItem.kind === 'internal' && !routeIds.has(workItem.routeId)) {
        errors.push(`dimension[${dimensionIndex}].items[${itemIndex}] has unknown routeId: ${workItem.routeId}`);
      }
      if (workItem.kind === 'external' && workItem.target !== '_blank') {
        errors.push(`dimension[${dimensionIndex}].items[${itemIndex}] external target must be _blank`);
      }
      if (workItem.kind === 'placeholder' && (workItem.href || workItem.routeId)) {
        errors.push(`dimension[${dimensionIndex}].items[${itemIndex}] placeholder must not navigate`);
      }
    });
  });
  return errors;
}
```

- [ ] **Step 4: Verify and commit**

```powershell
npx.cmd vitest run tests/unit/works-data.test.js tests/unit/portfolio-registry.test.js
git diff --check
git diff -- src/works/works-data.js tests/unit/works-data.test.js
git add src/works/works-data.js tests/unit/works-data.test.js
git commit -m "test: specify works portfolio data"
```

---

### Task 3: Build the standalone responsive Works index

**Files:**

- Create: `src/works/works.js`
- Create: `src/works/works.css`
- Create: `src/works/main.js`
- Create: `works.html`
- Create: `tests/e2e/works.spec.js`
- Modify: `tests/e2e/entries.spec.js`
- Modify: `vite.config.js`

**Interfaces:**

- Consumes `WORKFLOW_COLUMNS`, `WORKS_DIMENSIONS`, `PORTFOLIO_ROUTES`, and `resolveWorksItem`.
- Produces `createWorksPage(root, { mode, workflow, dimensions, routes })` returning `{ destroy, getSnapshot }`.

- [ ] **Step 1: Write the first failing standalone Works E2E tests**

Create `tests/e2e/works.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('renders the complete standalone Works index from data', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Make, observe');
  await expect(page.locator('[data-workflow-column]')).toHaveCount(3);
  await expect(page.locator('[data-works-dimension]')).toHaveCount(4);
  await expect(page.locator('[data-work-item]')).toHaveCount(14);
  await expect(page.locator('[data-work-item-kind="placeholder"]')).toContainText('整理中');
});

test('uses honest internal, external, and placeholder link semantics', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page.locator('[data-work-item="infinite-canvas"]'))
    .toHaveAttribute('href', '/infinite-canvas.html');
  await expect(page.locator('[data-work-item="learning-reference"]'))
    .toHaveAttribute('target', '_blank');
  await expect(page.locator('[data-work-item="learning-reference"]'))
    .toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('[data-work-item="domain-basics"]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-work-item="domain-basics"]')).toContainText('整理中');
});
```

- [ ] **Step 2: Run E2E and observe the missing entry**

```powershell
npx.cmd playwright test tests/e2e/works.spec.js --workers=1
```

Expected: FAIL because `/works.html` and the Works modules do not exist.

- [ ] **Step 3: Implement the Works DOM renderer**

Create `src/works/works.js`:

```js
import { PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';
import {
  WORKFLOW_COLUMNS,
  WORKS_DIMENSIONS,
  resolveWorksItem,
} from './works-data.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderWorkItem(documentRef, definition, routes) {
  const item = resolveWorksItem(definition, routes);
  const element = item.interactive
    ? node(documentRef, 'a', 'work-item')
    : node(documentRef, 'div', 'work-item work-item--placeholder');
  element.dataset.workItem = item.id;
  element.dataset.workItemKind = item.kind;
  if (item.interactive) {
    element.href = item.href;
    if (item.target) element.target = item.target;
    if (item.rel) element.rel = item.rel;
  }
  const icon = node(documentRef, 'span', 'work-item__icon', item.icon);
  icon.setAttribute('aria-hidden', 'true');
  const title = node(documentRef, 'span', 'work-item__title', item.title);
  element.append(icon, title);
  if (item.kind === 'external') {
    element.append(node(documentRef, 'span', 'work-item__status', 'External ↗'));
  } else if (!item.interactive) {
    element.append(node(documentRef, 'span', 'work-item__status', item.statusLabel ?? '整理中'));
  } else {
    const arrow = node(documentRef, 'span', 'work-item__status', 'Open →');
    arrow.setAttribute('aria-hidden', 'true');
    element.append(arrow);
  }
  return element;
}

function renderDimension(documentRef, definition, routes) {
  const article = node(documentRef, 'article', 'works-dimension');
  article.dataset.worksDimension = definition.id;
  const header = node(documentRef, 'header', 'works-dimension__header');
  const number = node(documentRef, 'span', 'works-dimension__number', definition.number);
  const status = node(documentRef, 'span', 'works-dimension__status', definition.status);
  const title = node(documentRef, 'h2', 'works-dimension__title', definition.title);
  const description = node(documentRef, 'p', 'works-dimension__description', definition.description);
  header.append(number, status, title, description);
  const list = node(documentRef, 'div', 'works-dimension__items');
  definition.items.forEach((workItem) => list.append(renderWorkItem(documentRef, workItem, routes)));
  article.append(header, list);
  return article;
}

export function createWorksPage(root, {
  mode = 'embedded',
  workflow = WORKFLOW_COLUMNS,
  dimensions = WORKS_DIMENSIONS,
  routes = PORTFOLIO_ROUTES,
} = {}) {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('works-document');
  const fragment = documentRef.createDocumentFragment();
  const page = node(documentRef, 'main', 'works-page');
  page.dataset.testid = 'works-page';
  page.id = 'portfolio-content';

  const skip = node(documentRef, 'a', 'works-skip', 'Skip to portfolio content');
  skip.href = '#portfolio-content';
  const masthead = node(documentRef, 'header', 'works-masthead');
  const homeLink = node(documentRef, 'a', 'works-masthead__home', '← Learning OS');
  homeLink.href = mode === 'embedded' ? '#' : '/';
  const marker = node(documentRef, 'span', 'works-masthead__marker', 'PORTFOLIO / LOCAL');
  masthead.append(homeLink, marker);

  const hero = node(documentRef, 'section', 'workflow-screen');
  hero.setAttribute('aria-labelledby', 'works-title');
  const eyebrow = node(documentRef, 'p', 'workflow-screen__eyebrow', 'LEARNING PRACTICE / 04');
  const heading = node(documentRef, 'h1', 'workflow-screen__title', 'Make, observe, and learn in public.');
  heading.id = 'works-title';
  const subtitle = node(documentRef, 'p', 'workflow-screen__subtitle', 'A local portfolio of learning systems, interactive tools, visual experiments, and practical notes.');
  const workflowGrid = node(documentRef, 'div', 'workflow-grid');
  workflow.forEach((column) => {
    const section = node(documentRef, 'section', 'workflow-column');
    section.dataset.workflowColumn = column.label.toLowerCase();
    section.append(
      node(documentRef, 'p', 'workflow-column__label', column.label),
      node(documentRef, 'span', 'workflow-column__rule', ''),
      node(documentRef, 'h2', 'workflow-column__title', column.title),
      node(documentRef, 'p', 'workflow-column__description', column.description),
    );
    workflowGrid.append(section);
  });
  hero.append(eyebrow, heading, subtitle, workflowGrid);

  const introduction = node(documentRef, 'section', 'works-introduction');
  introduction.append(
    node(documentRef, 'p', 'works-section-label', 'SELECTED LEARNING WORKS'),
    node(documentRef, 'h2', 'works-introduction__title', 'Four dimensions of practice'),
    node(documentRef, 'p', 'works-introduction__description', 'Projects are grouped by the kind of learning they make possible, not by artificial popularity metrics.'),
  );
  const grid = node(documentRef, 'section', 'works-grid');
  grid.setAttribute('aria-label', 'Portfolio dimensions');
  dimensions.forEach((entry) => grid.append(renderDimension(documentRef, entry, routes)));

  page.append(masthead, hero, introduction, grid);
  fragment.append(skip, page);
  root.replaceChildren(fragment);

  return {
    destroy() {
      root.replaceChildren();
      documentRef.body.classList.remove('works-document');
    },
    getSnapshot() {
      return {
        mode,
        workflowCount: workflow.length,
        dimensionCount: dimensions.length,
        itemCount: dimensions.reduce((total, dimension) => total + dimension.items.length, 0),
        interactiveCount: root.querySelectorAll('a[data-work-item]').length,
        placeholderCount: root.querySelectorAll('[data-work-item-kind="placeholder"]').length,
      };
    },
  };
}
```

- [ ] **Step 4: Implement the approved Works CSS**

Create `src/works/works.css`:

```css
:root {
  --works-paper: #f3efe5;
  --works-card: #fffdf8;
  --works-cream: #f5edda;
  --works-ink: #112a50;
  --works-muted: #6f7681;
  --works-line: #d8d1c4;
  --works-yellow: #f1c84a;
}

.works-document {
  margin: 0;
  min-width: 320px;
  color: var(--works-ink);
  background: var(--works-paper);
  font-family: 'Noto Sans SC Variable', system-ui, sans-serif;
  scroll-behavior: smooth;
}

.works-page,
.works-page *,
.works-page *::before,
.works-page *::after {
  box-sizing: border-box;
}

.works-skip {
  position: fixed;
  z-index: 100;
  left: 12px;
  top: 12px;
  translate: 0 -180%;
  padding: 10px 14px;
  color: #fff;
  background: var(--works-ink);
}

.works-skip:focus {
  translate: 0 0;
}

.works-page {
  min-height: 100svh;
  overflow-x: clip;
}

.works-masthead {
  width: min(1100px, calc(100% - 40px));
  min-height: 58px;
  margin-inline: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  border-bottom: 1px solid rgb(17 42 80 / 14%);
  font: 600 0.68rem/1 'Fira Code Variable', monospace;
  letter-spacing: 0.09em;
}

.works-masthead a {
  color: inherit;
  text-decoration: none;
}

.works-masthead__marker {
  color: rgb(17 42 80 / 52%);
}

.workflow-screen,
.works-introduction,
.works-grid {
  width: min(1100px, calc(100% - 40px));
  margin-inline: auto;
}

.workflow-screen {
  min-height: min(820px, calc(100svh - 58px));
  display: grid;
  align-content: center;
  padding-block: clamp(70px, 12vh, 132px) clamp(62px, 10vh, 110px);
}

.workflow-screen__eyebrow,
.works-section-label,
.workflow-column__label,
.works-dimension__number,
.works-dimension__status {
  font-family: 'Fira Code Variable', monospace;
  letter-spacing: 0.13em;
}

.workflow-screen__eyebrow,
.works-section-label {
  margin: 0 0 18px;
  color: rgb(17 42 80 / 54%);
  font-size: 0.68rem;
  font-weight: 650;
}

.workflow-screen__title {
  max-width: 940px;
  margin: 0;
  color: var(--works-ink);
  font: 520 clamp(4.8rem, 10vw, 9.4rem)/0.83 'Caveat Variable', cursive;
  letter-spacing: -0.045em;
}

.workflow-screen__subtitle {
  max-width: 720px;
  margin: 32px 0 0;
  color: var(--works-muted);
  font: 520 clamp(0.78rem, 1.1vw, 0.92rem)/1.7 'Fira Code Variable', monospace;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.workflow-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(30px, 5vw, 72px);
  margin-top: clamp(62px, 10vh, 108px);
}

.workflow-column {
  display: grid;
  grid-template-rows: auto 4px auto 1fr;
  align-content: start;
}

.workflow-column__label {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
}

.workflow-column__rule {
  width: 42px;
  height: 4px;
  margin: 16px 0 22px;
  background: var(--works-yellow);
}

.workflow-column__title {
  margin: 0;
  color: var(--works-ink);
  font: 620 clamp(1.2rem, 2vw, 1.55rem)/1.2 'Fraunces Variable', serif;
}

.workflow-column__description {
  margin: 13px 0 0;
  color: var(--works-muted);
  font-size: 0.91rem;
  line-height: 1.72;
}

.works-introduction {
  padding-block: clamp(86px, 12vw, 150px) clamp(42px, 6vw, 72px);
  border-top: 1px solid rgb(17 42 80 / 14%);
}

.works-introduction__title {
  max-width: 820px;
  margin: 0;
  font: 650 clamp(2.45rem, 5vw, 4.6rem)/1.02 'Fraunces Variable', serif;
}

.works-introduction__description {
  max-width: 670px;
  margin: 22px 0 0;
  color: var(--works-muted);
  font-size: 1rem;
  line-height: 1.75;
}

.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 22px;
  padding-bottom: clamp(90px, 12vw, 150px);
}

.works-dimension {
  min-width: 0;
  padding: 28px;
  border: 1px solid rgb(17 42 80 / 9%);
  border-radius: 14px;
  background: var(--works-card);
  box-shadow: 0 12px 30px rgb(28 42 61 / 7%);
}

.works-dimension__header {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: baseline;
}

.works-dimension__number,
.works-dimension__status {
  font-size: 0.66rem;
  font-weight: 650;
}

.works-dimension__status {
  color: rgb(17 42 80 / 46%);
}

.works-dimension__title {
  grid-column: 1 / -1;
  margin: 28px 0 0;
  font: 630 1.65rem/1.15 'Fraunces Variable', serif;
}

.works-dimension__description {
  grid-column: 1 / -1;
  min-height: 3.2em;
  margin: 12px 0 0;
  color: var(--works-muted);
  line-height: 1.6;
}

.works-dimension__items {
  display: grid;
  gap: 8px;
  margin-top: 26px;
}

.work-item {
  min-width: 0;
  min-height: 52px;
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 11px;
  padding: 9px 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  color: var(--works-ink);
  background: var(--works-cream);
  text-decoration: none;
  transition: background 150ms ease, border-color 150ms ease, translate 150ms ease;
}

a.work-item:hover,
a.work-item:focus-visible {
  translate: 0 -2px;
  border-color: rgb(17 42 80 / 18%);
  background: #f8f0d7;
  outline: none;
}

.work-item__icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  color: #fff;
  background: var(--works-ink);
  font: 650 0.66rem/1 'Fira Code Variable', monospace;
}

.work-item__title {
  overflow: hidden;
  font-size: 0.84rem;
  font-weight: 620;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.work-item__status {
  color: rgb(17 42 80 / 48%);
  font: 600 0.58rem/1 'Fira Code Variable', monospace;
  letter-spacing: 0.04em;
}

.work-item--placeholder {
  cursor: default;
  opacity: 0.72;
}

@media (max-width: 760px) {
  .works-masthead,
  .workflow-screen,
  .works-introduction,
  .works-grid {
    width: min(100% - 28px, 1100px);
  }

  .works-masthead__marker {
    display: none;
  }

  .workflow-screen {
    min-height: 0;
    padding-block: 66px 86px;
  }

  .workflow-screen__title {
    font-size: clamp(4rem, 22vw, 6rem);
  }

  .workflow-screen__subtitle {
    margin-top: 24px;
    font-size: 0.68rem;
    letter-spacing: 0.08em;
  }

  .workflow-grid {
    grid-template-columns: 1fr;
    gap: 38px;
    margin-top: 58px;
  }

  .workflow-column__description {
    max-width: 38rem;
  }

  .works-introduction {
    padding-block: 76px 38px;
  }

  .works-grid {
    grid-template-columns: 1fr;
  }

  .works-dimension {
    padding: 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .works-document {
    scroll-behavior: auto;
  }

  .work-item {
    transition: none;
  }

  a.work-item:hover,
  a.work-item:focus-visible {
    translate: 0 0;
  }
}
```

- [ ] **Step 5: Add the standalone Works entry**

Create `src/works/main.js`:

```js
import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './works.css';
import { createWorksPage } from './works.js';

const root = document.querySelector('#app');
const app = createWorksPage(root, { mode: 'standalone' });
if (import.meta.env.DEV) window.__worksApp = app;
```

Create `works.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A local learning portfolio of systems, tools, visual experiments, and practical notes." />
    <meta property="og:title" content="Learning Portfolio" />
    <meta property="og:description" content="Systems, tools, experiments, and notes built through practice." />
    <title>Learning Portfolio</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/works/main.js"></script>
  </body>
</html>
```

Add the Works input in `vite.config.js`:

```js
works: fileURLToPath(new URL('./works.html', import.meta.url)),
```

Append to `tests/e2e/entries.spec.js`:

```js
test('keeps the Works portfolio available at its standalone entry', async ({ page }) => {
  await page.goto('/works.html');
  await expect(page).toHaveTitle('Learning Portfolio');
  await expect(page.getByTestId('works-page')).toBeVisible();
});
```

- [ ] **Step 6: Run focused E2E and build**

```powershell
npx.cmd playwright test tests/e2e/works.spec.js tests/e2e/entries.spec.js --workers=1
npm.cmd run build
Get-ChildItem dist
```

Expected: both Works tests pass and `dist/works.html` exists beside Home and Canvas entries.

- [ ] **Step 7: Review and commit**

```powershell
git diff --check
git diff -- works.html vite.config.js src/works tests/e2e/works.spec.js tests/e2e/entries.spec.js
git add works.html vite.config.js src/works tests/e2e/works.spec.js tests/e2e/entries.spec.js
git commit -m "feat: add responsive works index"
```

---

### Task 4: Add the minimal Home/Works hash bridge

**Files:**

- Create: `src/site/hash-works-bridge.js`
- Create: `src/site/main.js`
- Create: `tests/unit/hash-works-bridge.test.js`
- Modify: `src/home/main.js`
- Modify: `index.html`

**Interfaces:**

- Produces `routeFromHash(hash)` and `createHashWorksBridge(options)` returning `{ start, sync, destroy, getSnapshot }`.
- Consumes `mountHome(root)` and `createWorksPage(root, { mode: 'embedded' })`.

- [ ] **Step 1: Write failing hash bridge tests**

Create `tests/unit/hash-works-bridge.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import {
  createHashWorksBridge,
  routeFromHash,
} from '../../src/site/hash-works-bridge.js';

function createHarness(hash = '') {
  const listeners = new Map();
  const root = { replaceChildren: vi.fn() };
  const description = { content: '' };
  const documentRef = {
    title: '',
    addEventListener: vi.fn((type, handler) => listeners.set(`document:${type}`, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(`document:${type}`)),
    querySelector: vi.fn(() => description),
  };
  const windowRef = {
    location: { hash },
    addEventListener: vi.fn((type, handler) => listeners.set(`window:${type}`, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(`window:${type}`)),
  };
  const homeController = { destroy: vi.fn() };
  const worksController = { destroy: vi.fn() };
  const mountHome = vi.fn(() => homeController);
  const mountWorks = vi.fn(() => worksController);
  const bridge = createHashWorksBridge({
    root,
    windowRef,
    documentRef,
    mountHome,
    mountWorks,
    dev: true,
  });
  return {
    bridge,
    listeners,
    root,
    windowRef,
    documentRef,
    description,
    mountHome,
    mountWorks,
    homeController,
    worksController,
  };
}

describe('Works hash route parsing', () => {
  it('maps only #works to Works', () => {
    expect(routeFromHash('#works')).toBe('works');
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#unknown')).toBe('home');
  });
});

describe('minimal Home/Works bridge', () => {
  it('mounts Home for an empty hash and Works for #works', () => {
    const home = createHarness('');
    home.bridge.start();
    expect(home.mountHome).toHaveBeenCalledTimes(1);
    expect(home.documentRef.title).toBe('Learning OS Home');

    const works = createHarness('#works');
    works.bridge.start();
    expect(works.mountWorks).toHaveBeenCalledWith(works.root, { mode: 'embedded' });
    expect(works.documentRef.title).toBe('Learning Portfolio');
  });

  it('destroys the previous controller before switching routes', () => {
    const harness = createHarness('');
    harness.bridge.start();
    harness.windowRef.location.hash = '#works';
    harness.listeners.get('window:hashchange')();
    expect(harness.homeController.destroy).toHaveBeenCalledTimes(1);
    expect(harness.mountWorks).toHaveBeenCalledTimes(1);
  });

  it('does not remount the same route', () => {
    const harness = createHarness('#works');
    harness.bridge.start();
    harness.listeners.get('window:hashchange')();
    expect(harness.mountWorks).toHaveBeenCalledTimes(1);
  });

  it('consumes only the existing Works navigation intent', () => {
    const harness = createHarness('');
    harness.bridge.start();
    harness.listeners.get('document:home:navigation-intent')({ detail: { target: 'works' } });
    expect(harness.windowRef.location.hash).toBe('works');
    harness.windowRef.location.hash = '';
    harness.listeners.get('document:home:navigation-intent')({ detail: { target: 'other' } });
    expect(harness.windowRef.location.hash).toBe('');
  });

  it('cleans listeners and the active controller once', () => {
    const harness = createHarness('#works');
    harness.bridge.start();
    harness.bridge.destroy();
    harness.bridge.destroy();
    expect(harness.worksController.destroy).toHaveBeenCalledTimes(1);
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'hashchange', expect.any(Function),
    );
    expect(harness.documentRef.removeEventListener).toHaveBeenCalledWith(
      'home:navigation-intent', expect.any(Function),
    );
  });
});
```

- [ ] **Step 2: Run tests and observe the missing bridge**

```powershell
npx.cmd vitest run tests/unit/hash-works-bridge.test.js
```

Expected: FAIL because `src/site/hash-works-bridge.js` does not exist.

- [ ] **Step 3: Implement the hash bridge**

Create `src/site/hash-works-bridge.js`:

```js
export function routeFromHash(hash) {
  return hash === '#works' ? 'works' : 'home';
}

const META = Object.freeze({
  home: {
    title: 'Learning OS Home',
    description: 'A generic learning OS home experience built with Vanilla JavaScript.',
  },
  works: {
    title: 'Learning Portfolio',
    description: 'A local learning portfolio of systems, tools, visual experiments, and practical notes.',
  },
});

export function createHashWorksBridge({
  root,
  windowRef = window,
  documentRef = document,
  mountHome,
  mountWorks,
  dev = false,
}) {
  let started = false;
  let destroyed = false;
  let currentRoute = null;
  let currentController = null;

  const expose = (route, controller) => {
    if (!dev) return;
    windowRef.__homeApp = route === 'home' ? controller : undefined;
    windowRef.__worksApp = route === 'works' ? controller : undefined;
  };

  const applyMeta = (route) => {
    documentRef.title = META[route].title;
    const description = documentRef.querySelector('meta[name="description"]');
    if (description) description.content = META[route].description;
  };

  const sync = () => {
    if (destroyed) return false;
    const nextRoute = routeFromHash(windowRef.location.hash);
    if (nextRoute === currentRoute) return false;
    currentController?.destroy();
    currentController = nextRoute === 'works'
      ? mountWorks(root, { mode: 'embedded' })
      : mountHome(root);
    currentRoute = nextRoute;
    windowRef.scrollTo?.({ top: 0, left: 0, behavior: 'auto' });
    applyMeta(nextRoute);
    expose(nextRoute, currentController);
    return true;
  };

  const onHashChange = () => sync();
  const onNavigationIntent = (event) => {
    if (event.detail?.target !== 'works') return;
    windowRef.location.hash = 'works';
  };

  return {
    start() {
      if (destroyed || started) return false;
      started = true;
      windowRef.addEventListener('hashchange', onHashChange);
      documentRef.addEventListener('home:navigation-intent', onNavigationIntent);
      sync();
      return true;
    },
    sync,
    getSnapshot() {
      return { started, destroyed, currentRoute };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      currentController?.destroy();
      currentController = null;
      currentRoute = null;
      windowRef.removeEventListener('hashchange', onHashChange);
      documentRef.removeEventListener('home:navigation-intent', onNavigationIntent);
      if (dev) {
        windowRef.__homeApp = undefined;
        windowRef.__worksApp = undefined;
      }
    },
  };
}
```

- [ ] **Step 4: Convert Home main into a mount function**

Replace the bootstrapping lines at the end of `src/home/main.js` with:

```js
export function mountHome(root, options) {
  return createHomeApp(root, options);
}
```

Keep all existing font and CSS imports in the file. Remove the direct query, direct `createHomeApp` call, and direct DEV inspection assignment.

- [ ] **Step 5: Add the site entry**

Create `src/site/main.js`:

```js
import '@fontsource-variable/caveat';
import '../works/works.css';
import { mountHome } from '../home/main.js';
import { createWorksPage } from '../works/works.js';
import { createHashWorksBridge } from './hash-works-bridge.js';

const root = document.querySelector('#app');
const bridge = createHashWorksBridge({
  root,
  mountHome,
  mountWorks: createWorksPage,
  dev: import.meta.env.DEV,
});
bridge.start();
if (import.meta.env.DEV) window.__siteBridge = bridge;
```

Change the script in `index.html` to:

```html
<script type="module" src="/src/site/main.js"></script>
```

- [ ] **Step 6: Verify focused Unit, Home E2E, and build**

```powershell
npx.cmd vitest run tests/unit/hash-works-bridge.test.js tests/unit/home-state.test.js
npx.cmd playwright test tests/e2e/home-intro.spec.js tests/e2e/home-desktop.spec.js tests/e2e/home-exit-loop.spec.js --workers=1
npm.cmd run build
```

Expected: bridge tests, existing Home flows, and the three-entry build pass.

- [ ] **Step 7: Review and commit**

```powershell
git diff --check
git diff -- index.html src/home/main.js src/site tests/unit/hash-works-bridge.test.js
git add index.html src/home/main.js src/site tests/unit/hash-works-bridge.test.js
git commit -m "feat: add minimal works hash bridge"
```

---

### Task 5: Connect OS navigation and complete Works E2E semantics

**Files:**

- Modify: `src/home/window-resources.js`
- Modify: `tests/unit/window-resources.test.js`
- Modify: `tests/e2e/home-windows.spec.js`
- Modify: `tests/e2e/works.spec.js`

**Interfaces:**

- Consumes the existing `home:navigation-intent` event with `{ target: 'works' }`.
- Produces an OS-to-`/#works` navigation path without changing `window-manager.js`.

- [ ] **Step 1: Update failing window resource expectations first**

In `tests/unit/window-resources.test.js`, change the Project Library assertion from future wording to:

```js
expect(html).toContain('data-goto="works"');
expect(html).toContain('Works Portfolio');
```

In `tests/e2e/home-windows.spec.js`, replace the existing “navigation intent does not navigate” assertion with:

```js
await library.locator('[data-goto="works"]').click();
await expect(page).toHaveURL(/\/#works$/);
await expect(page.getByTestId('works-page')).toBeVisible();
```

Run:

```powershell
npx.cmd vitest run tests/unit/window-resources.test.js
npx.cmd playwright test tests/e2e/home-windows.spec.js --grep "delegates" --workers=1
```

Expected: FAIL because the content still says Future Works and the bridge has not yet been verified through the OS flow.

- [ ] **Step 2: Update only the trusted Project Library copy**

In `src/home/window-resources.js`, change:

```html
<button type="button" data-goto="works"><span>GO</span>Future Works</button>
```

to:

```html
<button type="button" data-goto="works"><span>GO</span>Works Portfolio</button>
```

Do not change event names, detail shape, delegation, or window behavior.

- [ ] **Step 3: Add complete Works navigation E2E cases**

Append to `tests/e2e/works.spec.js`:

```js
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
}

test('mounts the same Works module at /#works', async ({ page }) => {
  await page.goto('/#works');
  await expect(page.getByTestId('works-page')).toBeVisible();
  expect(await page.evaluate(() => window.__worksApp.getSnapshot()))
    .toMatchObject({ mode: 'embedded', workflowCount: 3, dimensionCount: 4 });
});

test('navigates from the OS Project Library and browser Back returns Home', async ({ page }) => {
  await openDesktop(page);
  await page.locator('[data-desktop-icon="project-library"]').dblclick();
  await page.locator('[data-window-resource="project-library"] [data-goto="works"]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('home-experience')).toBeVisible();
});

test('returns to Home from the embedded and standalone mastheads', async ({ page }) => {
  await page.goto('/#works');
  await page.locator('.works-masthead__home').click();
  await expect(page).not.toHaveURL(/#works$/);
  await expect(page.getByTestId('home-experience')).toBeVisible();

  await page.goto('/works.html');
  await expect(page.locator('.works-masthead__home')).toHaveAttribute('href', '/');
});

test('ignores repeated #works synchronization without remounting', async ({ page }) => {
  await page.goto('/#works');
  const sameController = await page.evaluate(() => {
    const before = window.__worksApp;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return window.__worksApp === before;
  });
  expect(sameController).toBe(true);
});
```

- [ ] **Step 4: Run navigation regression**

```powershell
npx.cmd vitest run tests/unit/window-resources.test.js tests/unit/hash-works-bridge.test.js
npx.cmd playwright test tests/e2e/works.spec.js tests/e2e/home-windows.spec.js --workers=1
```

Expected: all navigation and window tests pass.

- [ ] **Step 5: Review and commit**

```powershell
git diff --check
git diff -- src/home/window-resources.js tests/unit/window-resources.test.js tests/e2e/home-windows.spec.js tests/e2e/works.spec.js
git add src/home/window-resources.js tests/unit/window-resources.test.js tests/e2e/home-windows.spec.js tests/e2e/works.spec.js
git commit -m "feat: connect works entries and os navigation"
```

---

### Task 6: Verify responsive behavior and approve Works visuals

**Files:**

- Modify: `tests/e2e/works.spec.js`
- Modify: `tests/visual/home.visual.spec.js`
- Create: four PNG files under `tests/visual/home.visual.spec.js-snapshots/`
- Modify: `src/works/works.css` only when a failing test or visual inspection demonstrates a defect

**Interfaces:**

- Consumes `/works.html` as the deterministic visual entry.
- Produces four reviewed Windows Chromium baselines.

- [ ] **Step 1: Add the failing responsive and error matrix**

Append to `tests/e2e/works.spec.js`:

```js
for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`keeps the complete Works index usable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/works.html');
    await expect(page.locator('[data-workflow-column]')).toHaveCount(3);
    await expect(page.locator('[data-works-dimension]')).toHaveCount(4);
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
}

test('uses one workflow column and one card column on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/works.html');
  const workflowColumns = await page.locator('[data-workflow-column]').evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().left)));
  expect(new Set(workflowColumns).size).toBe(1);
  const dimensionColumns = await page.locator('[data-works-dimension]').evaluateAll((elements) =>
    elements.map((element) => Math.round(element.getBoundingClientRect().left)));
  expect(new Set(dimensionColumns).size).toBe(1);
  const smallestTarget = await page.locator('a[data-work-item]').evaluateAll((elements) =>
    Math.min(...elements.map((element) => element.getBoundingClientRect().height)));
  expect(smallestTarget).toBeGreaterThanOrEqual(44);
});

test('reports zero page and console errors on standalone and embedded Works', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  await page.goto('/works.html');
  await page.goto('/#works');
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
```

- [ ] **Step 2: Run Works E2E and fix only demonstrated CSS defects**

```powershell
npx.cmd playwright test tests/e2e/works.spec.js --workers=1
```

Expected: pass after approved CSS values provide single-column mobile layout, 44px targets, and zero overflow.

- [ ] **Step 3: Add four deterministic visual cases**

Append to `tests/visual/home.visual.spec.js`:

```js
async function openVisualWorks(page, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/works.html');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Caveat', '500 16px "Caveat Variable"', 'Practice'],
      ['Fira Code', '500 16px "Fira Code Variable"', 'PORTFOLIO'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Learning'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({
      name,
      loaded: document.fonts.check(spec, sample),
    }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
}

test('Works portfolio at 1440x900', async ({ page }) => {
  await openVisualWorks(page, { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('works-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('Works portfolio at 1280x720', async ({ page }) => {
  await openVisualWorks(page, { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('works-1280x720.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});

test('Works portfolio at 390x844', async ({ page }) => {
  await openVisualWorks(page, { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('works-390x844.png', {
    animations: 'disabled', fullPage: true, maxDiffPixels: 100,
  });
});

test('Works implemented item focus state at 1440x900', async ({ page }) => {
  await openVisualWorks(page, { width: 1440, height: 900 });
  await page.locator('[data-work-item="infinite-canvas"]').focus();
  await expect(page).toHaveScreenshot('works-item-focus-1440x900.png', {
    animations: 'disabled', maxDiffPixels: 100,
  });
});
```

- [ ] **Step 4: Generate and inspect visual baselines**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --update-snapshots --workers=1
```

Inspect all four new PNGs. Confirm handwritten title scale, subtitle tracking, workflow alignment, yellow rules, card spacing, item focus restraint, mobile single-column rhythm, and no clipping.

- [ ] **Step 5: Run visual regression without update mode and commit**

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --workers=1
git diff --check
git add src/works/works.css tests/e2e/works.spec.js tests/visual/home.visual.spec.js tests/visual/home.visual.spec.js-snapshots
git commit -m "test: approve works portfolio visuals"
```

---

### Task 7: Run the full gate and record first-batch verification

**Files:**

- Create: `docs/superpowers/plans/2026-07-14-works-portfolio-first-batch-verification.md`
- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`

**Interfaces:**

- Produces the accepted Stage 4 first-batch base for the static content foundation batch.

- [ ] **Step 1: Check generated inventory**

```powershell
npm.cmd run portfolio:inventory:check
```

Record the source status, route count, page-type counts, and Canvas implemented/matched state.

- [ ] **Step 2: Run all Unit tests**

```powershell
npm.cmd test
```

Record exact test-file count, test count, and duration.

- [ ] **Step 3: Run full E2E and independent performance**

```powershell
npm.cmd run test:e2e
```

Record non-performance E2E count, Canvas performance count, elapsed result, layer mutation count, and long-task result.

- [ ] **Step 4: Run complete visual regression**

```powershell
npm.cmd run test:visual
```

Record total count and the four approved Works baseline names.

- [ ] **Step 5: Run the three-entry production build**

```powershell
npm.cmd run build
Get-ChildItem dist
```

Expected:

```text
dist/index.html
dist/works.html
dist/infinite-canvas.html
```

- [ ] **Step 6: Audit scope and rules**

```powershell
git diff --check
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
git diff --name-status feature/os-home...HEAD
git diff --name-only feature/os-home...HEAD -- src/canvas src/styles/canvas.css
rg --files src | rg 'content|dashboards|knowledge-network|design-showcase|history-pages|reference-loader'
git status --short
```

Expected: no Canvas implementation changes and no second-batch or later Stage 4 modules.

- [ ] **Step 7: Write the verification document**

Create `docs/superpowers/plans/2026-07-14-works-portfolio-first-batch-verification.md` containing:

- implementation base and final commit;
- target-site audit date and captured/provisional status;
- route count and page-type counts;
- generated inventory command result;
- Unit, E2E, performance, visual, and build results;
- `/works.html`, `/#works`, OS intent, Back, external, placeholder, Canvas, responsive, error, and overflow results;
- four visual baseline names and review result;
- Home Stage 3 and Infinite Canvas regression result;
- matching rules hash;
- confirmation that no detail page, full Router, reference loader, CMS, backend, or new OS/Canvas capability was implemented.

- [ ] **Step 8: Mark the first batch complete**

Update `CLAUDE.md` to state that Stage 4 first batch is complete and the next unimplemented Stage 4 scope is the static detail-page foundation. Regenerate `AGENTS.md`:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

- [ ] **Step 9: Commit final verification**

```powershell
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-works-portfolio-first-batch-verification.md
git commit -m "docs: mark works portfolio first batch complete"
git status --short
```

Expected: worktree clean. Do not merge into the Stage 4 integration branch without explicit user approval.

## Completion gate

The first batch is complete only when:

- the current public route set has been audited or explicitly marked provisional;
- registry and generated Markdown inventory are synchronized;
- Works has three workflow columns, four data-driven dimensions, and honest link semantics;
- `/works.html`, `/#works`, OS navigation, browser Back, and Home return work;
- 1440×900, 1280×720, and 390×844 pass without horizontal overflow;
- four Works visual baselines are reviewed;
- all Unit, E2E, visual, performance, and three-entry build gates pass;
- Home Stage 3 and Infinite Canvas remain green;
- no detail pages or later-batch modules exist;
- rules match and the worktree is clean.

Stop after this gate and request explicit approval before merging or beginning the Stage 4 static detail-page foundation.
