# Portfolio Knowledge Network Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the single Stage 4 B5A knowledge-network route as an original deterministic concept graph on desktop and an accessible filtered concept list on mobile, then activate the Works link and reach `implemented + matched` with complete evidence.

**Architecture:** A thin static HTML entry mounts one isolated `src/knowledge-network/` runtime. Frozen data, pure state, and pure geometry feed two mutually exclusive renderers: an HTML-node/SVG-edge desktop graph and a semantic mobile list. The module does not reuse Dashboard, Article, Design Showcase, History, or Infinite Canvas controllers.

**Tech Stack:** Vanilla JavaScript, DOM rendering, SVG, CSS transforms, Vite, Vitest, Playwright, PowerShell, Git.

## Global Constraints

- Execute only after the Stage 4 Monitor has registered `S4-B5A` as the current `in-progress` unit and `S4-B4` is `integrated` with a passing post-merge gate.
- Use `superpowers:executing-plans` for Inline Execution when the Monitor launches this child unless the user explicitly changes the approved execution method.
- Create the implementation worktree from the Monitor-recorded latest `feature/works-portfolio` base, not from the planning commit.
- Implement only `/knowledge-library-network.html` and the approved `src/knowledge-network/**` module.
- Use exactly 16 original learning concepts, 12 original resources, four approved categories, and 20 valid undirected edges.
- Desktop uses fixed normalized coordinates, category filters, one active concept, a detail inspector, basic background pan, and Reset view.
- Do not add zoom, free node dragging, force simulation, minimap, editing, persistence, search, import/export, APIs, or a graph library.
- Mobile at 390×844 mounts the semantic list renderer, not a compressed or hidden interactive desktop graph.
- Use only original generic learning copy and project-owned assets; do not copy Esther's text, books, quotes, avatar, logo, screenshots, or brand graphics.
- Public reference screenshots stay under the ignored `.superpowers/reference/stage-four-knowledge-network/` directory.
- Do not use `innerHTML`, `insertAdjacentHTML`, `eval`, `new Function`, remote runtime data, or remote scripts.
- Do not modify product code under `src/home/**`, `src/canvas/**`, `src/content/**`, `src/dashboards/**`, `src/design-showcase/**`, `src/history-pages/**`, or `src/styles/canvas.css`.
- Use TDD for every product change: failing test, minimum implementation, related tests, `git diff --check`, scope review, task-level commit.
- Edit only `CLAUDE.md` for rule changes, then run `scripts/sync-agent-rules.ps1`; never edit `AGENTS.md` directly.
- Do not update the Stage 4 Monitor from the child implementation worktree. The Monitor remains the only registration and integration owner.

## Planned File Map

### Knowledge-network runtime

```text
src/knowledge-network/main.js                    # entry mount and readable fallback
src/knowledge-network/network-data.js            # frozen original data and validation
src/knowledge-network/network-state.js           # reducer and selectors
src/knowledge-network/network-geometry.js        # normalized points, paths, focus offsets, pan clamp
src/knowledge-network/network-page.js            # shell, filters, responsive renderer lifecycle, live region
src/knowledge-network/network-graph.js           # desktop SVG edges, DOM nodes, inspector, pan lifecycle
src/knowledge-network/network-list.js            # mobile filtered list and one expanded concept
src/knowledge-network/knowledge-network.css      # scoped desktop/mobile visual system
```

### Static entry and asset

```text
knowledge-library-network.html
public/assets/learning-placeholders/knowledge-network-og.svg
```

### Tests and evidence

```text
tests/unit/knowledge-network-data.test.js
tests/unit/knowledge-network-state.test.js
tests/unit/knowledge-network-geometry.test.js
tests/e2e/knowledge-network.spec.js
tests/visual/knowledge-network.visual.spec.js
tests/visual/knowledge-network.visual.spec.js-snapshots/
docs/learning/knowledge-network-reference-audit.md
docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md
```

### Shared registry and build files

```text
src/portfolio/route-registry.js
src/portfolio/registry-validation.js
vite.config.js
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js
tests/e2e/entries.spec.js
tests/e2e/works.spec.js
docs/learning/internal-route-inventory.md
CLAUDE.md
AGENTS.md
```

---

### Task 1: Pass the launch gate and commit the reference audit

**Files:**
- Read: `CLAUDE.md`
- Read: `AGENTS.md`
- Read: `docs/superpowers/specs/2026-07-14-stage-four-portfolio-design.md`
- Read: `docs/superpowers/specs/2026-07-14-stage-four-execution-roadmap-design.md`
- Read: `docs/superpowers/specs/2026-07-14-portfolio-knowledge-network-design.md`
- Read: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`
- Read: `docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md`
- Create: `docs/learning/knowledge-network-reference-audit.md`

**Interfaces:**
- Consumes: Monitor launch evidence, the integrated B4 Verification, current route inventory, public reference behavior, and rule hashes.
- Produces: a clean validated implementation baseline and a committed textual audit; no product code.

- [ ] **Step 1: Verify the child branch, Monitor row, dependency, base commit, and rule mirror**

Run from `E:\Projects\design-website\.worktrees\portfolio-knowledge-network`:

```powershell
$ErrorActionPreference = 'Stop'
$monitor = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
$status = git status --short --branch
$status
if ($status[0] -notmatch '^## feature/portfolio-knowledge-network') {
  throw 'Wrong implementation branch'
}
if ($status.Count -ne 1) { throw 'Implementation worktree is not clean' }

$monitorText = Get-Content -Raw $monitor
if ($monitorText -notmatch 'currentCursor: S4-B5A') { throw 'Monitor cursor is not S4-B5A' }
if ($monitorText -notmatch 'currentManagedUnit: S4-B5A') { throw 'S4-B5A is not the active managed unit' }
$block = [regex]::Match($monitorText, '(?s)### S4-B5A.*?(?=### S4-B5B)').Value
if ($block -notmatch 'status: in-progress') { throw 'S4-B5A is not in-progress' }
if ($block -notmatch 'specApproval: approved') { throw 'S4-B5A Spec is not approved' }
if ($block -notmatch 'planApproval: approved') { throw 'S4-B5A Plan is not approved' }
if ($block -notmatch 'baseCommit: ([0-9a-f]{7,40})') { throw 'S4-B5A baseCommit is missing' }
$expectedBase = $Matches[1]
$launchCommit = (git rev-parse HEAD).Trim()
$integrationHead = (git rev-parse feature/works-portfolio).Trim()
if ($launchCommit -ne $integrationHead) {
  throw "Child launch $launchCommit does not match integration launch $integrationHead"
}
$launchParents = @(((git show -s --format='%P' $launchCommit).Trim() -split ' ') | Where-Object { $_ })
if ($launchParents.Count -ne 1) { throw 'Monitor launch commit must have exactly one parent' }
$actualBase = $launchParents[0]
if (-not $actualBase.StartsWith($expectedBase) -and -not $expectedBase.StartsWith($actualBase)) {
  throw "Child base $actualBase does not match Monitor base $expectedBase"
}
$launchChanges = @(git diff --name-only $actualBase $launchCommit)
if ($launchChanges.Count -ne 1 -or $launchChanges[0] -ne $monitor) {
  throw 'Launch commit contains changes outside the Stage 4 Monitor'
}

$b4 = [regex]::Match($monitorText, '(?s)### S4-B4.*?(?=### S4-B5A)').Value
if ($b4 -notmatch 'status: integrated' -or $b4 -notmatch 'postMergeGate: passed') {
  throw 'S4-B4 is not integrated with a passing post-merge gate'
}

$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Expected: the child worktree is clean, the current branch is `feature/portfolio-knowledge-network`, the Monitor row is approved and `in-progress`, B4 is integrated, the child HEAD matches the integration launch commit, the launch commit's sole parent matches the recorded base, the launch diff contains only the Monitor, and the rule hashes match.

- [ ] **Step 2: Run and record the inherited baseline gate**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
git diff --check
git status --short
```

Expected: every inherited command passes and `git status --short` is empty. Record the literal Unit, E2E, Canvas performance, visual, and HTML build counts in working notes for the final Verification. If any inherited failure exists, stop before product changes.

- [ ] **Step 3: Re-audit the public reference at desktop and mobile sizes**

```powershell
$url = 'https://hiesther.me/tutorials/09-%E5%BF%83%E7%90%86%E5%AD%A6%E4%B9%A6%E5%BA%93%E7%9F%A5%E8%AF%86%E7%BD%91%E7%BB%9C.html'
$session = 'b5a-reference-audit'
$ignored = '.superpowers/reference/stage-four-knowledge-network'
New-Item -ItemType Directory -Force $ignored | Out-Null
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session open $url
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session resize 1440 900
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session snapshot
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session screenshot
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session find '观点网络'
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session run-code "await page.getByRole('button', { name: /观点网络/ }).click()"
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session snapshot
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session screenshot
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session resize 390 844
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session snapshot
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session screenshot
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session console error
npx.cmd --yes --package @playwright/cli playwright-cli -s=$session close
$source = Join-Path (Get-Location) '.playwright-cli'
$root = (Resolve-Path '.').Path
if (Test-Path -LiteralPath $source) {
  $resolvedSource = (Resolve-Path -LiteralPath $source).Path
  $resolvedIgnored = (Resolve-Path -LiteralPath $ignored).Path
  if (-not $resolvedSource.StartsWith($root, [System.StringComparison]::OrdinalIgnoreCase)) {
    throw 'Refusing to clean browser artifacts outside the worktree'
  }
  Get-ChildItem -LiteralPath $resolvedSource -File | Move-Item -Destination $resolvedIgnored
  Remove-Item -LiteralPath $resolvedSource -Recurse -Force
}
```

Expected current facts: the public page opens a branded bookshelf by default, exposes a bookshelf/network switch, renders concept nodes and lines in the network view, opens a floating detail panel after node selection, fades unrelated nodes, and compresses the desktop graph into an overlapping mobile canvas instead of providing a true mobile reflow. If the page now requires editing, live data, free dragging, zoom, or another material capability, stop and request `needs-refresh`.

- [ ] **Step 4: Write the exact textual audit**

Create `docs/learning/knowledge-network-reference-audit.md` with this content, updating only factual availability details if the fresh audit differs without changing scope:

```markdown
# Knowledge Network Reference Audit

## Audit Context

- Source: `https://hiesther.me/tutorials/09-心理学书库知识网络.html`
- Audited viewports: 1440×900 and 390×844
- Purpose: structure, interaction-scale, and visual-relationship reference only
- Product-content policy: no personal copy, books, quotes, avatar, logo, screenshots, or brand assets are copied into the local product

## Availability

The public route was reachable and exposed two top-level modes: a bookshelf and a concept network. The local Stage 4 route intentionally implements only the approved knowledge-network experience.

## Desktop Findings

- The network is the dominant visual surface inside a restrained page shell.
- Concept nodes use two primary color families, varied size, short labels, and light relationship lines.
- Selecting a node emphasizes its immediate relationships, reduces unrelated emphasis, and opens a detail panel containing related source material.
- The reference does not provide an approved category-filter contract suitable for direct reuse; the local product adds an original accessible category fieldset defined by the B5A Spec.
- The local interpretation replaces the floating overlay with a persistent side inspector so detail does not obscure the central graph.

## Mobile Findings

- The public page compresses the desktop graph into a narrow viewport.
- Labels overlap, edge density remains high, and scanning order becomes unclear.
- The local product deliberately replaces this behavior with a filtered semantic concept list and one expanded concept at a time.

## Approved Local Interpretation

- One original route with no bookshelf mode.
- Sixteen fixed learning-concept nodes, twelve generic learning resources, four categories, and twenty deterministic edges.
- HTML buttons above an SVG edge layer.
- Category filtering, one active concept, a side inspector, background pan, and Reset view on desktop.
- A semantic filtered list on mobile.
- No graph library, force simulation, zoom, node editing, persistence, or network data.

## Scope Conclusion

The fresh audit remains compatible with the approved B5A Spec. Public reference screenshots remain ignored local evidence and are not product assets.
```

- [ ] **Step 5: Validate and commit the audit**

```powershell
git diff --check
git status --short
git add docs/learning/knowledge-network-reference-audit.md
git commit -m "docs: audit knowledge network reference"
git status --short --branch
```

Expected: one committed audit file and a clean child worktree.

---

### Task 2: Define and validate the frozen original network data

**Files:**
- Create: `src/knowledge-network/network-data.js`
- Create: `tests/unit/knowledge-network-data.test.js`

**Interfaces:**
- Consumes: no product runtime; static original data only.
- Produces: `NETWORK_DATA`, `validateNetworkData(data)`, `assertNetworkData(data)`, and `getNetworkConcept(id, data)` for all later tasks.

- [ ] **Step 1: Write the failing data-contract tests**

Create `tests/unit/knowledge-network-data.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  NETWORK_DATA,
  assertNetworkData,
  getNetworkConcept,
  validateNetworkData,
} from '../../src/knowledge-network/network-data.js';

