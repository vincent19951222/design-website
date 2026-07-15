# Stage Four Portfolio Finalization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task with Inline Execution. Steps use checkbox (- [ ]) syntax for tracking.

**Goal:** Close Stage 4 with a machine-checked 19-entry manifest, complete route and return navigation, required SEO/OG metadata, a 38-item core visual matrix, and the final full regression gate.

**Architecture:** A finalization-only manifest describes every source entry, build output, route identity, metadata, ready selector, and core desktop/mobile baseline. Small Node audit scripts compare that manifest with route registry, Works data, Vite inputs, source HTML, committed screenshots, and dist output; product changes are limited to missing metadata and the known Canvas return link/mobile baseline.

**Tech Stack:** Vanilla JavaScript ES modules, Node.js filesystem APIs, Vite multi-page build, Vitest, Playwright, Markdown evidence, and existing project CSS/DOM modules.

## Global Constraints

- Execute only after the Stage 4 Monitor records S4-B5C as integrated with postMergeGate passed and advances currentCursor to S4-B6.
- Create feature/portfolio-finalization at E:\Projects\design-website\.worktrees\portfolio-finalization from the literal Monitor launch commit on the then-current feature/works-portfolio.
- Use docs/superpowers/specs/2026-07-14-portfolio-finalization-design.md as the batch authority.
- Keep docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md unchanged inside the child branch; the integration Monitor owns final Stage 4 transitions.
- If the S4-B5C post-merge route registry, source paths, Vite inputs, visual filenames, rule files, or test commands materially differ from this Plan, stop and refresh the Spec and Plan before product changes.
- B6 may fix route wiring, Back to Works, source HTML metadata, build inputs, audit scripts, tests, and missing core visual coverage.
- B6 must not implement a missing renderer, missing approved interaction, or unmatched page from an earlier batch. Return that route to its owning batch.
- Preserve the Field Notes Collection explicit Works placeholder; it is not an inventory route.
- Do not add a router, CMS, backend, authentication, analytics, canonical tags, JSON-LD, persistence, or Stage 5 capability.
- Do not redesign matched pages or refactor owning page modules.
- Commit only original generic metadata and project-owned assets.
- Every product or test task begins with a failing check, adds the minimum change, runs related verification, reviews the diff, and creates a task-level commit.
- Primary viewports remain 1440×900, 1280×720, and 390×844.
- CLAUDE.md is authoritative. Never edit AGENTS.md directly; regenerate it only in the final Verification task.
- Do not merge the child branch. The Monitor performs the verified non-fast-forward merge and final post-merge gate.

## Execution Preflight

- [ ] **Step 1: Verify Monitor launch ownership**

~~~powershell
$monitor = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
git status --short --branch
git log -12 --oneline --decorate
Select-String -Path $monitor -Pattern '^currentCursor: S4-B6$'
Select-String -Path $monitor -Pattern '^currentManagedUnit: S4-B6$'
Select-String -Path $monitor -Pattern '^status: in-progress$'
Select-String -Path $monitor -Pattern '^dependsOn: S4-B5C$'
Select-String -Path $monitor -Pattern '^baseCommit: [0-9a-f]{7,40}$'
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
~~~

Expected: branch is feature/portfolio-finalization, the worktree is clean, Monitor owns S4-B6 as the only in-progress unit, S4-B5C is integrated, and rule hashes match.

- [ ] **Step 2: Run and record the inherited S4-B5C gate**

~~~powershell
npm.cmd install --package-lock=false
npm.cmd run portfolio:inventory:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert @performance --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
$htmlCount = (Get-ChildItem dist -Recurse -Filter *.html).Count
if ($htmlCount -ne 19) { throw "Expected 19 built HTML entries, found $htmlCount" }
~~~

Expected: every inherited command passes and dist contains 19 HTML files. Record literal Unit, E2E, performance, visual, and duration outputs for Task 7. Expected visual baseline from the approved queue is 111; if the literal value differs, refresh later count statements before product changes.

---

### Task 1: Audit Stage 4 completion before changing product files

**Files:**

- Create: docs/learning/stage-four-finalization-audit.md
- Read: docs/learning/internal-route-inventory.md
- Read: src/portfolio/route-registry.js
- Read: vite.config.js

**Interfaces:**

- Produces a committed literal B5C baseline and a go/no-go decision.
- Does not repair incomplete owning-batch product scope.

- [ ] **Step 1: Verify all registry routes are complete**

~~~powershell
@'
import { PORTFOLIO_ROUTES } from './src/portfolio/route-registry.js';
const incomplete = PORTFOLIO_ROUTES.filter((route) =>
  route.implementationStatus !== 'implemented' || route.visualStatus !== 'matched');
if (PORTFOLIO_ROUTES.length !== 17 || incomplete.length) {
  console.error(JSON.stringify({ routeCount: PORTFOLIO_ROUTES.length, incomplete }, null, 2));
  process.exit(1);
}
console.log(JSON.stringify(PORTFOLIO_ROUTES.map(({ id, localRoute, implementationStatus, visualStatus }) => ({
  id, localRoute, implementationStatus, visualStatus,
})), null, 2));
'@ | node --input-type=module -
~~~

Expected: exactly 17 routes print and every status is implemented / matched. If not, stop and return the route to B3, B4, B5A, B5B, or B5C.

- [ ] **Step 2: Verify the 19 Vite inputs and source entries**

~~~powershell
@'
import path from 'node:path';
import config from './vite.config.js';
const inputs = config.build.rollupOptions.input;
const files = Object.values(inputs).map((file) => path.relative(process.cwd(), file).replaceAll('\\', '/'));
if (files.length !== 19) {
  console.error(JSON.stringify(files, null, 2));
  process.exit(1);
}
console.log(JSON.stringify(files, null, 2));
'@ | node --input-type=module -
~~~

Expected: 19 unique source HTML paths print. If a previously approved entry is missing, inspect its owning Verification before deciding whether the gap is wiring or incomplete scope.

- [ ] **Step 3: Write the literal audit**

Create docs/learning/stage-four-finalization-audit.md:

~~~markdown
# Stage Four Finalization Audit

## Launch evidence

- Monitor unit: S4-B6
- Dependency: S4-B5C integrated with post-merge gate passed
- Base commit: record the literal Monitor launch commit
- Rule mirror: matching SHA-256

## Inherited gate

- Route inventory: passed
- Unit: record literal file and test totals
- E2E: record literal total
- Infinite Canvas performance: record literal total
- Visual: record literal total
- Build: 19 HTML entries

## Route completion

- Registry routes: 17
- implementationStatus implemented: 17
- visualStatus matched: 17
- Incomplete owning-batch routes: none

## Finalization scope

- Entry manifest and automated checks required
- SEO/OG completion required
- Canvas Back to Works wiring required
- Canvas 390×844 core baseline required
- No earlier page renderer or interaction requires implementation
~~~

Replace every record-literal instruction with command output before committing.

- [ ] **Step 4: Review and commit**

~~~powershell
rg -n 'record literal|TBD|TODO|unknown later|not-recorded' docs/learning/stage-four-finalization-audit.md
git diff --check
git diff -- docs/learning/stage-four-finalization-audit.md
git add docs/learning/stage-four-finalization-audit.md
git commit -m "docs: audit stage four completion"
~~~

Expected: scan returns no matches and the audit contains only literal evidence.

---

### Task 2: Add the 19-entry manifest and entry checker

**Files:**

- Create: scripts/stage-four-entry-manifest.mjs
- Create: scripts/check-stage-four-entries.mjs
- Create: tests/unit/stage-four-entry-manifest.test.js
- Modify: package.json
- Create: docs/learning/stage-four-entry-audit.md through the checker

**Interfaces:**

- Produces STAGE_FOUR_ENTRIES, getStageFourEntry(id), inspectHtmlMetadata(html, entry), and checkStageFourEntries({ rootDir, checkDist }).
- Adds seven Unit tests.
- Adds portfolio:stage-four:entries and portfolio:stage-four:report commands.

- [ ] **Step 1: Write the failing manifest Unit tests**

Create tests/unit/stage-four-entry-manifest.test.js:

~~~js
import { describe, expect, it } from 'vitest';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import { WORKS_DIMENSIONS } from '../../src/works/works-data.js';
import {
  STAGE_FOUR_ENTRIES,
  getStageFourEntry,
} from '../../scripts/stage-four-entry-manifest.mjs';
import { inspectHtmlMetadata } from '../../scripts/check-stage-four-entries.mjs';