describe('knowledge network data', () => {
  it('defines the approved fixed dataset and freezes it deeply', () => {
    expect(validateNetworkData(NETWORK_DATA)).toEqual([]);
    expect(NETWORK_DATA.categories).toHaveLength(4);
    expect(NETWORK_DATA.concepts).toHaveLength(16);
    expect(NETWORK_DATA.resources).toHaveLength(12);
    expect(NETWORK_DATA.edges).toHaveLength(20);
    expect(NETWORK_DATA.categories.map((item) => item.id)).toEqual([
      'foundations', 'practice', 'reflection', 'systems',
    ]);
    expect(Object.isFrozen(NETWORK_DATA)).toBe(true);
    expect(Object.isFrozen(NETWORK_DATA.concepts[0].resourceIds)).toBe(true);
  });

  it('keeps four concepts in every category and resolves concepts safely', () => {
    for (const category of NETWORK_DATA.categories) {
      expect(NETWORK_DATA.concepts.filter((item) => item.categoryId === category.id))
        .toHaveLength(4);
    }
    expect(getNetworkConcept('metacognition')).toMatchObject({
      label: 'Metacognition',
      categoryId: 'reflection',
    });
    expect(getNetworkConcept('missing')).toBeNull();
  });

  it('rejects invalid references, coordinates, duplicate undirected edges, and markup', () => {
    const invalid = structuredClone(NETWORK_DATA);
    invalid.concepts[0].x = 2;
    invalid.concepts[1].resourceIds = ['missing-resource'];
    invalid.resources[0].title = '<script>alert(1)</script>';
    invalid.edges.push({
      id: 'reverse-edge',
      sourceId: invalid.edges[0].targetId,
      targetId: invalid.edges[0].sourceId,
      relationship: 'supports',
    });
    expect(validateNetworkData(invalid)).toEqual(expect.arrayContaining([
      'concept curiosity.x must be between 0 and 1',
      'concept questioning references unknown resource: missing-resource',
      'resource question-ladder.title must not contain markup or executable URLs',
      'duplicate undirected edge: curiosity|questioning',
      'network must define exactly 20 edges',
    ]));
  });

  it('rejects unexpected fields and unsupported enums', () => {
    const invalid = structuredClone(NETWORK_DATA);
    invalid.categories[0].tone = 'neon';
    invalid.concepts[0].size = 'huge';
    invalid.edges[0].relationship = 'owns';
    invalid.concepts[0].html = '<b>unsafe</b>';
    expect(validateNetworkData(invalid)).toEqual(expect.arrayContaining([
      'category foundations.tone is invalid: neon',
      'concept curiosity.size is invalid: huge',
      'edge curiosity-questioning.relationship is invalid: owns',
      'concept curiosity has unexpected field: html',
    ]));
  });

  it('contains only original generic learning copy', () => {
    const copy = JSON.stringify(NETWORK_DATA);
    expect(copy).not.toMatch(/Esther|Bookshelf|心理学|被讨厌的勇气|hiesther\.me/i);
  });

  it('throws one readable assertion error for invalid data', () => {
    expect(() => assertNetworkData({})).toThrow(/Invalid knowledge network data:/);
  });
});
```

- [ ] **Step 2: Run the test to verify the module is missing**

```powershell
npm.cmd test -- tests/unit/knowledge-network-data.test.js
```

Expected: FAIL because `src/knowledge-network/network-data.js` does not exist.

- [ ] **Step 3: Implement the complete frozen data module**

Create `src/knowledge-network/network-data.js`:

```js
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORY_IDS = new Set(['foundations', 'practice', 'reflection', 'systems']);
const TONES = new Set(['blue', 'gold', 'green', 'coral']);
const SIZES = new Set(['small', 'medium', 'large']);
const RESOURCE_TYPES = new Set(['field-note', 'practice-guide', 'reference-card', 'case-study']);
const RELATIONSHIPS = new Set(['supports', 'reinforces', 'contrasts']);

const TOP_KEYS = ['id', 'eyebrow', 'title', 'summary', 'categories', 'concepts', 'resources', 'edges'];
const CATEGORY_KEYS = ['id', 'label', 'shortLabel', 'description', 'tone'];
const CONCEPT_KEYS = ['id', 'label', 'summary', 'categoryId', 'x', 'y', 'size', 'resourceIds'];
const RESOURCE_KEYS = ['id', 'type', 'title', 'summary'];
const EDGE_KEYS = ['id', 'sourceId', 'targetId', 'relationship'];

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
}

function unexpectedFields(value, allowed, prefix, errors) {
  Object.keys(value ?? {}).forEach((key) => {
    if (!allowed.includes(key)) errors.push(`${prefix} has unexpected field: ${key}`);
  });
}

function validateId(value, prefix, errors) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    errors.push(`${prefix} must use lowercase kebab-case`);
  }
}

function validateCopy(value, prefix, errors) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${prefix} must be a non-empty string`);
    return;
  }
  if (/<[^>]+>|javascript:/i.test(value)) {
    errors.push(`${prefix} must not contain markup or executable URLs`);
  }
}

function duplicateIds(items, label, errors) {
  const seen = new Set();
  items.forEach((item) => {
    if (seen.has(item.id)) errors.push(`duplicate ${label} id: ${item.id}`);
    seen.add(item.id);
  });
}

export function validateNetworkData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['network data must be an object'];
  }

  const errors = [];
  unexpectedFields(data, TOP_KEYS, 'network data', errors);
  validateId(data.id, 'network data.id', errors);
  ['eyebrow', 'title', 'summary'].forEach((field) => validateCopy(data[field], `network data.${field}`, errors));

  for (const field of ['categories', 'concepts', 'resources', 'edges']) {
    if (!Array.isArray(data[field])) errors.push(`network data.${field} must be an array`);
  }
  if (errors.some((error) => error.endsWith('must be an array'))) return errors;

  if (data.categories.length !== 4) errors.push('network must define exactly 4 categories');
  if (data.concepts.length !== 16) errors.push('network must define exactly 16 concepts');
  if (data.resources.length !== 12) errors.push('network must define exactly 12 resources');
  if (data.edges.length !== 20) errors.push('network must define exactly 20 edges');

  duplicateIds(data.categories, 'category', errors);
  duplicateIds(data.concepts, 'concept', errors);
  duplicateIds(data.resources, 'resource', errors);
  duplicateIds(data.edges, 'edge', errors);

  const categoryIds = new Set(data.categories.map((item) => item.id));
  const conceptIds = new Set(data.concepts.map((item) => item.id));
  const resourceIds = new Set(data.resources.map((item) => item.id));

  data.categories.forEach((category) => {
    const prefix = `category ${category.id}`;
    unexpectedFields(category, CATEGORY_KEYS, prefix, errors);
    validateId(category.id, `${prefix}.id`, errors);
    ['label', 'shortLabel', 'description'].forEach((field) => validateCopy(category[field], `${prefix}.${field}`, errors));
    if (!CATEGORY_IDS.has(category.id)) errors.push(`${prefix}.id is not approved: ${category.id}`);
    if (!TONES.has(category.tone)) errors.push(`${prefix}.tone is invalid: ${category.tone}`);
  });

  for (const id of CATEGORY_IDS) {
    if (!categoryIds.has(id)) errors.push(`missing approved category: ${id}`);
    if (data.concepts.filter((item) => item.categoryId === id).length !== 4) {
      errors.push(`category ${id} must define exactly 4 concepts`);
    }
  }

  data.resources.forEach((resource) => {
    const prefix = `resource ${resource.id}`;
    unexpectedFields(resource, RESOURCE_KEYS, prefix, errors);
    validateId(resource.id, `${prefix}.id`, errors);
    ['title', 'summary'].forEach((field) => validateCopy(resource[field], `${prefix}.${field}`, errors));
    if (!RESOURCE_TYPES.has(resource.type)) errors.push(`${prefix}.type is invalid: ${resource.type}`);
  });

  data.concepts.forEach((concept) => {
    const prefix = `concept ${concept.id}`;
    unexpectedFields(concept, CONCEPT_KEYS, prefix, errors);
    validateId(concept.id, `${prefix}.id`, errors);
    ['label', 'summary'].forEach((field) => validateCopy(concept[field], `${prefix}.${field}`, errors));
    if (!categoryIds.has(concept.categoryId)) errors.push(`${prefix} references unknown category: ${concept.categoryId}`);
    if (!Number.isFinite(concept.x) || concept.x < 0 || concept.x > 1) errors.push(`${prefix}.x must be between 0 and 1`);
    if (!Number.isFinite(concept.y) || concept.y < 0 || concept.y > 1) errors.push(`${prefix}.y must be between 0 and 1`);
    if (!SIZES.has(concept.size)) errors.push(`${prefix}.size is invalid: ${concept.size}`);
    if (!Array.isArray(concept.resourceIds) || concept.resourceIds.length < 1 || concept.resourceIds.length > 3) {
      errors.push(`${prefix}.resourceIds must contain 1 to 3 ids`);
    } else {
      concept.resourceIds.forEach((id) => {
        if (!resourceIds.has(id)) errors.push(`${prefix} references unknown resource: ${id}`);
      });
    }
  });

  const undirected = new Set();
  data.edges.forEach((edge) => {
    const prefix = `edge ${edge.id}`;
    unexpectedFields(edge, EDGE_KEYS, prefix, errors);
    validateId(edge.id, `${prefix}.id`, errors);
    if (!conceptIds.has(edge.sourceId)) errors.push(`${prefix} references unknown source: ${edge.sourceId}`);
    if (!conceptIds.has(edge.targetId)) errors.push(`${prefix} references unknown target: ${edge.targetId}`);
    if (edge.sourceId === edge.targetId) errors.push(`${prefix} must not self-connect`);
    if (!RELATIONSHIPS.has(edge.relationship)) errors.push(`${prefix}.relationship is invalid: ${edge.relationship}`);
    const key = [edge.sourceId, edge.targetId].sort().join('|');
    if (undirected.has(key)) errors.push(`duplicate undirected edge: ${key}`);
    undirected.add(key);
  });

  return errors;
}

export function assertNetworkData(data) {
  const errors = validateNetworkData(data);
  if (errors.length) throw new Error(`Invalid knowledge network data: ${errors.join('; ')}`);
  return data;
}

const RAW_NETWORK_DATA = {
  id: 'knowledge-library-network',
  eyebrow: 'LEARNING NETWORK / 01',
  title: 'Knowledge Library Network',
  summary: 'Explore how questions, practice, reflection, and systems reinforce one another.',
  categories: [
    { id: 'foundations', label: 'Foundations', shortLabel: 'FOUND', description: 'Concepts that shape attention and understanding.', tone: 'blue' },
    { id: 'practice', label: 'Practice', shortLabel: 'DO', description: 'Ways to turn understanding into repeatable action.', tone: 'gold' },
    { id: 'reflection', label: 'Reflection', shortLabel: 'REFLECT', description: 'Ways to observe, interpret, and synthesize experience.', tone: 'green' },
    { id: 'systems', label: 'Systems', shortLabel: 'SYSTEM', description: 'Structures that keep learning moving over time.', tone: 'coral' },
  ],
  resources: [
    { id: 'question-ladder', type: 'practice-guide', title: 'Question Ladder', summary: 'Move from a broad curiosity to one answerable learning question.' },
    { id: 'attention-budget', type: 'field-note', title: 'Attention Budget', summary: 'Notice what receives focus before adding another task.' },
    { id: 'mental-model-map', type: 'reference-card', title: 'Mental Model Map', summary: 'Name the assumptions that influence a decision.' },
    { id: 'curiosity-log', type: 'field-note', title: 'Curiosity Log', summary: 'Capture recurring questions without turning them into a backlog.' },
    { id: 'practice-loop', type: 'practice-guide', title: 'Practice Loop', summary: 'Plan one attempt, observe the result, and adjust the next attempt.' },
    { id: 'feedback-window', type: 'reference-card', title: 'Feedback Window', summary: 'Ask for feedback while a decision can still change.' },
    { id: 'retrieval-session', type: 'practice-guide', title: 'Retrieval Session', summary: 'Recall an idea before reopening the source.' },
    { id: 'teach-back-script', type: 'practice-guide', title: 'Teach-back Script', summary: 'Explain an idea in plain language and mark the unclear parts.' },
    { id: 'observation-notes', type: 'field-note', title: 'Observation Notes', summary: 'Separate what happened from the interpretation added later.' },
    { id: 'weekly-reflection', type: 'practice-guide', title: 'Weekly Reflection', summary: 'Review evidence, surprises, and one change for the next week.' },
    { id: 'synthesis-board', type: 'case-study', title: 'Synthesis Board', summary: 'Combine notes into one claim, one tension, and one next question.' },
    { id: 'review-rhythm', type: 'reference-card', title: 'Review Rhythm', summary: 'Give captured knowledge a predictable return path.' },
  ],
  concepts: [
    { id: 'curiosity', label: 'Curiosity', summary: 'Treat uncertainty as a direction for inquiry.', categoryId: 'foundations', x: 0.15, y: 0.22, size: 'small', resourceIds: ['curiosity-log', 'question-ladder'] },
    { id: 'questioning', label: 'Questioning', summary: 'Turn a vague interest into a useful question.', categoryId: 'foundations', x: 0.32, y: 0.14, size: 'medium', resourceIds: ['question-ladder', 'mental-model-map'] },
    { id: 'attention', label: 'Attention', summary: 'Choose what deserves focus before adding effort.', categoryId: 'foundations', x: 0.17, y: 0.44, size: 'large', resourceIds: ['attention-budget', 'practice-loop'] },
    { id: 'mental-models', label: 'Mental Models', summary: 'Make the assumptions behind a choice visible.', categoryId: 'foundations', x: 0.35, y: 0.38, size: 'large', resourceIds: ['mental-model-map', 'synthesis-board'] },
    { id: 'deliberate-practice', label: 'Deliberate Practice', summary: 'Work on one specific weakness with immediate evidence.', categoryId: 'practice', x: 0.54, y: 0.16, size: 'large', resourceIds: ['practice-loop', 'feedback-window'] },
    { id: 'feedback-loops', label: 'Feedback Loops', summary: 'Shorten the distance between action and useful correction.', categoryId: 'practice', x: 0.70, y: 0.27, size: 'large', resourceIds: ['feedback-window', 'review-rhythm'] },
    { id: 'retrieval', label: 'Retrieval', summary: 'Strengthen memory by recalling before reviewing.', categoryId: 'practice', x: 0.55, y: 0.45, size: 'medium', resourceIds: ['retrieval-session', 'practice-loop'] },
    { id: 'teach-back', label: 'Teach Back', summary: 'Reveal gaps by explaining an idea simply.', categoryId: 'practice', x: 0.76, y: 0.47, size: 'medium', resourceIds: ['teach-back-script', 'synthesis-board'] },
    { id: 'observation', label: 'Observation', summary: 'Record evidence before explaining it.', categoryId: 'reflection', x: 0.31, y: 0.64, size: 'medium', resourceIds: ['observation-notes', 'attention-budget'] },
    { id: 'journaling', label: 'Journaling', summary: 'Use writing to slow down interpretation.', categoryId: 'reflection', x: 0.46, y: 0.78, size: 'small', resourceIds: ['weekly-reflection', 'observation-notes'] },
    { id: 'metacognition', label: 'Metacognition', summary: 'Notice how a conclusion was reached.', categoryId: 'reflection', x: 0.56, y: 0.62, size: 'large', resourceIds: ['weekly-reflection', 'mental-model-map'] },
    { id: 'synthesis', label: 'Synthesis', summary: 'Combine separate notes into a useful new structure.', categoryId: 'reflection', x: 0.73, y: 0.70, size: 'large', resourceIds: ['synthesis-board', 'teach-back-script'] },
    { id: 'goals', label: 'Goals', summary: 'Set a direction without hiding uncertainty.', categoryId: 'systems', x: 0.18, y: 0.82, size: 'medium', resourceIds: ['review-rhythm', 'question-ladder'] },
    { id: 'routines', label: 'Routines', summary: 'Reduce the effort required to begin again.', categoryId: 'systems', x: 0.35, y: 0.91, size: 'small', resourceIds: ['practice-loop', 'review-rhythm'] },
    { id: 'knowledge-capture', label: 'Knowledge Capture', summary: 'Keep only material that has a return path.', categoryId: 'systems', x: 0.64, y: 0.90, size: 'medium', resourceIds: ['observation-notes', 'synthesis-board'] },
    { id: 'review-cycles', label: 'Review Cycles', summary: 'Return to evidence at a predictable interval.', categoryId: 'systems', x: 0.84, y: 0.82, size: 'large', resourceIds: ['review-rhythm', 'weekly-reflection'] },
  ],
  edges: [
    { id: 'curiosity-questioning', sourceId: 'curiosity', targetId: 'questioning', relationship: 'supports' },
    { id: 'questioning-mental-models', sourceId: 'questioning', targetId: 'mental-models', relationship: 'reinforces' },
    { id: 'curiosity-attention', sourceId: 'curiosity', targetId: 'attention', relationship: 'supports' },
    { id: 'attention-mental-models', sourceId: 'attention', targetId: 'mental-models', relationship: 'reinforces' },
    { id: 'attention-deliberate-practice', sourceId: 'attention', targetId: 'deliberate-practice', relationship: 'supports' },
    { id: 'mental-models-synthesis', sourceId: 'mental-models', targetId: 'synthesis', relationship: 'supports' },
    { id: 'deliberate-practice-feedback-loops', sourceId: 'deliberate-practice', targetId: 'feedback-loops', relationship: 'reinforces' },
    { id: 'deliberate-practice-retrieval', sourceId: 'deliberate-practice', targetId: 'retrieval', relationship: 'supports' },
    { id: 'feedback-loops-teach-back', sourceId: 'feedback-loops', targetId: 'teach-back', relationship: 'supports' },
    { id: 'retrieval-teach-back', sourceId: 'retrieval', targetId: 'teach-back', relationship: 'reinforces' },
    { id: 'observation-journaling', sourceId: 'observation', targetId: 'journaling', relationship: 'supports' },
    { id: 'journaling-metacognition', sourceId: 'journaling', targetId: 'metacognition', relationship: 'reinforces' },
    { id: 'observation-metacognition', sourceId: 'observation', targetId: 'metacognition', relationship: 'supports' },
    { id: 'metacognition-synthesis', sourceId: 'metacognition', targetId: 'synthesis', relationship: 'reinforces' },
    { id: 'goals-routines', sourceId: 'goals', targetId: 'routines', relationship: 'supports' },
    { id: 'routines-review-cycles', sourceId: 'routines', targetId: 'review-cycles', relationship: 'reinforces' },
    { id: 'knowledge-capture-review-cycles', sourceId: 'knowledge-capture', targetId: 'review-cycles', relationship: 'supports' },
    { id: 'synthesis-knowledge-capture', sourceId: 'synthesis', targetId: 'knowledge-capture', relationship: 'supports' },
    { id: 'feedback-loops-review-cycles', sourceId: 'feedback-loops', targetId: 'review-cycles', relationship: 'reinforces' },
    { id: 'curiosity-goals', sourceId: 'curiosity', targetId: 'goals', relationship: 'contrasts' },
  ],
};

export const NETWORK_DATA = deepFreeze(RAW_NETWORK_DATA);
assertNetworkData(NETWORK_DATA);

export function getNetworkConcept(id, data = NETWORK_DATA) {
  return data.concepts.find((concept) => concept.id === id) ?? null;
}
```