describe('Stage Four entry manifest', () => {
  it('defines exactly 19 unique entries', () => {
    expect(STAGE_FOUR_ENTRIES).toHaveLength(19);
    for (const field of ['id', 'inputName', 'localRoute', 'sourceHtml', 'distHtml']) {
      expect(new Set(STAGE_FOUR_ENTRIES.map((entry) => entry[field])).size).toBe(19);
    }
  });

  it('covers every registry route exactly once', () => {
    const routeIds = STAGE_FOUR_ENTRIES.map((entry) => entry.routeId).filter(Boolean);
    expect(routeIds.sort()).toEqual(PORTFOLIO_ROUTES.map((route) => route.id).sort());
    expect(getStageFourEntry('missing')).toBeNull();
  });

  it('defines complete local metadata', () => {
    STAGE_FOUR_ENTRIES.forEach((entry) => {
      expect(entry.title.trim()).not.toBe('');
      expect(entry.description.trim()).not.toBe('');
      expect(entry.favicon).toMatch(/^\/assets\//);
      expect(entry.ogImage).toMatch(/^\/assets\//);
      expect(entry.readySelector).toMatch(/^\[/);
    });
  });

  it('defines a 38-item unique core visual matrix', () => {
    const baselines = STAGE_FOUR_ENTRIES.flatMap((entry) => [
      entry.desktopBaseline,
      entry.mobileBaseline,
    ]);
    expect(baselines).toHaveLength(38);
    expect(new Set(baselines).size).toBe(38);
  });

  it('requires Back to Works only for the 17 internal routes', () => {
    expect(STAGE_FOUR_ENTRIES.filter((entry) => entry.requiresBackToWorks)).toHaveLength(17);
    expect(getStageFourEntry('home').requiresBackToWorks).toBe(false);
    expect(getStageFourEntry('works').requiresBackToWorks).toBe(false);
  });

  it('accepts complete HTML metadata and rejects missing metadata', () => {
    const entry = getStageFourEntry('home');
    const complete = '<title>' + entry.title + '</title>'
      + '<meta name="description" content="' + entry.description + '">'
      + '<link rel="icon" href="' + entry.favicon + '">'
      + '<meta property="og:title" content="' + entry.title + '">'
      + '<meta property="og:description" content="' + entry.description + '">'
      + '<meta property="og:image" content="' + entry.ogImage + '">';
    expect(inspectHtmlMetadata(complete, entry)).toEqual([]);
    expect(inspectHtmlMetadata('<title>Wrong</title>', entry)).toHaveLength(6);
  });

  it('keeps the explicit Field Notes placeholder outside the route manifest', () => {
    const fieldNotes = WORKS_DIMENSIONS.flatMap((dimension) => dimension.items)
      .find((item) => item.id === 'future-notes');
    expect(fieldNotes).toMatchObject({ kind: 'placeholder' });
    expect(getStageFourEntry('future-notes')).toBeNull();
  });
});
~~~

- [ ] **Step 2: Run the tests and verify failure**

~~~powershell
npx.cmd vitest run tests/unit/stage-four-entry-manifest.test.js
~~~

Expected: FAIL because the manifest and checker do not exist.

- [ ] **Step 3: Create the exact 19-entry manifest**

Create scripts/stage-four-entry-manifest.mjs:

~~~js
const MARK = '/assets/learning-placeholders/stage-four-mark.svg';
const OG = '/assets/learning-placeholders/stage-four-og.svg';

const entry = (definition) => Object.freeze({
  routeId: null,
  requiresBackToWorks: true,
  favicon: MARK,
  ogImage: OG,
  ...definition,
});

export const STAGE_FOUR_ENTRIES = Object.freeze([
  entry({ id: 'home', inputName: 'home', localRoute: '/', sourceHtml: 'index.html', distHtml: 'dist/index.html', title: 'Learning OS Home', description: 'A playful local learning operating system with projects, notes, and an independent Infinite Canvas.', readySelector: '[data-testid="home-experience"]', requiresBackToWorks: false, desktopBaseline: 'home-desktop-1440x900.png', mobileBaseline: 'home-desktop-390x844.png' }),
  entry({ id: 'works', inputName: 'works', localRoute: '/works.html', sourceHtml: 'works.html', distHtml: 'dist/works.html', title: 'Learning Portfolio', description: 'A portfolio of learning systems, interactive tools, visual experiments, and practical notes.', readySelector: '[data-testid="works-page"]', requiresBackToWorks: false, desktopBaseline: 'works-1440x900.png', mobileBaseline: 'works-390x844.png' }),
  entry({ id: 'infinite-canvas', routeId: 'infinite-canvas', inputName: 'infiniteCanvas', localRoute: '/infinite-canvas.html', sourceHtml: 'infinite-canvas.html', distHtml: 'dist/infinite-canvas.html', title: 'Infinite Canvas Learning Lab', description: 'A local spatial workspace for arranging learning cards, images, notes, and connections.', readySelector: '[data-testid="canvas-viewport"]', desktopBaseline: 'canvas-1440x900.png', mobileBaseline: 'canvas-390x844.png' }),
  entry({ id: 'domain-basics', routeId: 'domain-basics', inputName: 'domainBasics', localRoute: '/tutorials/domain-basics/', sourceHtml: 'tutorials/domain-basics/index.html', distHtml: 'dist/tutorials/domain-basics/index.html', title: 'Domain Basics — Learning Portfolio', description: 'A practical learning guide to domains, DNS records, verification, and safe launch preparation.', readySelector: '[data-testid="content-page"]', desktopBaseline: 'domain-basics-top-1440x900.png', mobileBaseline: 'domain-basics-top-390x844.png' }),
  entry({ id: 'deployment-notes', routeId: 'deployment-notes', inputName: 'deploymentNotes', localRoute: '/tutorials/deployment-notes/', sourceHtml: 'tutorials/deployment-notes/index.html', distHtml: 'dist/tutorials/deployment-notes/index.html', title: 'Deployment Notes — Learning Portfolio', description: 'A careful static release workflow with build checks, verification, and rollback.', readySelector: '[data-testid="content-page"]', desktopBaseline: 'deployment-notes-top-1440x900.png', mobileBaseline: 'deployment-notes-top-390x844.png' }),
  entry({ id: 'live-sharing-notes', routeId: 'live-sharing-notes', inputName: 'liveSharingNotes', localRoute: '/tutorials/live-sharing-notes/', sourceHtml: 'tutorials/live-sharing-notes/index.html', distHtml: 'dist/tutorials/live-sharing-notes/index.html', title: 'Live Sharing Notes — Learning Portfolio', description: 'A repeatable workflow for preparing, facilitating, and reviewing a live learning session.', readySelector: '[data-testid="content-page"]', desktopBaseline: 'live-sharing-notes-top-1440x900.png', mobileBaseline: 'live-sharing-notes-top-390x844.png' }),
  entry({ id: 'creator-workflow-notes', routeId: 'creator-workflow-notes', inputName: 'creatorWorkflowNotes', localRoute: '/tutorials/creator-workflow-notes/', sourceHtml: 'tutorials/creator-workflow-notes/index.html', distHtml: 'dist/tutorials/creator-workflow-notes/index.html', title: 'Creator Workflow Notes — Learning Portfolio', description: 'A capture-to-publish workflow for shaping one clear idea and learning from the result.', readySelector: '[data-testid="content-page"]', desktopBaseline: 'creator-workflow-notes-top-1440x900.png', mobileBaseline: 'creator-workflow-notes-top-390x844.png' }),
  entry({ id: 'architecture-to-ai', routeId: 'architecture-to-ai', inputName: 'architectureToAi', localRoute: '/tutorials/architecture-to-ai/', sourceHtml: 'tutorials/architecture-to-ai/index.html', distHtml: 'dist/tutorials/architecture-to-ai/index.html', title: 'Architecture to AI — Learning Portfolio', description: 'A constraint-led visual workflow from architectural studies to comparable generated directions.', readySelector: '[data-testid="content-page"]', desktopBaseline: 'architecture-to-ai-top-1440x900.png', mobileBaseline: 'architecture-to-ai-top-390x844.png' }),
  entry({ id: 'learning-system', routeId: 'learning-system', inputName: 'learningSystem', localRoute: '/dashboards/learning-system/', sourceHtml: 'dashboards/learning-system/index.html', distHtml: 'dist/dashboards/learning-system/index.html', title: 'Learning System — Learning Portfolio', description: 'A four-step system for capturing, connecting, practicing, and reflecting.', readySelector: '[data-testid="dashboard-page"]', desktopBaseline: 'learning-system-default-1440x900.png', mobileBaseline: 'learning-system-default-390x844.png' }),
  entry({ id: 'local-tool-builder', routeId: 'local-tool-builder', inputName: 'localToolBuilder', localRoute: '/tools/local-tool-builder/', sourceHtml: 'tools/local-tool-builder/index.html', distHtml: 'dist/tools/local-tool-builder/index.html', title: 'Local Tool Builder — Learning Portfolio', description: 'A local workbench for exploring, configuring, and previewing deterministic learning tools.', readySelector: '[data-testid="dashboard-page"]', desktopBaseline: 'local-tool-builder-default-1440x900.png', mobileBaseline: 'local-tool-builder-default-390x844.png' }),
  entry({ id: 'personal-learning-dashboard', routeId: 'personal-learning-dashboard', inputName: 'personalLearningDashboard', localRoute: '/dashboards/personal-learning/', sourceHtml: 'dashboards/personal-learning/index.html', distHtml: 'dist/dashboards/personal-learning/index.html', title: 'Personal Learning Dashboard — Learning Portfolio', description: 'A responsive view of current learning projects, connected notes, and review questions.', readySelector: '[data-testid="dashboard-page"]', desktopBaseline: 'personal-learning-dashboard-default-1440x900.png', mobileBaseline: 'personal-learning-dashboard-default-390x844.png' }),
  entry({ id: 'knowledge-library-network', routeId: 'knowledge-library-network', inputName: 'knowledgeLibraryNetwork', localRoute: '/knowledge-library-network.html', sourceHtml: 'knowledge-library-network.html', distHtml: 'dist/knowledge-library-network.html', title: 'Knowledge Library Network — Learning Portfolio', description: 'An accessible concept network for filtering, selecting, and reading connected learning references.', readySelector: '[data-network-experience]', desktopBaseline: 'knowledge-network-default-1440x900.png', mobileBaseline: 'knowledge-network-list-390x844.png' }),
  entry({ id: 'learning-design-system', routeId: 'learning-design-system', inputName: 'learningDesignSystem', localRoute: '/design-system/', sourceHtml: 'design-system/index.html', distHtml: 'dist/design-system/index.html', title: 'Learning Design System — Learning Portfolio', description: 'A local showcase of reusable learning-interface tokens, foundations, and navigation.', readySelector: '[data-testid="design-showcase-page"]', desktopBaseline: 'learning-design-system-default-1440x900.png', mobileBaseline: 'learning-design-system-default-390x844.png' }),
  entry({ id: 'components-preview', routeId: 'components-preview', inputName: 'componentsPreview', localRoute: '/design-system/components-preview.html', sourceHtml: 'design-system/components-preview.html', distHtml: 'dist/design-system/components-preview.html', title: 'Components Preview — Learning Portfolio', description: 'An interactive preview of component categories, themes, and sizes.', readySelector: '[data-testid="design-showcase-page"]', desktopBaseline: 'components-preview-default-1440x900.png', mobileBaseline: 'components-preview-default-390x844.png' }),
  entry({ id: 'readme-cards', routeId: 'readme-cards', inputName: 'readmeCards', localRoute: '/design-system/readme-cards.html', sourceHtml: 'design-system/readme-cards.html', distHtml: 'dist/design-system/readme-cards.html', title: 'ReadMe Cards — Learning Portfolio', description: 'A focused set of readable project cards with category and state previews.', readySelector: '[data-testid="design-showcase-page"]', desktopBaseline: 'readme-cards-default-1440x900.png', mobileBaseline: 'readme-cards-default-390x844.png' }),
  entry({ id: 'design-skill-story', routeId: 'design-skill-story', inputName: 'designSkillStory', localRoute: '/design-system/design-skill-story.html', sourceHtml: 'design-system/design-skill-story.html', distHtml: 'dist/design-system/design-skill-story.html', title: 'Design Skill Story — Learning Portfolio', description: 'A visual story of observation, composition, testing, and reusable design practice.', readySelector: '[data-testid="design-showcase-page"]', desktopBaseline: 'design-skill-story-default-1440x900.png', mobileBaseline: 'design-skill-story-default-390x844.png' }),
  entry({ id: 'interface-archive-v1', routeId: 'interface-archive-v1', inputName: 'interfaceArchiveV1', localRoute: '/interface-archive-v1.html', sourceHtml: 'interface-archive-v1.html', distHtml: 'dist/interface-archive-v1.html', title: 'Interface Archive V1 — Learning Portfolio', description: 'An isolated reconstruction of an early learning-interface direction.', readySelector: '[data-testid="history-page"]', desktopBaseline: 'interface-archive-v1-1440x900.png', mobileBaseline: 'interface-archive-v1-390x844.png' }),
  entry({ id: 'interface-archive-v2', routeId: 'interface-archive-v2', inputName: 'interfaceArchiveV2', localRoute: '/interface-archive-v2.html', sourceHtml: 'interface-archive-v2.html', distHtml: 'dist/interface-archive-v2.html', title: 'Interface Archive V2 — Learning Portfolio', description: 'An isolated reconstruction of a later learning-interface direction.', readySelector: '[data-testid="history-page"]', desktopBaseline: 'interface-archive-v2-1440x900.png', mobileBaseline: 'interface-archive-v2-390x844.png' }),
  entry({ id: 'hero-type-playground', routeId: 'hero-type-playground', inputName: 'heroTypePlayground', localRoute: '/hero-type-playground.html', sourceHtml: 'hero-type-playground.html', distHtml: 'dist/hero-type-playground.html', title: 'Hero Type Playground — Learning Portfolio', description: 'A focused typography playground with four deterministic hero variants.', readySelector: '[data-testid="history-page"]', desktopBaseline: 'hero-playground-editorial-1440x900.png', mobileBaseline: 'hero-playground-editorial-390x844.png' }),
]);

const ENTRIES_BY_ID = new Map(STAGE_FOUR_ENTRIES.map((item) => [item.id, item]));

export function getStageFourEntry(id) {
  return ENTRIES_BY_ID.get(id) ?? null;
}
~~~

- [ ] **Step 4: Create the entry checker**

Create scripts/check-stage-four-entries.mjs:

~~~js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import viteConfig from '../vite.config.js';
import { PORTFOLIO_ROUTES } from '../src/portfolio/route-registry.js';
import { WORKS_DIMENSIONS, resolveWorksItem } from '../src/works/works-data.js';
import { STAGE_FOUR_ENTRIES } from './stage-four-entry-manifest.mjs';

function tags(html, name) {
  return html.match(new RegExp('<' + name + '\\b[^>]*>', 'gi')) ?? [];
}

function attribute(tag, name) {
  return tag.match(new RegExp('\\b' + name + '=["\\\']([^"\\\']+)["\\\']', 'i'))?.[1] ?? '';
}

function metaContent(html, key, value) {
  return tags(html, 'meta').find((tag) => attribute(tag, key) === value)
    ? attribute(tags(html, 'meta').find((tag) => attribute(tag, key) === value), 'content')
    : '';
}

export function inspectHtmlMetadata(html, entry) {
  const errors = [];
  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim() ?? '';
  const description = metaContent(html, 'name', 'description');
  const ogTitle = metaContent(html, 'property', 'og:title');
  const ogDescription = metaContent(html, 'property', 'og:description');
  const ogImage = metaContent(html, 'property', 'og:image');
  const favicon = tags(html, 'link').find((tag) => attribute(tag, 'rel').split(/\s+/).includes('icon'));
  if (title !== entry.title) errors.push(entry.id + ': title mismatch');
  if (description !== entry.description) errors.push(entry.id + ': description mismatch');
  if (ogTitle !== entry.title) errors.push(entry.id + ': og:title mismatch');
  if (ogDescription !== entry.description) errors.push(entry.id + ': og:description mismatch');
  if (ogImage !== entry.ogImage) errors.push(entry.id + ': og:image mismatch');
  if (!favicon || attribute(favicon, 'href') !== entry.favicon) errors.push(entry.id + ': favicon mismatch');
  return errors;
}

export function checkStageFourEntries({
  rootDir = process.cwd(),
  checkDist = false,
} = {}) {
  const errors = [];
  const registry = new Map(PORTFOLIO_ROUTES.map((route) => [route.id, route]));
  const inputs = viteConfig.build.rollupOptions.input;
  if (STAGE_FOUR_ENTRIES.length !== 19) errors.push('manifest must contain 19 entries');
  if (Object.keys(inputs).length !== 19) errors.push('Vite must contain 19 inputs');
  for (const entry of STAGE_FOUR_ENTRIES) {
    const sourcePath = path.join(rootDir, entry.sourceHtml);
    if (!fs.existsSync(sourcePath)) {
      errors.push(entry.id + ': source HTML missing');
      continue;
    }
    const input = inputs[entry.inputName];
    const relativeInput = input ? path.relative(rootDir, input).replaceAll('\\', '/') : '';
    if (relativeInput !== entry.sourceHtml) errors.push(entry.id + ': Vite input mismatch');
    errors.push(...inspectHtmlMetadata(fs.readFileSync(sourcePath, 'utf8'), entry));
    if (checkDist && !fs.existsSync(path.join(rootDir, entry.distHtml))) {
      errors.push(entry.id + ': dist HTML missing');
    }
    if (entry.routeId) {
      const route = registry.get(entry.routeId);
      if (!route) errors.push(entry.id + ': registry route missing');
      else {
        if (route.localRoute !== entry.localRoute) errors.push(entry.id + ': localRoute mismatch');
        if (route.implementationStatus !== 'implemented') errors.push(entry.id + ': route not implemented');
        if (route.visualStatus !== 'matched') errors.push(entry.id + ': route not matched');
      }
    }
  }
  const manifestedRoutes = new Set(STAGE_FOUR_ENTRIES.map((entry) => entry.routeId).filter(Boolean));
  for (const route of PORTFOLIO_ROUTES) {
    if (!manifestedRoutes.has(route.id)) errors.push(route.id + ': route absent from manifest');
  }
  for (const item of WORKS_DIMENSIONS.flatMap((dimension) => dimension.items)) {
    if (item.kind !== 'internal') continue;
    const resolved = resolveWorksItem(item, PORTFOLIO_ROUTES);
    if (!resolved.interactive || !resolved.href) errors.push(item.id + ': internal Works item is not active');
  }
  return errors;
}

export function renderEntryAudit() {
  const lines = [
    '# Stage Four Entry Audit',
    '',
    '> Generated from scripts/stage-four-entry-manifest.mjs. Do not edit manually.',
    '',
    '| ID | Route | Source | Dist | SEO |',
    '|---|---|---|---|---|',
  ];
  for (const entry of STAGE_FOUR_ENTRIES) {
    lines.push('| ' + entry.id + ' | ' + entry.localRoute + ' | ' + entry.sourceHtml + ' | ' + entry.distHtml + ' | complete |');
  }
  return lines.join('\n') + '\n';
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const checkDist = process.argv.includes('--dist');
  const errors = checkStageFourEntries({ checkDist });
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  if (process.argv.includes('--write')) {
    fs.writeFileSync('docs/learning/stage-four-entry-audit.md', renderEntryAudit(), 'utf8');
  }
  console.log('Stage Four entry audit passed (19 entries).');
}
~~~

- [ ] **Step 5: Add package commands**

Add to package.json scripts:

~~~json
"portfolio:stage-four:entries": "node scripts/check-stage-four-entries.mjs",
"portfolio:stage-four:report": "node scripts/check-stage-four-entries.mjs --write && node scripts/check-stage-four-visual-matrix.mjs --write",
"portfolio:stage-four:check": "node scripts/check-stage-four-entries.mjs && node scripts/check-stage-four-visual-matrix.mjs"
~~~

The visual script is added in Task 5; portfolio:stage-four:report and portfolio:stage-four:check are expected to fail until then.

- [ ] **Step 6: Run focused tests and confirm metadata failures**

~~~powershell
npx.cmd vitest run tests/unit/stage-four-entry-manifest.test.js
npm.cmd run portfolio:stage-four:entries
~~~

Expected: seven Unit tests pass. Entry audit fails only on source metadata and the known Canvas Back-to-Works requirement is not part of this static command.

- [ ] **Step 7: Review and commit**

~~~powershell
git diff --check
git diff --stat
git diff -- scripts/stage-four-entry-manifest.mjs scripts/check-stage-four-entries.mjs tests/unit/stage-four-entry-manifest.test.js package.json
git add scripts/stage-four-entry-manifest.mjs scripts/check-stage-four-entries.mjs tests/unit/stage-four-entry-manifest.test.js package.json
git commit -m "test: add stage four entry manifest"
~~~

Expected: the commit contains only finalization tooling and its Unit contract.

---

### Task 3: Complete SEO and OG metadata for all 19 entries

**Files:**

- Create: public/assets/learning-placeholders/stage-four-mark.svg
- Create: public/assets/learning-placeholders/stage-four-og.svg
- Modify: index.html
- Modify: works.html
- Modify: infinite-canvas.html
- Modify: tutorials/domain-basics/index.html
- Modify: tutorials/deployment-notes/index.html
- Modify: tutorials/live-sharing-notes/index.html
- Modify: tutorials/creator-workflow-notes/index.html
- Modify: tutorials/architecture-to-ai/index.html
- Modify: dashboards/learning-system/index.html
- Modify: tools/local-tool-builder/index.html
- Modify: dashboards/personal-learning/index.html
- Modify: knowledge-library-network.html
- Modify: design-system/index.html
- Modify: design-system/components-preview.html
- Modify: design-system/readme-cards.html
- Modify: design-system/design-skill-story.html
- Modify: interface-archive-v1.html
- Modify: interface-archive-v2.html
- Modify: hero-type-playground.html
- Generate: docs/learning/stage-four-entry-audit.md

**Interfaces:**

- Makes npm.cmd run portfolio:stage-four:entries pass.
- Standardizes only head metadata; page body and runtime behavior remain unchanged.

- [ ] **Step 1: Re-run the failing metadata audit**

~~~powershell
npm.cmd run portfolio:stage-four:entries
~~~

Expected: FAIL with literal entry ids and missing/mismatched title, description, favicon, og:title, og:description, or og:image fields.

- [ ] **Step 2: Create the shared favicon**

Create public/assets/learning-placeholders/stage-four-mark.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="title desc">
  <title id="title">Learning Portfolio mark</title><desc id="desc">A navy square with a yellow four-point learning spark.</desc>
  <rect width="64" height="64" rx="14" fill="#112a50"/>
  <path d="M32 9l5.5 17.5L55 32l-17.5 5.5L32 55l-5.5-17.5L9 32l17.5-5.5z" fill="#f1c84a"/>
  <circle cx="32" cy="32" r="5" fill="#fffdf8"/>
</svg>
~~~

- [ ] **Step 3: Create the shared OG image**

Create public/assets/learning-placeholders/stage-four-og.svg:

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc">
  <title id="title">Learning Portfolio</title><desc id="desc">A generic Learning Portfolio social preview with a nineteen-entry route grid.</desc>
  <rect width="1200" height="630" fill="#f6efdf"/>
  <rect x="54" y="54" width="1092" height="522" rx="34" fill="#fffdf8" stroke="#112a50" stroke-width="8"/>
  <path d="M86 165h1028" stroke="#112a50" stroke-width="5"/>
  <g fill="#f1c84a" stroke="#112a50" stroke-width="4">
    <rect x="86" y="210" width="210" height="130" rx="18"/><rect x="326" y="210" width="210" height="130" rx="18"/><rect x="566" y="210" width="210" height="130" rx="18"/><rect x="806" y="210" width="308" height="130" rx="18"/>
    <rect x="86" y="370" width="300" height="150" rx="18"/><rect x="416" y="370" width="300" height="150" rx="18"/><rect x="746" y="370" width="368" height="150" rx="18"/>
  </g>
  <g fill="#112a50" font-family="ui-monospace,monospace"><text x="92" y="126" font-size="30" font-weight="700">LEARNING PORTFOLIO / STAGE FOUR</text><text x="108" y="270" font-size="28">WORKS</text><text x="348" y="270" font-size="28">ARTICLES</text><text x="588" y="270" font-size="28">APPS</text><text x="828" y="270" font-size="28">SPECIAL PAGES</text><text x="108" y="440" font-size="26">OBSERVE</text><text x="438" y="440" font-size="26">BUILD</text><text x="768" y="440" font-size="26">REFLECT</text></g>
</svg>
~~~

- [ ] **Step 4: Apply the exact manifest metadata**

For every sourceHtml in STAGE_FOUR_ENTRIES, use its exact title and description from scripts/stage-four-entry-manifest.mjs and ensure the head contains:

~~~html
<title>ENTRY_TITLE</title>
<meta name="description" content="ENTRY_DESCRIPTION" />
<link rel="icon" href="/assets/learning-placeholders/stage-four-mark.svg" type="image/svg+xml" />
<meta property="og:type" content="website" />
<meta property="og:title" content="ENTRY_TITLE" />
<meta property="og:description" content="ENTRY_DESCRIPTION" />
<meta property="og:image" content="/assets/learning-placeholders/stage-four-og.svg" />
~~~

ENTRY_TITLE and ENTRY_DESCRIPTION are not placeholders to commit: replace them with the literal manifest values for each of the 19 entries. Remove duplicate older description, favicon, og:title, og:description, and og:image tags so each field occurs exactly once. Do not change body markup or scripts.

- [ ] **Step 5: Run the checker and generate the entry audit**

~~~powershell
npm.cmd run portfolio:stage-four:entries
node scripts/check-stage-four-entries.mjs --write
npm.cmd run portfolio:inventory:check
~~~

Expected: entry audit passes for 19 source files and docs/learning/stage-four-entry-audit.md contains 19 rows.

- [ ] **Step 6: Verify head-only scope and commit**

~~~powershell
git diff --check
git diff --stat
git diff -- '*.html' public/assets/learning-placeholders/stage-four-mark.svg public/assets/learning-placeholders/stage-four-og.svg docs/learning/stage-four-entry-audit.md
git add index.html works.html infinite-canvas.html tutorials dashboards tools knowledge-library-network.html design-system interface-archive-v1.html interface-archive-v2.html hero-type-playground.html public/assets/learning-placeholders/stage-four-mark.svg public/assets/learning-placeholders/stage-four-og.svg docs/learning/stage-four-entry-audit.md
git commit -m "feat: complete stage four entry metadata"
~~~

Expected: the commit changes only HTML head metadata, two shared assets, and the generated audit.

---

### Task 4: Wire Infinite Canvas back to Works

**Files:**

- Modify: tests/e2e/canvas-shell.spec.js
- Modify: src/canvas/render.js

**Interfaces:**

- Reuses the existing Canvas brand anchor as data-back-to-works.
- Does not add a new overlay or change Canvas state and interactions.

- [ ] **Step 1: Add failing return-link assertions to the existing shell test**

Append inside renders the seeded infinite canvas shell:

~~~js
const backToWorks = page.locator('[data-back-to-works]');
await expect(backToWorks).toHaveAttribute('href', '/#works');
await expect(backToWorks).toHaveAttribute('aria-label', '返回 Works');
~~~

- [ ] **Step 2: Run the focused E2E test and verify failure**

~~~powershell
npx.cmd playwright test tests/e2e/canvas-shell.spec.js --grep "seeded infinite canvas shell" --workers=1
~~~

Expected: FAIL because the Canvas brand still uses href=# and has no data-back-to-works.

- [ ] **Step 3: Update the existing brand anchor**

In src/canvas/render.js replace:

~~~html
<a class="brand" href="#" aria-label="E Canvas Lab 首页">
~~~

with:

~~~html
<a class="brand" href="/#works" data-back-to-works aria-label="返回 Works">
~~~

Do not change its children or CSS.

- [ ] **Step 4: Verify Canvas and commit**

~~~powershell
npx.cmd playwright test tests/e2e/canvas-shell.spec.js --workers=1
npx.cmd playwright test tests/e2e/viewport.spec.js tests/e2e/cards.spec.js tests/e2e/connections.spec.js --workers=1
git diff --check
git diff -- src/canvas/render.js tests/e2e/canvas-shell.spec.js
git add src/canvas/render.js tests/e2e/canvas-shell.spec.js
git commit -m "fix: connect Canvas back to Works"
~~~

Expected: focused Canvas E2E passes and the diff contains one anchor change plus assertions.

---

### Task 5: Add the core visual-matrix checker and Canvas mobile baseline

**Files:**

- Create: scripts/check-stage-four-visual-matrix.mjs
- Modify: tests/visual/canvas.visual.spec.js
- Create: tests/visual/canvas.visual.spec.js-snapshots/canvas-390x844-chromium-win32.png
- Generate: docs/learning/stage-four-visual-matrix.md

**Interfaces:**

- Produces checkStageFourVisualMatrix(rootDir) → string[] and renderVisualMatrix().
- Makes portfolio:stage-four:report and portfolio:stage-four:check operational.
- Adds exactly one new visual test and baseline.

- [ ] **Step 1: Create the visual checker**

Create scripts/check-stage-four-visual-matrix.mjs:

~~~js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STAGE_FOUR_ENTRIES } from './stage-four-entry-manifest.mjs';

function collectFiles(directory) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((item) => {
    const target = path.join(directory, item.name);
    return item.isDirectory() ? collectFiles(target) : [target];
  });
}

function approvedFilename(baseline) {
  return baseline.replace(/\.png$/, '-chromium-win32.png');
}

export function checkStageFourVisualMatrix(rootDir = process.cwd()) {
  const files = new Set(
    collectFiles(path.join(rootDir, 'tests', 'visual'))
      .map((file) => path.basename(file)),
  );
  const errors = [];
  for (const entry of STAGE_FOUR_ENTRIES) {
    for (const baseline of [entry.desktopBaseline, entry.mobileBaseline]) {
      if (!files.has(approvedFilename(baseline))) {
        errors.push(entry.id + ': missing ' + approvedFilename(baseline));
      }
    }
  }
  return errors;
}

export function renderVisualMatrix() {
  const lines = [
    '# Stage Four Core Visual Matrix',
    '',
    '> Generated from scripts/stage-four-entry-manifest.mjs. Do not edit manually.',
    '',
    '| Entry | Desktop 1440×900 | Mobile 390×844 |',
    '|---|---|---|',
  ];
  for (const entry of STAGE_FOUR_ENTRIES) {
    lines.push('| ' + entry.id + ' | ' + entry.desktopBaseline + ' | ' + entry.mobileBaseline + ' |');
  }
  return lines.join('\n') + '\n';
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const errors = checkStageFourVisualMatrix();
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  if (process.argv.includes('--write')) {
    fs.writeFileSync('docs/learning/stage-four-visual-matrix.md', renderVisualMatrix(), 'utf8');
  }
  console.log('Stage Four core visual matrix passed (38 baselines).');
}
~~~

- [ ] **Step 2: Run the checker and verify the single missing baseline**

~~~powershell
node scripts/check-stage-four-visual-matrix.mjs
~~~

Expected: FAIL only with infinite-canvas: missing canvas-390x844-chromium-win32.png. Any other missing baseline means an owning batch was not actually integrated and must be repaired there.

- [ ] **Step 3: Add the approved Canvas mobile viewport**

Add to viewports in tests/visual/canvas.visual.spec.js:

~~~js
{ name: '390x844', width: 390, height: 844 },
~~~

Keep the existing 1024×720, 1280×720, and 1440×900 cases.

- [ ] **Step 4: Capture and inspect Canvas mobile**

~~~powershell
npx.cmd playwright test tests/visual/canvas.visual.spec.js --grep "canvas at 390x844" --update-snapshots --workers=1
~~~

Inspect the PNG at native size. Confirm the toolbar, brand return target, viewport, layer panel, zoom controls, seeded cards, and absence of horizontal clipping. If the page needs more than a minimal responsive CSS correction, stop and refresh the Plan rather than redesigning Canvas.

- [ ] **Step 5: Generate and verify the 38-item matrix**

~~~powershell
node scripts/check-stage-four-visual-matrix.mjs --write
npm.cmd run portfolio:stage-four:report
npm.cmd run portfolio:stage-four:check
npx.cmd playwright test tests/visual/canvas.visual.spec.js --workers=1
~~~

Expected: the core checker reports 38 baselines, the entry audit reports 19 entries, and Canvas visual tests pass with one additional case.

- [ ] **Step 6: Review and commit**

~~~powershell
git diff --check
git diff --stat
git diff -- scripts/check-stage-four-visual-matrix.mjs tests/visual/canvas.visual.spec.js docs/learning/stage-four-visual-matrix.md
git add scripts/check-stage-four-visual-matrix.mjs tests/visual/canvas.visual.spec.js tests/visual/canvas.visual.spec.js-snapshots/canvas-390x844-chromium-win32.png docs/learning/stage-four-visual-matrix.md
git commit -m "test: complete stage four visual matrix"
~~~

Expected: exactly one new PNG is committed and no earlier baseline is replaced.

---

### Task 6: Add the final 19-entry E2E matrix

**Files:**

- Create: tests/e2e/stage-four-final.spec.js

**Interfaces:**

- Adds exactly 19 E2E tests.
- Verifies source metadata, readiness, desktop/mobile overflow, console errors, return links, Works navigation, and browser Back.

- [ ] **Step 1: Write the final E2E matrix**

Create tests/e2e/stage-four-final.spec.js:

~~~js
import { expect, test } from '@playwright/test';
import { STAGE_FOUR_ENTRIES } from '../../scripts/stage-four-entry-manifest.mjs';

async function expectMetadata(page, entry) {
  await expect(page).toHaveTitle(entry.title);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', entry.description);
  await expect(page.locator('link[rel~="icon"]')).toHaveAttribute('href', entry.favicon);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', entry.title);
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', entry.description);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', entry.ogImage);
}

async function expectNoOverflow(page) {
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    body: document.body.scrollWidth - document.body.clientWidth,
  }));
  expect(overflow.document).toBeLessThanOrEqual(0);
  expect(overflow.body).toBeLessThanOrEqual(0);
}

for (const entry of STAGE_FOUR_ENTRIES) {
  test('final entry contract: ' + entry.id, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      const response = await page.goto(entry.localRoute);
      expect(response?.ok()).toBe(true);
      await expect(page.locator(entry.readySelector)).toBeVisible();
      await expectMetadata(page, entry);
      await expectNoOverflow(page);
    }
    if (entry.requiresBackToWorks) {
      const back = page.locator('[data-back-to-works]').first();
      await expect(back).toBeVisible();
      await expect(back).toHaveAttribute('href', '/#works');
      expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
      await back.click();
      await expect(page).toHaveURL(/\/#works$/);
      await expect(page.getByTestId('works-page')).toBeVisible();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(entry.localRoute.replaceAll('/', '\\/') + '$'));
      await expect(page.locator(entry.readySelector)).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}
~~~

- [ ] **Step 2: Run the new tests and verify any real gaps**

~~~powershell
npx.cmd playwright test tests/e2e/stage-four-final.spec.js --workers=1
~~~

Expected: 19 tests pass. If a route lacks readySelector or Back to Works, verify the owning batch contract; make only a wiring/accessibility fix. If a renderer or core behavior is absent, stop and return to the owning batch.

- [ ] **Step 3: Run related route and build checks**

~~~powershell
npm.cmd run portfolio:stage-four:check
npx.cmd playwright test tests/e2e/entries.spec.js tests/e2e/works.spec.js tests/e2e/stage-four-final.spec.js --workers=1
npm.cmd run build
node scripts/check-stage-four-entries.mjs --dist
~~~

Expected: entry, Works, and final matrix E2E pass; build and 19 dist files pass.

- [ ] **Step 4: Review and commit**

~~~powershell
git diff --check
git diff -- tests/e2e/stage-four-final.spec.js
git add tests/e2e/stage-four-final.spec.js
git commit -m "test: add stage four final entry gate"
~~~

Expected: the commit adds exactly 19 E2E cases and no product code.

---

### Task 7: Run the final Stage 4 gate and write Verification

**Files:**

- Create: docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md
- Modify: CLAUDE.md
- Regenerate: AGENTS.md through scripts/sync-agent-rules.ps1
- Verify only: all Stage 4 product, test, snapshot, manifest, and generated audit files

**Interfaces:**

- Produces the final evidence commit consumed by the Monitor.
- Adds no new product behavior.

- [ ] **Step 1: Run inventory and finalization checkers**

~~~powershell
npm.cmd run portfolio:inventory:check
npm.cmd run portfolio:stage-four:report
npm.cmd run portfolio:stage-four:check
~~~

Expected: inventory passes, 19-entry audit passes, and 38-core visual matrix passes. Generated Markdown remains unchanged after the first successful write.

- [ ] **Step 2: Run the complete Unit gate**

~~~powershell
npm.cmd test
~~~

Expected: the literal S4-B5C Unit total plus seven new manifest tests passes. Record the literal file/test counts and duration.

- [ ] **Step 3: Run complete E2E and Canvas performance**

~~~powershell
npx.cmd playwright test tests/e2e --grep-invert @performance --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
~~~

Expected: the literal S4-B5C E2E total plus 19 final-entry tests passes, followed by one Canvas performance test. Record literal counts and durations.

- [ ] **Step 4: Run complete visual regression**

~~~powershell
npm.cmd run test:visual
~~~

Expected: the literal S4-B5C visual total plus one Canvas mobile test passes. The approved queue predicts 112 visual tests; use the literal refreshed value if different.

- [ ] **Step 5: Run production build and dist audit**

~~~powershell
npm.cmd run build
node scripts/check-stage-four-entries.mjs --dist
$htmlCount = (Get-ChildItem dist -Recurse -Filter *.html).Count
if ($htmlCount -ne 19) { throw "Expected 19 built HTML entries, found $htmlCount" }
~~~

Expected: build succeeds, the dist checker passes, and exactly 19 HTML files exist.

- [ ] **Step 6: Run the final scope and policy audit**

~~~powershell
$base = git merge-base HEAD feature/works-portfolio
git diff --name-only $base HEAD
git diff --check $base HEAD
rg -n "hiesther\.me|Esther|eval\(|new Function|localStorage|sessionStorage|indexedDB|fetch\(" scripts/stage-four-entry-manifest.mjs scripts/check-stage-four-entries.mjs scripts/check-stage-four-visual-matrix.mjs tests/e2e/stage-four-final.spec.js public/assets/learning-placeholders/stage-four-*.svg
~~~

Expected: changed paths match the approved finalization scope. Forbidden scan returns no matches.

- [ ] **Step 7: Update authoritative project scope**

Preserve prior completion statements and replace the current next-unimplemented Stage 4 line with:

~~~markdown
- Stage 4 batches one through six are complete: all 17 inventory routes and 19 static entries are implemented, matched, SEO-complete, covered by the final visual matrix, and verified through the complete regression gate.
- Do not begin Stage 5 integration or personalization without a separately approved Stage 5 specification and executable plan.
~~~

Do not edit unrelated rules. Regenerate and verify:

~~~powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
~~~

- [ ] **Step 8: Write the literal Verification**

Create docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md with these sections:

~~~markdown
# Stage Four Portfolio Finalization Verification

## Scope and dependency

## Final route and entry result

## SEO and OG result

## Core visual matrix result

## Unit result

## E2E and Canvas performance result

## Visual regression result

## Production build and dist result

## Content, asset, and scope policy

## Git evidence

## Remaining risks
~~~

Populate it only with literal evidence from Steps 1–7. It must explicitly record:

- S4-B5C dependency and S4-B6 base commit.
- 17 routes implemented + matched.
- 19 source/Vite/dist entries.
- 19 SEO-complete entries.
- 38 core visual baselines.
- one new Canvas 390×844 baseline.
- literal Unit, E2E, performance, visual, build counts and durations.
- Task 1–6 commit hashes and subjects.
- identical CLAUDE.md / AGENTS.md hashes.
- no Stage 5 work and no main merge.

- [ ] **Step 9: Final review and Verification commit**

~~~powershell
rg -n 'record literal|TBD|TODO|not-recorded|not-created|unknown later|fill in' docs/learning/stage-four-finalization-audit.md docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md
git diff --check
git diff --stat
git diff -- CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md
git status --short
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md
git commit -m "docs: verify stage four completion"
git status --short --branch
~~~

Expected: placeholder scan has no matches, the worktree is clean, and final child HEAD contains complete literal evidence. Report the final commit and gate outputs to the Monitor; do not merge.

---

## Completion Checklist

- [ ] S4-B5C was integrated and the S4-B6 freshness gate passed.
- [ ] Exactly 17 registry routes are implemented + matched.
- [ ] Exactly 19 source, Vite, and dist entries agree.
- [ ] All 19 entries contain complete approved SEO/OG metadata.
- [ ] All 17 internal routes expose Back to Works and preserve browser Back.
- [ ] The core visual matrix contains 38 committed desktop/mobile baselines.
- [ ] Canvas 390×844 was added and visually approved.
- [ ] Entry and visual audit scripts pass.
- [ ] Full inventory, Unit, E2E, Canvas performance, visual, and build gates pass.
- [ ] Verification and synchronized rule files were committed.
- [ ] No Stage 5 document, feature, implementation worktree, or main merge was created.