- [ ] **Step 4: Run the focused data tests**

```powershell
npm.cmd test -- tests/unit/knowledge-network-data.test.js
```

Expected: PASS, 6 tests.

- [ ] **Step 5: Review and commit the data contract**

```powershell
git diff --check
rg -n "Esther|Bookshelf|心理学|被讨厌的勇气|innerHTML|insertAdjacentHTML|eval\(|new Function" src/knowledge-network tests/unit/knowledge-network-data.test.js
git add src/knowledge-network/network-data.js tests/unit/knowledge-network-data.test.js
git commit -m "feat: define knowledge network data"
```

Expected: the forbidden-content scan returns no matches and the commit contains only the data module and its tests.

---

### Task 3: Implement pure network state and geometry

**Files:**
- Create: `src/knowledge-network/network-state.js`
- Create: `src/knowledge-network/network-geometry.js`
- Create: `tests/unit/knowledge-network-state.test.js`
- Create: `tests/unit/knowledge-network-geometry.test.js`

**Interfaces:**
- Consumes: `NETWORK_DATA` and `getNetworkConcept(id, data)`.
- Produces: `NETWORK_ACTIONS`, `createNetworkState()`, `reduceNetworkState(state, action, data)`, visibility/neighbor selectors, `GRAPH_VIEWBOX`, `mapConceptPoint()`, `createEdgePath()`, `getCategoryFocusOffset()`, and `clampPan()`.

- [ ] **Step 1: Write the failing state tests**

Create `tests/unit/knowledge-network-state.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { NETWORK_DATA } from '../../src/knowledge-network/network-data.js';
import {
  NETWORK_ACTIONS,
  createNetworkState,
  reduceNetworkState,
  selectActiveConcept,
  selectNeighbors,
  selectVisibleConcepts,
  selectVisibleEdges,
} from '../../src/knowledge-network/network-state.js';

describe('knowledge network state', () => {
  it('creates the approved default state', () => {
    expect(createNetworkState()).toEqual({
      categoryId: 'all',
      activeConceptId: null,
      pan: { x: 0, y: 0 },
      viewportMode: 'desktop',
    });
  });

  it('filters nodes and edges without mutating the source data', () => {
    const initial = createNetworkState();
    const next = reduceNetworkState(initial, {
      type: NETWORK_ACTIONS.FILTER_CATEGORY,
      categoryId: 'practice',
    });
    expect(selectVisibleConcepts(NETWORK_DATA, next)).toHaveLength(4);
    expect(selectVisibleConcepts(NETWORK_DATA, next).every((item) => item.categoryId === 'practice')).toBe(true);
    expect(selectVisibleEdges(NETWORK_DATA, next).every((edge) => (
      ['deliberate-practice', 'feedback-loops', 'retrieval', 'teach-back'].includes(edge.sourceId)
      && ['deliberate-practice', 'feedback-loops', 'retrieval', 'teach-back'].includes(edge.targetId)
    ))).toBe(true);
    expect(initial).toEqual(createNetworkState());
  });

  it('clears an active concept when a filter hides it', () => {
    const selected = reduceNetworkState(createNetworkState(), {
      type: NETWORK_ACTIONS.SELECT_CONCEPT,
      conceptId: 'curiosity',
    });
    const filtered = reduceNetworkState(selected, {
      type: NETWORK_ACTIONS.FILTER_CATEGORY,
      categoryId: 'practice',
    });
    expect(filtered.activeConceptId).toBeNull();
  });

  it('selects on desktop, toggles on mobile, and preserves intent across modes', () => {
    const selected = reduceNetworkState(createNetworkState(), {
      type: NETWORK_ACTIONS.SELECT_CONCEPT,
      conceptId: 'metacognition',
    });
    const mobile = reduceNetworkState(selected, {
      type: NETWORK_ACTIONS.SET_VIEWPORT_MODE,
      viewportMode: 'mobile',
    });
    expect(mobile).toMatchObject({ activeConceptId: 'metacognition', pan: { x: 0, y: 0 } });
    const closed = reduceNetworkState(mobile, {
      type: NETWORK_ACTIONS.TOGGLE_CONCEPT,
      conceptId: 'metacognition',
    });
    expect(closed.activeConceptId).toBeNull();
  });

  it('returns active details and stable neighbor relationships', () => {
    const state = { ...createNetworkState(), activeConceptId: 'metacognition' };
    expect(selectActiveConcept(NETWORK_DATA, state)?.label).toBe('Metacognition');
    expect(selectNeighbors(NETWORK_DATA, 'metacognition').map((item) => item.concept.id)).toEqual([
      'journaling', 'observation', 'synthesis',
    ]);
  });

  it('ignores invalid categories, concepts, modes, and actions', () => {
    const state = createNetworkState();
    expect(reduceNetworkState(state, { type: NETWORK_ACTIONS.FILTER_CATEGORY, categoryId: 'missing' })).toBe(state);
    expect(reduceNetworkState(state, { type: NETWORK_ACTIONS.SELECT_CONCEPT, conceptId: 'missing' })).toBe(state);
    expect(reduceNetworkState(state, { type: NETWORK_ACTIONS.SET_VIEWPORT_MODE, viewportMode: 'watch' })).toBe(state);
    expect(reduceNetworkState(state, { type: 'UNKNOWN' })).toBe(state);
  });
});
```

- [ ] **Step 2: Write the failing geometry tests**

Create `tests/unit/knowledge-network-geometry.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  GRAPH_VIEWBOX,
  clampPan,
  createEdgePath,
  getCategoryFocusOffset,
  mapConceptPoint,
} from '../../src/knowledge-network/network-geometry.js';

describe('knowledge network geometry', () => {
  it('maps normalized points into the fixed SVG viewBox', () => {
    expect(GRAPH_VIEWBOX).toEqual({ width: 1000, height: 700 });
    expect(mapConceptPoint({ x: 0.25, y: 0.5 })).toEqual({ x: 250, y: 350 });
  });

  it('creates deterministic straight edge paths', () => {
    expect(createEdgePath({ x: 0.1, y: 0.2 }, { x: 0.7, y: 0.8 }))
      .toBe('M 100 140 L 700 560');
  });

  it('returns approved category focus offsets without exposing mutable state', () => {
    expect(getCategoryFocusOffset('all')).toEqual({ x: 0, y: 0 });
    expect(getCategoryFocusOffset('practice')).toEqual({ x: -90, y: 55 });
    const offset = getCategoryFocusOffset('practice');
    offset.x = 999;
    expect(getCategoryFocusOffset('practice')).toEqual({ x: -90, y: 55 });
  });

  it('clamps pan to keep at least thirty-five percent visible', () => {
    expect(clampPan({ x: 1000, y: -1000 }, { width: 800, height: 600 }))
      .toEqual({ x: 520, y: -390 });
    expect(clampPan({ x: Number.NaN, y: Infinity }, { width: 800, height: 600 }))
      .toEqual({ x: 0, y: 0 });
  });

  it('uses safe zero output for invalid dimensions', () => {
    expect(clampPan({ x: 30, y: 40 }, { width: 0, height: -1 })).toEqual({ x: 0, y: 0 });
  });
});
```

- [ ] **Step 3: Run both focused files and verify missing modules**

```powershell
npm.cmd test -- tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
```

Expected: FAIL because both implementation modules are missing.

- [ ] **Step 4: Implement the pure geometry module**

Create `src/knowledge-network/network-geometry.js`:

```js
export const GRAPH_VIEWBOX = Object.freeze({ width: 1000, height: 700 });

const FOCUS_OFFSETS = Object.freeze({
  all: Object.freeze({ x: 0, y: 0 }),
  foundations: Object.freeze({ x: 105, y: 55 }),
  practice: Object.freeze({ x: -90, y: 55 }),
  reflection: Object.freeze({ x: 60, y: -70 }),
  systems: Object.freeze({ x: -70, y: -90 }),
});

const finite = (value) => (Number.isFinite(value) ? value : 0);
const rounded = (value) => Math.round(value * 100) / 100;
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

export function mapConceptPoint(concept, box = GRAPH_VIEWBOX) {
  return {
    x: rounded(finite(concept?.x) * finite(box?.width)),
    y: rounded(finite(concept?.y) * finite(box?.height)),
  };
}

export function createEdgePath(source, target, box = GRAPH_VIEWBOX) {
  const start = mapConceptPoint(source, box);
  const end = mapConceptPoint(target, box);
  return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
}

export function getCategoryFocusOffset(categoryId = 'all') {
  const offset = FOCUS_OFFSETS[categoryId] ?? FOCUS_OFFSETS.all;
  return { ...offset };
}

export function clampPan(pan, bounds, minimumVisibleRatio = 0.35) {
  const width = finite(bounds?.width);
  const height = finite(bounds?.height);
  if (width <= 0 || height <= 0) return { x: 0, y: 0 };
  const ratio = clamp(finite(minimumVisibleRatio), 0.35, 1);
  const limitX = width * (1 - ratio);
  const limitY = height * (1 - ratio);
  return {
    x: rounded(clamp(finite(pan?.x), -limitX, limitX)),
    y: rounded(clamp(finite(pan?.y), -limitY, limitY)),
  };
}
```

- [ ] **Step 5: Implement the pure state module**

Create `src/knowledge-network/network-state.js`:

```js
import { getNetworkConcept } from './network-data.js';
import { clampPan, getCategoryFocusOffset } from './network-geometry.js';

export const NETWORK_ACTIONS = Object.freeze({
  FILTER_CATEGORY: 'FILTER_CATEGORY',
  SELECT_CONCEPT: 'SELECT_CONCEPT',
  CLEAR_SELECTION: 'CLEAR_SELECTION',
  TOGGLE_CONCEPT: 'TOGGLE_CONCEPT',
  SET_PAN: 'SET_PAN',
  RESET_VIEW: 'RESET_VIEW',
  SET_VIEWPORT_MODE: 'SET_VIEWPORT_MODE',
});

export function createNetworkState(viewportMode = 'desktop') {
  return {
    categoryId: 'all',
    activeConceptId: null,
    pan: { x: 0, y: 0 },
    viewportMode: viewportMode === 'mobile' ? 'mobile' : 'desktop',
  };
}

export function selectVisibleConcepts(data, state) {
  if (state.categoryId === 'all') return [...data.concepts];
  return data.concepts.filter((concept) => concept.categoryId === state.categoryId);
}

export function selectVisibleEdges(data, state) {
  const visible = new Set(selectVisibleConcepts(data, state).map((concept) => concept.id));
  return data.edges.filter((edge) => visible.has(edge.sourceId) && visible.has(edge.targetId));
}

export function selectActiveConcept(data, state) {
  return state.activeConceptId ? getNetworkConcept(state.activeConceptId, data) : null;
}

export function selectNeighbors(data, conceptId) {
  return data.edges
    .filter((edge) => edge.sourceId === conceptId || edge.targetId === conceptId)
    .map((edge) => ({
      edge,
      concept: getNetworkConcept(edge.sourceId === conceptId ? edge.targetId : edge.sourceId, data),
    }))
    .filter((item) => item.concept)
    .sort((left, right) => left.concept.label.localeCompare(right.concept.label));
}

export function reduceNetworkState(state, action, data) {
  switch (action.type) {
    case NETWORK_ACTIONS.FILTER_CATEGORY: {
      const valid = action.categoryId === 'all' || data.categories.some((item) => item.id === action.categoryId);
      if (!valid) return state;
      const active = getNetworkConcept(state.activeConceptId, data);
      const activeConceptId = active && (action.categoryId === 'all' || active.categoryId === action.categoryId)
        ? active.id
        : null;
      return {
        ...state,
        categoryId: action.categoryId,
        activeConceptId,
        pan: state.viewportMode === 'mobile' ? { x: 0, y: 0 } : getCategoryFocusOffset(action.categoryId),
      };
    }
    case NETWORK_ACTIONS.SELECT_CONCEPT: {
      const concept = getNetworkConcept(action.conceptId, data);
      const visible = concept && (state.categoryId === 'all' || concept.categoryId === state.categoryId);
      return visible ? { ...state, activeConceptId: concept.id } : state;
    }
    case NETWORK_ACTIONS.TOGGLE_CONCEPT: {
      const concept = getNetworkConcept(action.conceptId, data);
      const visible = concept && (state.categoryId === 'all' || concept.categoryId === state.categoryId);
      if (!visible) return state;
      return { ...state, activeConceptId: state.activeConceptId === concept.id ? null : concept.id };
    }
    case NETWORK_ACTIONS.CLEAR_SELECTION:
      return state.activeConceptId === null ? state : { ...state, activeConceptId: null };
    case NETWORK_ACTIONS.SET_PAN:
      return state.viewportMode === 'desktop'
        ? { ...state, pan: clampPan(action.pan, action.bounds) }
        : state;
    case NETWORK_ACTIONS.RESET_VIEW:
      return state.viewportMode === 'desktop'
        ? { ...state, pan: clampPan(getCategoryFocusOffset(state.categoryId), action.bounds) }
        : state;
    case NETWORK_ACTIONS.SET_VIEWPORT_MODE:
      if (!['desktop', 'mobile'].includes(action.viewportMode) || action.viewportMode === state.viewportMode) return state;
      return {
        ...state,
        viewportMode: action.viewportMode,
        pan: action.viewportMode === 'mobile' ? { x: 0, y: 0 } : getCategoryFocusOffset(state.categoryId),
      };
    default:
      return state;
  }
}
```

- [ ] **Step 6: Run the focused state and geometry tests**

```powershell
npm.cmd test -- tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
```

Expected: PASS, 11 tests.

- [ ] **Step 7: Run all knowledge-network Unit tests and commit**

```powershell
npm.cmd test -- tests/unit/knowledge-network-data.test.js tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
git diff --check
git add src/knowledge-network/network-state.js src/knowledge-network/network-geometry.js tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
git commit -m "feat: add knowledge network state and geometry"
```

Expected: all 17 focused tests pass and the commit contains only state, geometry, and their tests.

---

### Task 4: Add the static entry, metadata, and resilient page shell

**Files:**
- Create: `knowledge-library-network.html`
- Create: `public/assets/learning-placeholders/knowledge-network-og.svg`
- Create: `src/knowledge-network/main.js`
- Create: `src/knowledge-network/network-page.js`
- Create: `src/knowledge-network/knowledge-network.css`
- Create: `tests/e2e/knowledge-network.spec.js`
- Modify: `vite.config.js`

**Interfaces:**
- Consumes: `NETWORK_DATA`, `assertNetworkData(data)`, `createNetworkState()`, and `reduceNetworkState()`.
- Produces: a directly served shell, `createNetworkPage(root, options)`, `createNetworkErrorPage(root, message)`, a stable filter contract, and `window.__knowledgeNetworkApp` in development.

- [ ] **Step 1: Write the failing shell E2E tests**

Create `tests/e2e/knowledge-network.spec.js` with the initial tests:

```js
import { expect, test } from '@playwright/test';

test('opens the standalone knowledge-network shell with approved metadata', async ({ page }) => {
  await page.goto('/knowledge-library-network.html');
  await expect(page).toHaveTitle('Knowledge Library Network — Learning Portfolio');
  await expect(page.getByRole('heading', { level: 1, name: 'Knowledge Library Network' })).toBeVisible();
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
  await expect(page.locator('[data-network-filter] input[type="radio"]')).toHaveCount(5);
  await expect(page.locator('[data-network-experience]')).toBeVisible();
});

test('keeps the shell readable when route data is unavailable', async ({ page }) => {
  await page.goto('/knowledge-library-network.html');
  await page.evaluate(async () => {
    window.__knowledgeNetworkApp.destroy();
    const { createNetworkErrorPage } = await import('/src/knowledge-network/network-page.js');
    window.__knowledgeNetworkApp = createNetworkErrorPage(
      document.querySelector('#app'),
      'The knowledge-network data is unavailable.',
    );
  });
  await expect(page.getByRole('heading', { level: 1, name: 'Knowledge network unavailable' })).toBeVisible();
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});
```

- [ ] **Step 2: Run the shell tests and verify the entry is missing**

```powershell
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --grep "shell|unavailable" --workers=1
```

Expected: FAIL because the entry returns Vite's fallback page or does not contain the approved shell.

- [ ] **Step 3: Create the thin HTML entry and original OG asset**

Create `knowledge-library-network.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="An original interactive map of learning concepts, practices, reflection, and systems." />
    <meta property="og:title" content="Knowledge Library Network — Learning Portfolio" />
    <meta property="og:description" content="Explore how questions, practice, reflection, and systems reinforce one another." />
    <meta property="og:image" content="/assets/learning-placeholders/knowledge-network-og.svg" />
    <link rel="icon" href="/assets/learning-placeholders/knowledge-network-og.svg" type="image/svg+xml" />
    <title>Knowledge Library Network — Learning Portfolio</title>
  </head>
  <body data-route-id="knowledge-library-network">
    <div id="app"></div>
    <script type="module" src="/src/knowledge-network/main.js"></script>
  </body>
</html>
```

Create `public/assets/learning-placeholders/knowledge-network-og.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc">
  <title id="title">Knowledge Library Network</title>
  <desc id="desc">An abstract map of connected learning concepts.</desc>
  <rect width="1200" height="630" fill="#f2ede3"/>
  <g stroke="#2f3540" stroke-opacity=".22" stroke-width="3">
    <path d="M190 180 420 130 590 270 790 160 1010 260"/>
    <path d="M230 420 430 330 620 470 820 350 1010 450"/>
    <path d="M420 130 430 330M590 270 620 470M790 160 820 350"/>
  </g>
  <g fill="#2f79d0"><circle cx="190" cy="180" r="38"/><circle cx="590" cy="270" r="58"/><circle cx="1010" cy="260" r="44"/></g>
  <g fill="#e8bf4f"><circle cx="420" cy="130" r="48"/><circle cx="820" cy="350" r="54"/></g>
  <g fill="#70a88b"><circle cx="230" cy="420" r="44"/><circle cx="620" cy="470" r="50"/></g>
  <g fill="#d98265"><circle cx="430" cy="330" r="34"/><circle cx="790" cy="160" r="42"/><circle cx="1010" cy="450" r="38"/></g>
  <text x="80" y="555" font-family="Georgia, serif" font-size="64" fill="#20242b">Knowledge Library Network</text>
  <text x="84" y="600" font-family="monospace" font-size="24" letter-spacing="4" fill="#59606b">LEARNING PORTFOLIO / LOCAL</text>
</svg>
```

- [ ] **Step 4: Create the initial shell module**

Create `src/knowledge-network/network-page.js`:

```js
import { assertNetworkData } from './network-data.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createBackLink(documentRef) {
  const back = node(documentRef, 'a', 'network-masthead__back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  return back;
}

function createFilter(documentRef, data) {
  const fieldset = node(documentRef, 'fieldset', 'network-filter');
  fieldset.dataset.networkFilter = '';
  fieldset.append(node(documentRef, 'legend', 'network-filter__legend', 'Filter concepts'));
  const options = [{ id: 'all', label: 'All', count: data.concepts.length }].concat(
    data.categories.map((category) => ({
      id: category.id,
      label: category.label,
      count: data.concepts.filter((concept) => concept.categoryId === category.id).length,
    })),
  );
  const group = node(documentRef, 'div', 'network-filter__options');
  options.forEach((option) => {
    const label = node(documentRef, 'label', 'network-filter__option');
    label.dataset.category = option.id;
    const input = node(documentRef, 'input');
    input.type = 'radio';
    input.name = 'network-category';
    input.value = option.id;
    input.checked = option.id === 'all';
    label.append(input, node(documentRef, 'span', '', option.label), node(documentRef, 'small', '', String(option.count)));
    group.append(label);
  });
  fieldset.append(group);
  return fieldset;
}

export function createNetworkErrorPage(root, message = 'The knowledge network could not be loaded.') {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('knowledge-network-document');
  const main = node(documentRef, 'main', 'network-error');
  main.append(
    createBackLink(documentRef),
    node(documentRef, 'p', 'network-eyebrow', 'NETWORK / UNAVAILABLE'),
    node(documentRef, 'h1', '', 'Knowledge network unavailable'),
    node(documentRef, 'p', '', message),
  );
  root.replaceChildren(main);
  return {
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('knowledge-network-document'); },
    getSnapshot: () => ({ status: 'error' }),
  };
}

export function createNetworkPage(root, { data }) {
  assertNetworkData(data);
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('knowledge-network-document');

  const skip = node(documentRef, 'a', 'network-skip', 'Skip to knowledge network');
  skip.href = '#knowledge-network-experience';
  const masthead = node(documentRef, 'header', 'network-masthead');
  masthead.append(createBackLink(documentRef), node(documentRef, 'span', 'network-masthead__marker', 'NETWORK / LOCAL'));
  const main = node(documentRef, 'main', 'network-page');
  const hero = node(documentRef, 'header', 'network-hero');
  hero.append(
    node(documentRef, 'p', 'network-eyebrow', data.eyebrow),
    node(documentRef, 'h1', 'network-title', data.title),
    node(documentRef, 'p', 'network-summary', data.summary),
  );
  const filter = createFilter(documentRef, data);
  const experience = node(documentRef, 'section', 'network-experience');
  experience.id = 'knowledge-network-experience';
  experience.tabIndex = -1;
  experience.dataset.networkExperience = '';
  experience.setAttribute('aria-label', 'Knowledge network experience');
  const live = node(documentRef, 'p', 'network-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  main.append(hero, filter, experience, node(documentRef, 'p', 'network-source-note', 'Original generic learning content. No external runtime data.'), live);
  root.replaceChildren(skip, masthead, main);

  return {
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('knowledge-network-document'); },
    getSnapshot: () => ({ status: 'shell', routeId: data.id }),
  };
}
```

- [ ] **Step 5: Create the entry mount and initial scoped CSS**

Create `src/knowledge-network/main.js`:

```js
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './knowledge-network.css';
import { NETWORK_DATA } from './network-data.js';
import { createNetworkErrorPage, createNetworkPage } from './network-page.js';

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
let app;

if (!root) {
  app = { destroy() {}, getSnapshot: () => ({ status: 'missing-root' }) };
} else if (routeId !== NETWORK_DATA.id) {
  app = createNetworkErrorPage(root, 'The knowledge-network data is unavailable.');
} else {
  try {
    app = createNetworkPage(root, { data: NETWORK_DATA, windowRef: window });
  } catch {
    app = createNetworkErrorPage(root, 'The knowledge-network data could not be validated.');
  }
}

document.title = 'Knowledge Library Network — Learning Portfolio';
if (import.meta.env.DEV) window.__knowledgeNetworkApp = app;
```

Create `src/knowledge-network/knowledge-network.css`:

```css
:root { color-scheme: light; }
* { box-sizing: border-box; }
html { background: #f2ede3; }
body.knowledge-network-document { margin: 0; min-width: 320px; overflow-x: hidden; background: #f2ede3; color: #20242b; font-family: "Noto Sans SC Variable", system-ui, sans-serif; }
button, input { font: inherit; }
a { color: inherit; }
.network-skip { position: fixed; z-index: 100; top: 12px; left: 12px; padding: 10px 14px; transform: translateY(-160%); background: #20242b; color: #fff; }
.network-skip:focus { transform: translateY(0); }
.network-masthead { min-height: 62px; display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 0 4vw; border-bottom: 1px solid rgba(32, 36, 43, .16); }
.network-masthead__back { min-height: 44px; display: inline-flex; align-items: center; font-weight: 700; text-decoration: none; }
.network-masthead__marker, .network-eyebrow { font-family: "Fira Code Variable", monospace; font-size: .75rem; letter-spacing: .14em; }
.network-page { width: min(1320px, calc(100% - 48px)); margin: 0 auto; padding: 42px 0 56px; }
.network-hero { display: grid; grid-template-columns: minmax(0, 1fr) minmax(280px, 460px); gap: 18px 64px; align-items: end; }
.network-eyebrow { grid-column: 1 / -1; margin: 0; color: #59606b; }
.network-title { margin: 0; max-width: 780px; font-family: "Fraunces Variable", Georgia, serif; font-size: clamp(3rem, 7vw, 6.9rem); font-weight: 600; line-height: .91; letter-spacing: -.055em; }
.network-summary { margin: 0 0 .45rem; max-width: 44ch; color: #59606b; font-size: clamp(1rem, 1.5vw, 1.18rem); line-height: 1.7; }
.network-filter { margin: 34px 0 20px; padding: 0; border: 0; }
.network-filter__legend { margin-bottom: 10px; font-family: "Fira Code Variable", monospace; font-size: .76rem; letter-spacing: .1em; text-transform: uppercase; }
.network-filter__options { display: flex; flex-wrap: wrap; gap: 8px; }
.network-filter__option { min-height: 44px; display: inline-flex; align-items: center; gap: 9px; padding: 8px 14px; border: 1px solid rgba(32, 36, 43, .2); border-radius: 999px; cursor: pointer; background: rgba(255,255,255,.45); }
.network-filter__option:has(input:checked) { border-color: #20242b; background: #20242b; color: #fff; }
.network-filter__option input { position: absolute; inline-size: 1px; block-size: 1px; opacity: 0; }
.network-filter__option:has(input:focus-visible) { outline: 3px solid #2f79d0; outline-offset: 3px; }
.network-filter__option small { font-family: "Fira Code Variable", monospace; opacity: .7; }
.network-experience { min-height: 420px; border-top: 1px solid rgba(32,36,43,.18); border-bottom: 1px solid rgba(32,36,43,.18); }
.network-source-note { margin: 18px 0 0; color: #6a7079; font-size: .86rem; }
.network-live { position: absolute; inline-size: 1px; block-size: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); }
.network-error { width: min(720px, calc(100% - 40px)); margin: 12vh auto; }
.network-error h1 { font-family: "Fraunces Variable", Georgia, serif; font-size: clamp(2.5rem, 7vw, 5rem); }
@media (max-width: 720px) {
  .network-masthead { padding: 0 20px; }
  .network-masthead__marker { display: none; }
  .network-page { width: min(100% - 32px, 640px); padding-top: 28px; }
  .network-hero { display: block; }
  .network-title { margin-top: 12px; font-size: clamp(3.1rem, 15vw, 4.6rem); }
  .network-summary { margin-top: 20px; }
  .network-filter { margin-top: 26px; }
  .network-filter__options { display: grid; grid-template-columns: 1fr 1fr; }
  .network-filter__option:first-child { grid-column: 1 / -1; }
  .network-filter__option { justify-content: space-between; }
}
```

- [ ] **Step 6: Register the early build input without activating the registry route**

Add this Vite input beside the other HTML inputs in `vite.config.js`:

```js
knowledgeLibraryNetwork: fileURLToPath(new URL('./knowledge-library-network.html', import.meta.url)),
```

Do not change `implementationStatus`, `visualStatus`, or Works behavior in this task.

- [ ] **Step 7: Run shell E2E and build**

```powershell
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --grep "shell|unavailable" --workers=1
npm.cmd run build
Test-Path dist/knowledge-library-network.html
```

Expected: 2 E2E tests pass, the build passes, and `Test-Path` returns `True`.

- [ ] **Step 8: Commit the shell and entry**

```powershell
git diff --check
git add knowledge-library-network.html public/assets/learning-placeholders/knowledge-network-og.svg src/knowledge-network/main.js src/knowledge-network/network-page.js src/knowledge-network/knowledge-network.css tests/e2e/knowledge-network.spec.js vite.config.js
git commit -m "feat: add knowledge network entry shell"
```

Expected: the route is directly buildable but remains an honest unfinished registry item.

---

### Task 5: Render the deterministic desktop graph and semantic mobile list

**Files:**
- Create: `src/knowledge-network/network-graph.js`
- Create: `src/knowledge-network/network-list.js`
- Modify: `src/knowledge-network/network-page.js`
- Modify: `src/knowledge-network/knowledge-network.css`
- Modify: `tests/e2e/knowledge-network.spec.js`

**Interfaces:**
- Consumes: pure data, reducer, selectors, normalized geometry, the shell filter, and live region.
- Produces: `createNetworkGraph(options)` and `createNetworkList(options)`, each returning `{ element, render(), destroy() }`; one renderer is mounted at a time.

- [ ] **Step 1: Extend E2E with failing graph, filter, selection, and mobile-list behavior**

Append to `tests/e2e/knowledge-network.spec.js`:

```js
test('renders sixteen deterministic desktop nodes and twenty edges', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-node]')).toHaveCount(16);
  await expect(page.locator('[data-network-edge]')).toHaveCount(20);
  await expect(page.locator('[data-network-inspector]')).toContainText('How to read this map');
});

test('filters a category and selects one concept into the inspector', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  await page.locator('[data-network-filter] input[value="practice"]').check();
  await expect(page.locator('[data-network-node]:visible')).toHaveCount(4);
  await page.locator('[data-network-node="retrieval"]').click();
  await expect(page.locator('[data-network-inspector]')).toContainText('Retrieval');
  await expect(page.locator('[data-network-node="retrieval"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-network-edge].is-related')).toHaveCount(2);
});

test('uses a filtered single-expand list on mobile instead of a graph', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-stage]')).toHaveCount(0);
  await expect(page.locator('[data-network-list-item]')).toHaveCount(16);
  await page.locator('[data-network-filter] input[value="reflection"]').check();
  await expect(page.locator('[data-network-list-item]')).toHaveCount(4);
  const trigger = page.locator('[data-network-list-toggle="metacognition"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[data-network-list-detail="metacognition"]')).toContainText('Weekly Reflection');
  await page.locator('[data-network-list-toggle="synthesis"]').click();
  await expect(page.locator('[data-network-list-detail="metacognition"]')).toHaveCount(0);
});
```

- [ ] **Step 2: Run the new E2E tests and verify the renderers are absent**

```powershell
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --grep "sixteen|filters a category|single-expand" --workers=1
```

Expected: FAIL because the experience host is empty.

- [ ] **Step 3: Implement the semantic mobile list renderer**

Create `src/knowledge-network/network-list.js`:

```js
import { NETWORK_ACTIONS, selectNeighbors, selectVisibleConcepts } from './network-state.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function createNetworkList({ documentRef, data, getState, dispatch }) {
  const section = node(documentRef, 'section', 'network-list');
  section.dataset.networkList = '';
  section.setAttribute('aria-label', 'Learning concepts');

  function detailFor(concept) {
    const detail = node(documentRef, 'div', 'network-list__detail');
    detail.dataset.networkListDetail = concept.id;
    detail.append(node(documentRef, 'p', '', concept.summary));
    const resources = node(documentRef, 'ul', 'network-resource-list');
    concept.resourceIds.forEach((id) => {
      const resource = data.resources.find((item) => item.id === id);
      const item = node(documentRef, 'li');
      item.append(node(documentRef, 'strong', '', resource.title), node(documentRef, 'span', '', resource.summary));
      resources.append(item);
    });
    const neighbors = selectNeighbors(data, concept.id);
    detail.append(node(documentRef, 'h3', '', 'Connected concepts'), resources);
    const neighborText = neighbors.map((item) => `${item.concept.label} · ${item.edge.relationship}`).join(', ');
    detail.append(node(documentRef, 'p', 'network-list__neighbors', neighborText || 'No visible connections.'));
    return detail;
  }

  function render() {
    const state = getState();
    section.replaceChildren();
    selectVisibleConcepts(data, state).forEach((concept) => {
      const category = data.categories.find((item) => item.id === concept.categoryId);
      const article = node(documentRef, 'article', 'network-list__item');
      article.dataset.networkListItem = concept.id;
      article.dataset.category = concept.categoryId;
      const trigger = node(documentRef, 'button', 'network-list__toggle');
      trigger.type = 'button';
      trigger.dataset.networkListToggle = concept.id;
      trigger.setAttribute('aria-expanded', String(state.activeConceptId === concept.id));
      trigger.append(
        node(documentRef, 'span', 'network-list__category', category.label),
        node(documentRef, 'strong', 'network-list__title', concept.label),
        node(documentRef, 'span', 'network-list__summary', concept.summary),
        node(documentRef, 'small', 'network-list__count', `${concept.resourceIds.length} resources`),
      );
      article.append(trigger);
      if (state.activeConceptId === concept.id) article.append(detailFor(concept));
      section.append(article);
    });
  }

  function onClick(event) {
    const trigger = event.target.closest('[data-network-list-toggle]');
    if (!trigger) return;
    dispatch({ type: NETWORK_ACTIONS.TOGGLE_CONCEPT, conceptId: trigger.dataset.networkListToggle });
  }

  section.addEventListener('click', onClick);
  return { element: section, render, destroy() { section.removeEventListener('click', onClick); } };
}
```

- [ ] **Step 4: Implement the deterministic desktop graph renderer**

Create `src/knowledge-network/network-graph.js`:

```js
import { createEdgePath, GRAPH_VIEWBOX } from './network-geometry.js';
import {
  NETWORK_ACTIONS,
  selectActiveConcept,
  selectNeighbors,
  selectVisibleConcepts,
  selectVisibleEdges,
} from './network-state.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function svgNode(documentRef, tag) {
  return documentRef.createElementNS(SVG_NS, tag);
}

export function createNetworkGraph({ documentRef, data, getState, dispatch }) {
  const layout = node(documentRef, 'div', 'network-graph-layout');
  const stage = node(documentRef, 'section', 'network-stage');
  stage.dataset.networkStage = '';
  stage.setAttribute('aria-label', 'Interactive learning concept graph');
  const reset = node(documentRef, 'button', 'network-reset', 'Reset view');
  reset.type = 'button';
  reset.dataset.networkReset = '';
  const world = node(documentRef, 'div', 'network-world');
  world.dataset.networkWorld = '';
  const svg = svgNode(documentRef, 'svg');
  svg.classList.add('network-edges');
  svg.setAttribute('viewBox', `0 0 ${GRAPH_VIEWBOX.width} ${GRAPH_VIEWBOX.height}`);
  svg.setAttribute('role', 'img');
  const title = svgNode(documentRef, 'title');
  title.textContent = 'Knowledge concept relationships';
  const desc = svgNode(documentRef, 'desc');
  desc.textContent = 'Lines connect related learning concepts. Interactive concept buttons are layered above this image.';
  svg.append(title, desc);
  const nodeLayer = node(documentRef, 'div', 'network-nodes');

  const conceptById = new Map(data.concepts.map((concept) => [concept.id, concept]));
  const edgeElements = new Map();
  data.edges.forEach((edge) => {
    const path = svgNode(documentRef, 'path');
    path.dataset.networkEdge = edge.id;
    path.setAttribute('d', createEdgePath(conceptById.get(edge.sourceId), conceptById.get(edge.targetId)));
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    edgeElements.set(edge.id, path);
    svg.append(path);
  });

  const nodeElements = new Map();
  data.concepts.forEach((concept) => {
    const category = data.categories.find((item) => item.id === concept.categoryId);
    const button = node(documentRef, 'button', `network-node network-node--${concept.size}`);
    button.type = 'button';
    button.dataset.networkNode = concept.id;
    button.dataset.category = concept.categoryId;
    button.style.left = `${concept.x * 100}%`;
    button.style.top = `${concept.y * 100}%`;
    button.setAttribute('aria-label', `${concept.label}, ${category.label}`);
    button.setAttribute('aria-pressed', 'false');
    button.append(node(documentRef, 'strong', '', concept.label), node(documentRef, 'small', '', category.shortLabel));
    nodeElements.set(concept.id, button);
    nodeLayer.append(button);
  });
  world.append(svg, nodeLayer);
  stage.append(reset, world);

  const inspector = node(documentRef, 'aside', 'network-inspector');
  inspector.dataset.networkInspector = '';
  inspector.setAttribute('aria-label', 'Concept details');
  layout.append(stage, inspector);

  function renderInspector(state) {
    const active = selectActiveConcept(data, state);
    inspector.replaceChildren();
    if (!active) {
      inspector.append(
        node(documentRef, 'p', 'network-inspector__eyebrow', 'MAP GUIDE'),
        node(documentRef, 'h2', '', 'How to read this map'),
        node(documentRef, 'p', '', 'Choose a concept to see its learning resources and immediate relationships.'),
      );
      return;
    }
    const close = node(documentRef, 'button', 'network-inspector__close', 'Close');
    close.type = 'button';
    close.dataset.networkClose = '';
    const category = data.categories.find((item) => item.id === active.categoryId);
    inspector.append(close, node(documentRef, 'p', 'network-inspector__eyebrow', category.label), node(documentRef, 'h2', '', active.label), node(documentRef, 'p', '', active.summary));
    const resources = node(documentRef, 'ul', 'network-resource-list');
    active.resourceIds.forEach((id) => {
      const resource = data.resources.find((item) => item.id === id);
      const item = node(documentRef, 'li');
      item.append(node(documentRef, 'strong', '', resource.title), node(documentRef, 'span', '', resource.summary));
      resources.append(item);
    });
    inspector.append(node(documentRef, 'h3', '', 'Learning resources'), resources);
    const neighbors = selectNeighbors(data, active.id);
    inspector.append(node(documentRef, 'h3', '', 'Connected concepts'));
    const connections = node(documentRef, 'ul', 'network-connection-list');
    neighbors.forEach(({ concept, edge }) => {
      const item = node(documentRef, 'li');
      item.append(node(documentRef, 'strong', '', concept.label), node(documentRef, 'span', '', edge.relationship));
      connections.append(item);
    });
    inspector.append(connections);
  }

  function render() {
    const state = getState();
    const visibleConcepts = new Set(selectVisibleConcepts(data, state).map((item) => item.id));
    const visibleEdges = new Set(selectVisibleEdges(data, state).map((item) => item.id));
    const neighbors = new Set(selectNeighbors(data, state.activeConceptId).map((item) => item.concept.id));
    const relatedEdges = new Set(selectNeighbors(data, state.activeConceptId).map((item) => item.edge.id));
    nodeElements.forEach((element, id) => {
      element.hidden = !visibleConcepts.has(id);
      element.setAttribute('aria-pressed', String(state.activeConceptId === id));
      element.classList.toggle('is-active', state.activeConceptId === id);
      element.classList.toggle('is-neighbor', neighbors.has(id));
      element.classList.toggle('is-muted', Boolean(state.activeConceptId) && state.activeConceptId !== id && !neighbors.has(id));
    });
    edgeElements.forEach((element, id) => {
      element.hidden = !visibleEdges.has(id);
      element.classList.toggle('is-related', relatedEdges.has(id));
      element.classList.toggle('is-muted', Boolean(state.activeConceptId) && !relatedEdges.has(id));
    });
    world.style.transform = `translate3d(${state.pan.x}px, ${state.pan.y}px, 0)`;
    renderInspector(state);
  }

  function onClick(event) {
    const concept = event.target.closest('[data-network-node]');
    if (concept) {
      dispatch({ type: NETWORK_ACTIONS.SELECT_CONCEPT, conceptId: concept.dataset.networkNode });
      return;
    }
    if (event.target.closest('[data-network-close]')) dispatch({ type: NETWORK_ACTIONS.CLEAR_SELECTION });
  }

  function onKeydown(event) {
    if (event.key === 'Escape' && getState().activeConceptId) {
      const activeId = getState().activeConceptId;
      dispatch({ type: NETWORK_ACTIONS.CLEAR_SELECTION });
      nodeElements.get(activeId)?.focus();
    }
  }

  layout.addEventListener('click', onClick);
  layout.addEventListener('keydown', onKeydown);
  return {
    element: layout,
    render,
    destroy() {
      layout.removeEventListener('click', onClick);
      layout.removeEventListener('keydown', onKeydown);
    },
  };
}
```

- [ ] **Step 5: Replace the shell-only controller with the final responsive controller**

Keep `node()`, `createBackLink()`, `createFilter()`, and `createNetworkErrorPage()` from Task 4. Add imports and replace `createNetworkPage()` in `src/knowledge-network/network-page.js` with:

```js
import { createNetworkGraph } from './network-graph.js';
import { createNetworkList } from './network-list.js';
import {
  NETWORK_ACTIONS,
  createNetworkState,
  reduceNetworkState,
  selectActiveConcept,
  selectVisibleConcepts,
} from './network-state.js';

export function createNetworkPage(root, { data, windowRef = root.ownerDocument.defaultView }) {
  assertNetworkData(data);
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('knowledge-network-document');
  const media = windowRef.matchMedia?.('(max-width: 720px)');
  let state = createNetworkState(media?.matches ? 'mobile' : 'desktop');
  let renderer = null;

  const skip = node(documentRef, 'a', 'network-skip', 'Skip to knowledge network');
  skip.href = '#knowledge-network-experience';
  const masthead = node(documentRef, 'header', 'network-masthead');
  masthead.append(createBackLink(documentRef), node(documentRef, 'span', 'network-masthead__marker', 'NETWORK / LOCAL'));
  const main = node(documentRef, 'main', 'network-page');
  const hero = node(documentRef, 'header', 'network-hero');
  hero.append(node(documentRef, 'p', 'network-eyebrow', data.eyebrow), node(documentRef, 'h1', 'network-title', data.title), node(documentRef, 'p', 'network-summary', data.summary));
  const filter = createFilter(documentRef, data);
  const experience = node(documentRef, 'section', 'network-experience');
  experience.id = 'knowledge-network-experience';
  experience.tabIndex = -1;
  experience.dataset.networkExperience = '';
  const alternative = node(documentRef, 'ul', 'network-alternative-list');
  alternative.setAttribute('aria-label', 'Concept relationship summary');
  const live = node(documentRef, 'p', 'network-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  main.append(hero, filter, experience, alternative, node(documentRef, 'p', 'network-source-note', 'Original generic learning content. No external runtime data.'), live);
  root.replaceChildren(skip, masthead, main);

  const getState = () => state;

  function announce(action, previous) {
    if (action.type === NETWORK_ACTIONS.FILTER_CATEGORY) {
      const count = selectVisibleConcepts(data, state).length;
      const label = action.categoryId === 'all' ? 'All' : data.categories.find((item) => item.id === action.categoryId)?.label;
      live.textContent = `${label} filter, ${count} concepts.${previous.activeConceptId && !state.activeConceptId ? ' Selection cleared.' : ''}`;
    } else if ([NETWORK_ACTIONS.SELECT_CONCEPT, NETWORK_ACTIONS.TOGGLE_CONCEPT].includes(action.type)) {
      const active = selectActiveConcept(data, state);
      live.textContent = active ? `${active.label} selected, ${active.resourceIds.length} resources.` : 'Concept details collapsed.';
    } else if (action.type === NETWORK_ACTIONS.CLEAR_SELECTION) live.textContent = 'Selection cleared.';
    else if (action.type === NETWORK_ACTIONS.RESET_VIEW) live.textContent = 'View reset.';
  }

  function renderAlternative() {
    alternative.replaceChildren();
    data.concepts.forEach((concept) => {
      const neighbors = data.edges
        .filter((edge) => edge.sourceId === concept.id || edge.targetId === concept.id)
        .map((edge) => edge.sourceId === concept.id ? edge.targetId : edge.sourceId)
        .map((id) => data.concepts.find((item) => item.id === id)?.label)
        .filter(Boolean)
        .join(', ');
      alternative.append(node(documentRef, 'li', '', `${concept.label}: ${neighbors}`));
    });
  }

  function dispatch(action) {
    const previous = state;
    state = reduceNetworkState(state, action, data);
    filter.querySelectorAll('input').forEach((input) => { input.checked = input.value === state.categoryId; });
    renderer?.render();
    announce(action, previous);
  }

  function mountRenderer() {
    renderer?.destroy();
    const listOptions = { documentRef, data, getState, dispatch };
    if (state.viewportMode === 'mobile' || typeof documentRef.createElementNS !== 'function') {
      renderer = createNetworkList(listOptions);
      experience.dataset.networkRenderer = 'list';
    } else {
      try {
        renderer = createNetworkGraph({ ...listOptions, windowRef });
        experience.dataset.networkRenderer = 'graph';
      } catch {
        renderer = createNetworkList(listOptions);
        experience.dataset.networkRenderer = 'list-fallback';
        live.textContent = 'Interactive graph unavailable. Showing the accessible concept list.';
      }
    }
    experience.replaceChildren(renderer.element);
    renderer.render();
  }

  function onFilter(event) {
    if (event.target.matches('input[name="network-category"]')) {
      dispatch({ type: NETWORK_ACTIONS.FILTER_CATEGORY, categoryId: event.target.value });
    }
  }

  function onModeChange(event) {
    dispatch({ type: NETWORK_ACTIONS.SET_VIEWPORT_MODE, viewportMode: event.matches ? 'mobile' : 'desktop' });
    mountRenderer();
  }

  filter.addEventListener('change', onFilter);
  if (media?.addEventListener) media.addEventListener('change', onModeChange);
  else media?.addListener?.(onModeChange);
  renderAlternative();
  mountRenderer();

  return {
    dispatch,
    destroy() {
      renderer?.destroy();
      filter.removeEventListener('change', onFilter);
      if (media?.removeEventListener) media.removeEventListener('change', onModeChange);
      else media?.removeListener?.(onModeChange);
      root.replaceChildren();
      documentRef.body.classList.remove('knowledge-network-document');
    },
    getSnapshot: () => ({ status: 'ready', routeId: data.id, ...state }),
  };
}
```

Ensure the imports appear only once at the top of the file and preserve the Task 4 helper functions.

- [ ] **Step 6: Add complete graph, inspector, and list styles**

Append to `src/knowledge-network/knowledge-network.css`:

```css
.network-graph-layout { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 18px; padding: 18px 0; }
.network-stage { position: relative; min-width: 0; height: min(62vh, 620px); min-height: 430px; overflow: hidden; border: 1px solid rgba(32,36,43,.16); border-radius: 28px; background: rgba(255,255,255,.58); touch-action: none; }
.network-reset { position: absolute; z-index: 5; top: 14px; right: 14px; min-height: 44px; padding: 8px 14px; border: 1px solid rgba(32,36,43,.24); border-radius: 999px; background: #f9f6ef; cursor: pointer; }
.network-world { position: absolute; inset: 0; transform: translate3d(0,0,0); transition: transform 180ms ease; will-change: transform; }
.network-edges, .network-nodes { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; }
.network-edges { overflow: visible; pointer-events: none; }
.network-edges path { fill: none; stroke: #6e7580; stroke-width: 1.6; stroke-dasharray: 5 7; opacity: .32; transition: opacity 150ms ease, stroke 150ms ease, stroke-width 150ms ease; }
.network-edges path.is-related { stroke: #20242b; stroke-width: 3; stroke-dasharray: none; opacity: .78; }
.network-edges path.is-muted { opacity: .08; }
.network-node { --node-size: 82px; position: absolute; inline-size: var(--node-size); block-size: var(--node-size); display: grid; place-content: center; gap: 2px; padding: 8px; transform: translate(-50%,-50%); border: 2px solid rgba(32,36,43,.15); border-radius: 50%; color: #20242b; text-align: center; cursor: pointer; box-shadow: 0 12px 30px rgba(32,36,43,.08); transition: opacity 150ms ease, transform 150ms ease, border-color 150ms ease; }
.network-node--small { --node-size: 68px; }
.network-node--large { --node-size: 104px; }
.network-node[data-category="foundations"] { background: #8ab9e8; }
.network-node[data-category="practice"] { background: #efd36d; }
.network-node[data-category="reflection"] { background: #9ac7ad; }
.network-node[data-category="systems"] { background: #e9a189; }
.network-node strong { font-size: clamp(.68rem, 1vw, .88rem); line-height: 1.05; }
.network-node small { font-family: "Fira Code Variable", monospace; font-size: .52rem; letter-spacing: .06em; opacity: .72; }
.network-node:hover, .network-node:focus-visible, .network-node.is-active { z-index: 3; transform: translate(-50%,-50%) scale(1.08); border-color: #20242b; outline: none; }
.network-node:focus-visible { box-shadow: 0 0 0 4px #f2ede3, 0 0 0 7px #2f79d0; }
.network-node.is-neighbor { border-color: rgba(32,36,43,.65); }
.network-node.is-muted { opacity: .24; }
.network-inspector { min-width: 0; height: min(62vh, 620px); min-height: 430px; overflow: auto; padding: 28px; border-left: 1px solid rgba(32,36,43,.18); }
.network-inspector h2 { margin: 8px 0 14px; font-family: "Fraunces Variable", Georgia, serif; font-size: clamp(2rem, 3vw, 3.3rem); line-height: .95; }
.network-inspector h3 { margin: 28px 0 10px; font-family: "Fira Code Variable", monospace; font-size: .74rem; letter-spacing: .1em; text-transform: uppercase; }
.network-inspector__eyebrow { margin: 0; font-family: "Fira Code Variable", monospace; font-size: .7rem; letter-spacing: .1em; }
.network-inspector__close { float: right; min-width: 44px; min-height: 44px; border: 1px solid rgba(32,36,43,.22); border-radius: 50%; background: transparent; cursor: pointer; }
.network-resource-list, .network-connection-list { display: grid; gap: 0; margin: 0; padding: 0; list-style: none; }
.network-resource-list li, .network-connection-list li { display: grid; gap: 4px; padding: 12px 0; border-top: 1px solid rgba(32,36,43,.14); }
.network-resource-list span, .network-connection-list span { color: #626973; font-size: .88rem; line-height: 1.5; }
.network-list { display: grid; gap: 0; padding: 10px 0 24px; }
.network-list__item { border-bottom: 1px solid rgba(32,36,43,.16); }
.network-list__toggle { width: 100%; min-height: 96px; display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 4px 16px; padding: 18px 4px; border: 0; background: transparent; color: inherit; text-align: left; cursor: pointer; }
.network-list__category, .network-list__count { font-family: "Fira Code Variable", monospace; font-size: .68rem; letter-spacing: .08em; text-transform: uppercase; color: #656c76; }
.network-list__title { grid-column: 1; font-family: "Fraunces Variable", Georgia, serif; font-size: 1.65rem; }
.network-list__summary { grid-column: 1; color: #5f6670; line-height: 1.55; }
.network-list__count { grid-column: 2; grid-row: 1 / 4; align-self: center; }
.network-list__toggle:focus-visible { outline: 3px solid #2f79d0; outline-offset: 3px; }
.network-list__detail { padding: 0 4px 22px; }
.network-list__detail h3 { font-family: "Fira Code Variable", monospace; font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; }
.network-list__neighbors { color: #5f6670; }
.network-alternative-list { position: absolute; inline-size: 1px; block-size: 1px; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); }
@media (max-width: 1100px) and (min-width: 721px) {
  .network-graph-layout { grid-template-columns: minmax(0,1fr) 300px; }
  .network-node--small { --node-size: 62px; }
  .network-node { --node-size: 74px; }
  .network-node--large { --node-size: 92px; }
  .network-inspector { padding: 22px; }
}
@media (max-width: 720px) {
  .network-experience { min-height: 0; }
  .network-list__count { max-width: 72px; text-align: right; }
}
@media (prefers-reduced-motion: reduce) {
  .network-world, .network-node, .network-edges path { transition: none; }
}
```

- [ ] **Step 7: Run the focused graph and mobile E2E tests**

```powershell
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --grep "sixteen|filters a category|single-expand" --workers=1
```

Expected: 3 tests pass. The desktop has 16 nodes and 20 edges; the mobile route has no graph stage and uses one expanded item.

- [ ] **Step 8: Run all focused Unit and E2E tests, then commit**

```powershell
npm.cmd test -- tests/unit/knowledge-network-data.test.js tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --workers=1
git diff --check
git add src/knowledge-network/network-graph.js src/knowledge-network/network-list.js src/knowledge-network/network-page.js src/knowledge-network/knowledge-network.css tests/e2e/knowledge-network.spec.js
git commit -m "feat: render knowledge network views"
```

Expected: all focused tests pass and the commit contains the final desktop/mobile renderers without route activation.

---

### Task 6: Add background pan, Reset view, focus visibility, and lifecycle cleanup

**Files:**
- Modify: `src/knowledge-network/network-graph.js`
- Modify: `tests/e2e/knowledge-network.spec.js`

**Interfaces:**
- Consumes: `NETWORK_ACTIONS.SET_PAN`, `NETWORK_ACTIONS.RESET_VIEW`, `clampPan()` through the reducer, and the graph stage/world.
- Produces: pointer-captured background pan, one transform write per frame, Reset view, focus visibility, resize clamping, and complete cleanup.

- [ ] **Step 1: Add failing interaction, keyboard, resize, and cleanup E2E tests**

Append to `tests/e2e/knowledge-network.spec.js`:

```js
test('pans only from graph background and Reset view restores the approved offset', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  const stage = page.locator('[data-network-stage]');
  const world = page.locator('[data-network-world]');
  const nodes = page.locator('[data-network-node]');
  const beforeCount = await nodes.count();
  const box = await stage.boundingBox();
  await page.mouse.move(box.x + 40, box.y + box.height - 40);
  await page.mouse.down();
  await page.mouse.move(box.x + 150, box.y + box.height - 120, { steps: 6 });
  await page.mouse.up();
  await expect(world).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  expect(await nodes.count()).toBe(beforeCount);
  await page.locator('[data-network-reset]').click();
  await expect.poll(() => page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan)).toEqual({ x: 0, y: 0 });
});

test('node pointer input selects without starting pan and Escape restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  const node = page.locator('[data-network-node="metacognition"]');
  await node.focus();
  await page.keyboard.press('Enter');
  await expect(node).toHaveAttribute('aria-pressed', 'true');
  const panBefore = await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan);
  await node.click();
  expect(await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan)).toEqual(panBefore);
  await page.keyboard.press('Escape');
  await expect(node).toBeFocused();
  await expect(node).toHaveAttribute('aria-pressed', 'false');
});

test('switches renderers across the mobile threshold without duplicate handlers', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  await page.locator('[data-network-node="attention"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-network-list-detail="attention"]')).toBeVisible();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('[data-network-node="attention"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-network-stage]')).toHaveCount(1);
});

test('cancels an active pan when the window loses focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/knowledge-library-network.html');
  const stage = page.locator('[data-network-stage]');
  const box = await stage.boundingBox();
  await page.mouse.move(box.x + 42, box.y + box.height - 42);
  await page.mouse.down();
  await page.mouse.move(box.x + 92, box.y + box.height - 72);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  const cancelledAt = await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan);
  await page.mouse.move(box.x + 220, box.y + box.height - 180);
  await page.mouse.up();
  expect(await page.evaluate(() => window.__knowledgeNetworkApp.getSnapshot().pan)).toEqual(cancelledAt);
});
```

- [ ] **Step 2: Run the new tests and verify pan is missing**

```powershell
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --grep "pans only|node pointer|switches renderers|cancels an active pan" --workers=1
```

Expected: the first test fails because pointer pan and Reset are not wired; the remaining failures identify lifecycle gaps only.

- [ ] **Step 3: Add the pan and focus lifecycle to `createNetworkGraph()`**

In `src/knowledge-network/network-graph.js`, add these variables after the element maps are created:

```js
  let drag = null;
  let frame = 0;
  let pendingPan = null;
```

Add these functions before the returned object:

```js
  const bounds = () => {
    const rect = stage.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  };

  function flushPan() {
    frame = 0;
    if (!pendingPan) return;
    dispatch({ type: NETWORK_ACTIONS.SET_PAN, pan: pendingPan, bounds: bounds() });
    pendingPan = null;
  }

  function onPointerDown(event) {
    if (event.button !== 0 || event.target.closest('button, a, input, label, aside')) return;
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPan: { ...getState().pan },
    };
    stage.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    pendingPan = {
      x: drag.startPan.x + event.clientX - drag.startX,
      y: drag.startPan.y + event.clientY - drag.startY,
    };
    if (!frame) frame = windowRef.requestAnimationFrame(flushPan);
  }

  function endPointer(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    stage.releasePointerCapture?.(event.pointerId);
    drag = null;
  }

  function cancelDrag() {
    drag = null;
    pendingPan = null;
    if (frame) windowRef.cancelAnimationFrame(frame);
    frame = 0;
  }

  function onReset() {
    dispatch({ type: NETWORK_ACTIONS.RESET_VIEW, bounds: bounds() });
  }

  function onFocusIn(event) {
    const target = event.target.closest('[data-network-node]');
    if (!target) return;
    const stageRect = stage.getBoundingClientRect();
    const nodeRect = target.getBoundingClientRect();
    let dx = 0;
    let dy = 0;
    const margin = 28;
    if (nodeRect.left < stageRect.left + margin) dx = stageRect.left + margin - nodeRect.left;
    if (nodeRect.right > stageRect.right - margin) dx = stageRect.right - margin - nodeRect.right;
    if (nodeRect.top < stageRect.top + margin) dy = stageRect.top + margin - nodeRect.top;
    if (nodeRect.bottom > stageRect.bottom - margin) dy = stageRect.bottom - margin - nodeRect.bottom;
    if (dx || dy) {
      dispatch({
        type: NETWORK_ACTIONS.SET_PAN,
        pan: { x: getState().pan.x + dx, y: getState().pan.y + dy },
        bounds: bounds(),
      });
    }
  }

  function onResize() {
    dispatch({ type: NETWORK_ACTIONS.SET_PAN, pan: getState().pan, bounds: bounds() });
  }
```

Register the listeners before returning:

```js
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('lostpointercapture', endPointer);
  stage.addEventListener('focusin', onFocusIn);
  reset.addEventListener('click', onReset);
  windowRef.addEventListener('resize', onResize);
  windowRef.addEventListener('blur', cancelDrag);
```

Extend `destroy()` with:

```js
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', endPointer);
      stage.removeEventListener('pointercancel', endPointer);
      stage.removeEventListener('lostpointercapture', endPointer);
      stage.removeEventListener('focusin', onFocusIn);
      reset.removeEventListener('click', onReset);
      windowRef.removeEventListener('resize', onResize);
      windowRef.removeEventListener('blur', cancelDrag);
      cancelDrag();
```

The `createNetworkGraph()` parameter list must include `windowRef`.

- [ ] **Step 4: Run the interaction and lifecycle tests**

```powershell
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --grep "pans only|node pointer|switches renderers|cancels an active pan" --workers=1
```

Expected: 3 tests pass.

- [ ] **Step 5: Add shared error, reduced-motion, and overflow coverage**

Append:

```js
for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`has no horizontal overflow at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/knowledge-library-network.html');
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
  });
}

test('reports zero page and console errors in desktop, mobile, and fallback states', async ({ page }) => {
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await page.goto('/knowledge-library-network.html');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(async () => {
    window.__knowledgeNetworkApp.destroy();
    const { createNetworkErrorPage } = await import('/src/knowledge-network/network-page.js');
    window.__knowledgeNetworkApp = createNetworkErrorPage(
      document.querySelector('#app'),
      'The knowledge-network data is unavailable.',
    );
  });
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test('falls back to the semantic list when SVG initialization is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Document.prototype.createElementNS;
    Document.prototype.createElementNS = function createElementNS(namespace, name, ...rest) {
      if (namespace === 'http://www.w3.org/2000/svg' && name === 'svg') {
        throw new Error('SVG unavailable for test');
      }
      return original.call(this, namespace, name, ...rest);
    };
  });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-experience]')).toHaveAttribute('data-network-renderer', 'list-fallback');
  await expect(page.locator('[data-network-list-item]')).toHaveCount(16);
  await expect(page.locator('[data-network-stage]')).toHaveCount(0);
});

test('removes nonessential transitions for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/knowledge-library-network.html');
  await expect(page.locator('[data-network-world]')).toHaveCSS('transition-duration', '0s');
});
```

- [ ] **Step 6: Run all knowledge-network E2E and focused Unit tests**

```powershell
npm.cmd test -- tests/unit/knowledge-network-data.test.js tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --workers=1
```

Expected: all focused Unit and E2E tests pass with zero page/console errors.

- [ ] **Step 7: Commit the completed interaction lifecycle**

```powershell
git diff --check
git add src/knowledge-network/network-graph.js tests/e2e/knowledge-network.spec.js
git commit -m "feat: add knowledge network pan lifecycle"
```

---

### Task 7: Activate the registry route, Works link, inventory, and build contract

**Files:**
- Modify: `src/portfolio/route-registry.js`
- Modify: `src/portfolio/registry-validation.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `tests/unit/works-data.test.js`
- Modify: `tests/e2e/entries.spec.js`
- Modify: `tests/e2e/works.spec.js`
- Modify: `docs/learning/internal-route-inventory.md`
- Verify: `vite.config.js`

**Interfaces:**
- Consumes: the complete desktop/mobile feature and the existing Works `routeId: 'knowledge-library-network'`.
- Produces: `dataModule: 'knowledge-library-network'`, `implementationStatus: 'implemented'`, `visualStatus: 'no-baseline'`, an active same-site Works link, generated inventory, and a build output.

- [ ] **Step 1: Write failing registry and Works activation tests**

Add to `tests/unit/portfolio-registry.test.js`:

```js
it('requires data modules for started article and network routes', () => {
  const network = getPortfolioRoute('knowledge-library-network');
  expect(network).toMatchObject({
    pageType: 'network',
    dataModule: 'knowledge-library-network',
    implementationStatus: 'implemented',
    visualStatus: 'no-baseline',
  });
  const invalid = PORTFOLIO_ROUTES.map((route) => (
    route.id === 'knowledge-library-network' ? { ...route, dataModule: null } : route
  ));
  const index = PORTFOLIO_ROUTES.findIndex((route) => route.id === 'knowledge-library-network');
  expect(validatePortfolioRoutes(invalid)).toContain(
    `route[${index}].started network must define dataModule`,
  );
});
```

Update the existing implemented-route expectation to this registry-order list after confirming the launch baseline contains the approved B3 and B4 results:

```js
expect(implemented.map((route) => route.id)).toEqual([
  'domain-basics',
  'learning-system',
  'deployment-notes',
  'live-sharing-notes',
  'creator-workflow-notes',
  'knowledge-library-network',
  'local-tool-builder',
  'personal-learning-dashboard',
  'architecture-to-ai',
  'infinite-canvas',
]);
```

If the launch freshness audit shows a different already-integrated route set or order, refresh this Plan before implementation rather than editing the expectation ad hoc.

Add to `tests/unit/works-data.test.js`:

```js
it('activates the knowledge network after its interaction implementation passes', () => {
  expect(resolveWorksItem(
    { id: 'knowledge-network', title: 'Knowledge Library Network', icon: 'KN', kind: 'internal', routeId: 'knowledge-library-network' },
    PORTFOLIO_ROUTES,
  )).toMatchObject({
    interactive: true,
    href: '/knowledge-library-network.html',
    kind: 'internal',
  });
});
```

- [ ] **Step 2: Add failing entry and Works navigation E2E assertions**

Append to `tests/e2e/entries.spec.js`:

```js
test('keeps the knowledge network available at its standalone entry', async ({ page }) => {
  await page.goto('/knowledge-library-network.html');
  await expect(page).toHaveTitle('Knowledge Library Network — Learning Portfolio');
  await expect(page.locator('[data-network-experience]')).toBeVisible();
});
```

Append to the honest-link test in `tests/e2e/works.spec.js` before navigating away:

```js
await expect(page.locator('[data-work-item="knowledge-network"]'))
  .toHaveAttribute('href', '/knowledge-library-network.html');
```

Add a dedicated navigation test:

```js
test('opens the implemented knowledge network from Works and returns', async ({ page }) => {
  await page.goto('/works.html');
  await page.locator('[data-work-item="knowledge-network"]').click();
  await expect(page).toHaveURL(/\/knowledge-library-network\.html$/);
  await expect(page.locator('[data-network-experience]')).toBeVisible();
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
});
```

- [ ] **Step 3: Run the focused tests and verify the route is still unfinished**

```powershell
npm.cmd test -- tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/entries.spec.js tests/e2e/works.spec.js --grep "knowledge network|knowledge-network" --workers=1
```

Expected: FAIL because the registry route still has no data module and is not implemented.

- [ ] **Step 4: Extend started-route validation to network routes**

Replace the B4 article/dashboard condition in `src/portfolio/registry-validation.js` with:

```js
const requiresDataModule = ['article', 'dashboard', 'network'].includes(route.pageType)
  && route.implementationStatus !== 'not-started';
if (requiresDataModule && !route.dataModule) {
  errors.push(`${prefix}.started ${route.pageType} must define dataModule`);
}
```

Keep all existing validation behavior unchanged.

- [ ] **Step 5: Activate the route at implemented / no-baseline**

Change only the `knowledge-library-network` registry entry to include:

```js
dataModule: 'knowledge-library-network',
implementationStatus: 'implemented',
visualStatus: 'no-baseline',
```

Preserve its id, source route, source entry, local route, page type, title, summary, and primary interactions exactly.

Do not modify `src/works/works-data.js` if its current routeId is still correct.

- [ ] **Step 6: Regenerate and verify the inventory**

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
rg -n "knowledge-library-network.*implemented.*no-baseline" docs/learning/internal-route-inventory.md
```

Expected: generation and check pass; the route row contains the data module and current statuses.

- [ ] **Step 7: Run route, Works, entry, inventory, and build checks**

```powershell
npm.cmd test -- tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/unit/knowledge-network-data.test.js tests/unit/knowledge-network-state.test.js tests/unit/knowledge-network-geometry.test.js
npx.cmd playwright test tests/e2e/entries.spec.js tests/e2e/works.spec.js tests/e2e/knowledge-network.spec.js --workers=1
npm.cmd run portfolio:inventory:check
npm.cmd run build
Test-Path dist/knowledge-library-network.html
```

Expected: all focused tests pass, inventory passes, build passes, and the HTML output exists.

- [ ] **Step 8: Commit route activation**

```powershell
git diff --check
git add src/portfolio/route-registry.js src/portfolio/registry-validation.js tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/e2e/entries.spec.js tests/e2e/works.spec.js docs/learning/internal-route-inventory.md
git commit -m "feat: activate knowledge network route"
```

Expected: Vite is already committed from Task 4; this commit activates only registry, Works resolution, tests, and generated inventory.

---

### Task 8: Capture six visual baselines and mark the route matched

**Files:**
- Create: `tests/visual/knowledge-network.visual.spec.js`
- Create: `tests/visual/knowledge-network.visual.spec.js-snapshots/*.png`
- Modify: `src/portfolio/route-registry.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `docs/learning/internal-route-inventory.md`

**Interfaces:**
- Consumes: the implemented route and stable interaction selectors.
- Produces: six approved Windows Chromium baselines and final `visualStatus: 'matched'`.

- [ ] **Step 1: Write the failing visual spec**

Create `tests/visual/knowledge-network.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'Knowledge-network baselines are approved on Windows Chromium.');

async function openNetwork(page, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/knowledge-library-network.html');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'NETWORK'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Knowledge'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
}

test('knowledge network default at 1440x900', async ({ page }) => {
  await openNetwork(page, { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('knowledge-network-default-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network default at 1280x720', async ({ page }) => {
  await openNetwork(page, { width: 1280, height: 720 });
  await expect(page).toHaveScreenshot('knowledge-network-default-1280x720.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network selected at 1440x900', async ({ page }) => {
  await openNetwork(page, { width: 1440, height: 900 });
  await page.locator('[data-network-node="metacognition"]').click();
  await expect(page).toHaveScreenshot('knowledge-network-selected-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network filtered at 1440x900', async ({ page }) => {
  await openNetwork(page, { width: 1440, height: 900 });
  await page.locator('[data-network-filter] input[value="practice"]').check();
  await expect(page).toHaveScreenshot('knowledge-network-filtered-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network list at 390x844', async ({ page }) => {
  await openNetwork(page, { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('knowledge-network-list-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('knowledge network expanded list at 390x844', async ({ page }) => {
  await openNetwork(page, { width: 390, height: 844 });
  await page.locator('[data-network-filter] input[value="reflection"]').check();
  await page.locator('[data-network-list-toggle="metacognition"]').click();
  await expect(page).toHaveScreenshot('knowledge-network-list-expanded-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});
```

- [ ] **Step 2: Run visual tests and verify baselines are absent**

```powershell
npx.cmd playwright test tests/visual/knowledge-network.visual.spec.js --workers=1
```

Expected: FAIL because six approved snapshots do not exist.

- [ ] **Step 3: Generate the six candidate baselines**

```powershell
npx.cmd playwright test tests/visual/knowledge-network.visual.spec.js --update-snapshots --workers=1
```

Expected: six PNG files are created under the Windows Chromium snapshot directory.

- [ ] **Step 4: Inspect every baseline before approval**

Open all six PNGs and verify:

```text
knowledge-network-default-1440x900
knowledge-network-default-1280x720
knowledge-network-selected-1440x900
knowledge-network-filtered-1440x900
knowledge-network-list-390x844
knowledge-network-list-expanded-390x844
```

Reject and fix the implementation if any node label overlaps, the inspector hides the central cluster, selected/neighbor/muted states depend only on color, 1280×720 loses the main task, mobile resembles a compressed graph, focus or touch targets are unclear, or horizontal overflow appears. Regenerate only after a targeted fix and rerun related E2E.

- [ ] **Step 5: Prove the approved baselines are stable**

```powershell
npx.cmd playwright test tests/visual/knowledge-network.visual.spec.js --workers=1
npx.cmd playwright test tests/e2e/knowledge-network.spec.js --workers=1
```

Expected: all six visual tests and all knowledge-network E2E tests pass without snapshot updates.

- [ ] **Step 6: Mark the route matched and regenerate inventory**

Change only the route's visual status:

```js
visualStatus: 'matched',
```

Update the focused registry expectation from `no-baseline` to `matched`, then run:

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npm.cmd test -- tests/unit/portfolio-registry.test.js
```

Expected: the generated route row is `implemented + matched`.

- [ ] **Step 7: Commit the approved visual state**

```powershell
git diff --check
git add tests/visual/knowledge-network.visual.spec.js tests/visual/knowledge-network.visual.spec.js-snapshots src/portfolio/route-registry.js tests/unit/portfolio-registry.test.js docs/learning/internal-route-inventory.md
git commit -m "test: approve knowledge network visuals"
```

Expected: the commit contains the visual spec, exactly six baseline PNGs, final route status, focused registry expectation, and generated inventory.

---

### Task 9: Run the full gate, synchronize rules, and create Verification

**Files:**
- Modify: `CLAUDE.md`
- Generate: `AGENTS.md` via `scripts/sync-agent-rules.ps1`
- Create: `docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md`

**Interfaces:**
- Consumes: the clean completed implementation, approved snapshots, route inventory, all inherited tests, and Monitor launch evidence.
- Produces: matching rules, exact observed full-gate evidence, a committed Verification, and a clean branch ready for Monitor registration.

- [ ] **Step 1: Run focused scope and forbidden-capability scans**

```powershell
$ErrorActionPreference = 'Stop'
$monitor = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
$monitorText = Get-Content -Raw $monitor
$block = [regex]::Match($monitorText, '(?s)### S4-B5A.*?(?=### S4-B5B)').Value
if ($block -notmatch 'baseCommit: ([0-9a-f]{7,40})') { throw 'S4-B5A baseCommit missing' }
$baseCommit = $Matches[1]

git diff --name-status "$baseCommit...HEAD"
git diff --name-only "$baseCommit...HEAD" -- src/home src/canvas src/content src/dashboards src/design-showcase src/history-pages src/styles/canvas.css
rg -n "innerHTML|insertAdjacentHTML|eval\(|new Function|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|WebSocket|EventSource" src/knowledge-network knowledge-library-network.html
rg -n "d3|cytoscape|sigma|vis-network|forceSimulation|hiesther\.me|Esther|Bookshelf|心理学|被讨厌的勇气" src/knowledge-network knowledge-library-network.html public/assets/learning-placeholders/knowledge-network-og.svg
```

Expected: changed paths are limited to the approved B5A files, shared registry/build/inventory/tests, rules, and Verification. All forbidden-path and forbidden-capability scans return no matches. `hiesther.me` appears only in the committed reference audit source line.

- [ ] **Step 2: Run the complete automated gate**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
git diff --check
```

Expected: every command passes. Record literal observed test counts and the exact HTML output count; do not use counts predicted in planning documents.

- [ ] **Step 3: Verify metadata, output, mobile semantics, and runtime cleanliness**

```powershell
Test-Path dist/knowledge-library-network.html
Select-String -Path dist/knowledge-library-network.html -Pattern 'Knowledge Library Network'
Select-String -Path dist/knowledge-library-network.html -Pattern 'knowledge-network-og.svg'
npx.cmd playwright test tests/e2e/knowledge-network.spec.js tests/visual/knowledge-network.visual.spec.js --workers=1
git status --short
```

Expected: output exists, metadata is present, focused E2E/visual passes again, and only the pending rule/Verification edits remain after the next steps.

- [ ] **Step 4: Update the authoritative project rules and synchronize the mirror**

Edit only `CLAUDE.md` so Project Scope records that Stage 4 B5A Knowledge Network is complete and that B5B remains the next serial implementation unit. Preserve unrelated rules.

Run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'Rule mirror mismatch' }
git diff --check
```

Expected: the sync script is the only writer of `AGENTS.md`; hashes match.

- [ ] **Step 5: Write the exact Verification document from observed evidence**

Create `docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md` with these sections and factual statements. Under the automated-gate and Git-evidence sections, record the literal outputs observed in Steps 1–4 rather than predicted totals.

```markdown
# Portfolio Knowledge Network Verification

## Batch Identity

This document verifies Stage 4 Monitor unit `S4-B5A`, implemented on `feature/portfolio-knowledge-network` from the Monitor-recorded `feature/works-portfolio` base.

## Delivered Route

- `/knowledge-library-network.html`
- route id: `knowledge-library-network`
- data module: `knowledge-library-network`
- final status: `implemented + matched`
- Works item: active same-site link

## Data Evidence

The committed original dataset contains four approved categories, sixteen concepts, twelve resources, and twenty validated undirected edges. Validation rejects invalid ids, references, coordinates, enums, markup, self-connections, and reverse duplicate edges.

## Behavior Evidence

Desktop verification covers category filtering, concept selection, related-node and edge emphasis, inspector content, Escape focus return, background-only pointer pan, Reset view, resize clamping, and renderer cleanup. Mobile verification covers the semantic filtered list, one expanded concept, preserved concept intent across the 720px threshold, touch targets, and zero horizontal overflow.

## Accessibility and Responsive Evidence

The route uses semantic landmarks, a skip link, native fieldset/radio filtering, button nodes, SVG title and description, a screen-reader relationship summary, a polite live region, visible focus states, reduced-motion handling, and a visible mobile list instead of a compressed graph.

## Visual Approval

The six approved Windows Chromium baselines cover 1440×900 default and selected states, 1280×720 default, 1440×900 filtered, and 390×844 collapsed and expanded list states. Each image was inspected before `visualStatus` changed to `matched`.

## Automated Gates

Record the literal passing Unit, E2E, Canvas performance, visual, inventory, and build results from the committed child HEAD.

## Assets and Content

All product copy, graph data, CSS, and the OG SVG are original generic learning material. Public reference screenshots remain ignored and no personal text, books, quotes, avatar, logo, brand asset, remote runtime data, or third-party graph library is included.

## Scope Audit

Record the exact changed-path list and the zero-result forbidden-path, forbidden-capability, unsafe-DOM, remote-runtime, copied-content, and graph-library scans.

## Rule Mirror

Record the matching SHA-256 hashes for `CLAUDE.md` and generated `AGENTS.md`.

## Git Evidence

Record the Monitor base commit, final implementation commit, Verification commit, clean worktree result, and confirmation that the Monitor remains the only integration owner.

## Monitor Handoff

The child branch is ready for the Monitor to register as `verified`. This Verification does not merge the branch or advance the Stage 4 cursor.
```

Do not leave predicted counts, unfinished markers, angle-bracket substitutions, or unsupported claims in the committed Verification.

- [ ] **Step 6: Re-run the final committed-state prerequisites**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'Rule mirror mismatch before Verification commit' }
git diff --check
```

Expected: all commands pass after the rule update and before evidence is committed.

- [ ] **Step 7: Commit rules and Verification**

```powershell
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md
git commit -m "docs: verify portfolio knowledge network"
git status --short --branch
git log -12 --oneline --decorate
```

Expected: the worktree is clean at the final Verification commit.

- [ ] **Step 8: Perform the final handoff audit**

```powershell
$head = (git rev-parse HEAD).Trim()
git cat-file -e "${head}:docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md"
git merge-base --is-ancestor "$baseCommit" HEAD
if ($LASTEXITCODE -ne 0) { throw 'Monitor base is not an ancestor of child HEAD' }
npm.cmd run portfolio:inventory:check
git status --short
```

Expected: Verification exists at child HEAD, the Monitor base is an ancestor, inventory passes, and status is empty. Report the child HEAD and Verification commit to the Monitor; do not merge or advance B5B.

## Completion Checklist

- [ ] The public reference was freshly audited and only textual findings were committed.
- [ ] The original dataset is exactly 4 categories, 16 concepts, 12 resources, and 20 valid edges.
- [ ] Desktop filtering, selection, inspector, pan, Reset, keyboard, and focus behavior pass.
- [ ] Mobile uses the semantic single-expand list with no desktop graph mounted.
- [ ] The route, Works link, registry, inventory, Vite input, and build output agree.
- [ ] Six visual baselines were inspected and pass without snapshot updates.
- [ ] Full Unit, E2E, Canvas performance, visual, inventory, and build gates pass.
- [ ] No forbidden module, dependency, copied content, remote runtime, persistence, or Stage 5 capability was added.
- [ ] `CLAUDE.md` and generated `AGENTS.md` hashes match.
- [ ] Verification is committed, the child worktree is clean, and the Monitor remains the only integration owner.
