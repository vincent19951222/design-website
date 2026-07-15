# Portfolio Content Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task with Inline Execution. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Stage 4 second-batch static article foundation and ship `/tutorials/domain-basics/` as the first `implemented + matched` portfolio detail page.

**Architecture:** Keep the existing route registry as the source of navigation truth. A thin nested HTML entry supplies a `data-route-id` to a shared article module; structured page data is validated, optionally overridden by a development-only local reference file, and rendered with safe DOM APIs. Article-only navigation and interactions stay isolated from Works, OS Home, Dashboard, graph, design-showcase, history, and Canvas code.

**Tech Stack:** Vanilla JavaScript ES modules, Vite multi-page build, DOM APIs, CSS, Vitest, Playwright, Playwright screenshot assertions.

## Global Constraints

- Implementation base is the latest approved Stage 4 integration commit containing first-batch completion `284d77a` and planning commits `519937a` plus this plan commit.
- Use branch `feature/portfolio-content-foundation` and worktree `E:\Projects\design-website\.worktrees\portfolio-content-foundation`.
- Use Inline Execution and complete tasks in order; do not run Task 7 visual approval before Tasks 1–6 pass.
- Every product change starts with a failing test, then the minimum implementation, related verification, diff review, and a task-level commit.
- Use only Vanilla JavaScript, Vite, DOM rendering, CSS, Vitest, and Playwright; add no framework, animation library, Markdown engine, syntax highlighter, state library, CMS, backend, or persistence system.
- Commit only original generic Mock content and project-owned assets. Do not copy Esther's personal text, images, experiences, Logo, or brand assets.
- `CLAUDE.md` is authoritative. Never edit `AGENTS.md` directly; regenerate it with `scripts/sync-agent-rules.ps1` after the final rule update.
- Do not modify `src/home/**`, `src/canvas/**`, `src/styles/canvas.css`, existing Stage 3 behavior, or Infinite Canvas behavior.
- Do not implement the remaining four article routes, Dashboard pages, knowledge network, design showcase, history pages, Hero playground, Stage 5 router, or final Stage 4 SEO matrix.
- Preserve the untracked root master plan and every unrelated worktree. Do not merge, reset, clean, or overwrite existing work without explicit approval.
- Primary visual viewports are `1440×900`, `1280×720`, and `390×844`; interactive targets are at least about `44×44px`; document horizontal overflow must remain zero.
- Local reference content is optional, development-only, activated only by `?reference=1`, loaded from `/reference-local/portfolio.json`, and silently falls back to committed Mock content.

## Execution preflight

- [ ] **Step 1: Verify the integration branch and rules**

Run from `E:\Projects\design-website\.worktrees\works-portfolio`:

```powershell
git status --short --branch
git log -5 --oneline --decorate
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Expected: `feature/works-portfolio` is clean, first-batch completion and both second-batch planning commits are ancestors, and the hashes match.

- [ ] **Step 2: Create the implementation worktree**

Run from the project root only after confirming the target path does not already exist:

```powershell
git worktree add "E:\Projects\design-website\.worktrees\portfolio-content-foundation" -b feature/portfolio-content-foundation feature/works-portfolio
```

Expected: the new branch starts at the approved Stage 4 planning head. If either the branch or worktree already exists, inspect it and continue only when it points to the intended commit and is clean; do not delete or recreate it automatically.

- [ ] **Step 3: Install without rewriting the unrelated lockfile**

Run from the new worktree:

```powershell
npm.cmd install --package-lock=false
npm.cmd test
```

Expected baseline: all first-batch Unit tests pass. Do not rewrite `package-lock.json` merely to address the recorded unrelated transitive lock mismatch.

---

### Task 1: Define article route and page-data contracts

**Files:**

- Create: `src/content/content-page.js`
- Create: `tests/unit/content-pages.test.js`
- Modify: `src/portfolio/route-registry.js`
- Modify: `src/portfolio/registry-validation.js`
- Modify: `scripts/write-route-inventory.mjs`
- Modify: `tests/unit/portfolio-registry.test.js`
- Regenerate: `docs/learning/internal-route-inventory.md`

**Interfaces:**

- Produces `validateContentPage(page, routes): string[]`.
- Adds nullable `route.dataModule` to every frozen registry item.
- Sets only `domain-basics` to `dataModule: 'domain-basics'`, `implementationStatus: 'in-progress'`, `visualStatus: 'no-baseline'`.
- Leaves all other unfinished routes unchanged.

- [ ] **Step 1: Write failing registry and page-contract tests**

Append to `tests/unit/portfolio-registry.test.js`:

```js
it('requires a data module for started article routes', () => {
  const domain = getPortfolioRoute('domain-basics');
  expect(domain).toMatchObject({
    pageType: 'article',
    dataModule: 'domain-basics',
    implementationStatus: 'in-progress',
    visualStatus: 'no-baseline',
  });
  const invalid = PORTFOLIO_ROUTES.map((route) => (
    route.id === 'domain-basics' ? { ...route, dataModule: null } : route
  ));
  expect(validatePortfolioRoutes(invalid)).toContain(
    'route[0].started article must define dataModule',
  );
});

it('includes data modules in the generated inventory', () => {
  const markdown = renderRouteInventory(PORTFOLIO_INVENTORY_META, PORTFOLIO_ROUTES);
  expect(markdown).toContain('| id | sourceRoute | sourceEntry | pageType | localRoute | dataModule |');
});
```

Create `tests/unit/content-pages.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { validateContentPage } from '../../src/content/content-page.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';

const validPage = {
  routeId: 'domain-basics',
  eyebrow: 'NOTES / 01',
  title: 'Domain Basics',
  summary: 'A practical map for connecting a domain.',
  cover: { src: '/assets/learning-placeholders/domain-map.svg', alt: 'Domain map', caption: 'A generic learning diagram.' },
  sections: [
    { id: 'map-the-parts', title: 'Map the moving parts', blocks: [{ type: 'paragraph', text: 'Start with the pieces.' }] },
  ],
  previousRoute: null,
  nextRoute: 'deployment-notes',
};

describe('content page contract', () => {
  it('accepts a registered article with unique section ids', () => {
    expect(validateContentPage(validPage, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('rejects unknown routes, duplicate sections, and non-article neighbors', () => {
    expect(validateContentPage({ ...validPage, routeId: 'missing' }, PORTFOLIO_ROUTES))
      .toContain('routeId must reference a registered article route');
    expect(validateContentPage({
      ...validPage,
      sections: [validPage.sections[0], validPage.sections[0]],
    }, PORTFOLIO_ROUTES)).toContain('duplicate section id: map-the-parts');
    expect(validateContentPage({ ...validPage, nextRoute: 'infinite-canvas' }, PORTFOLIO_ROUTES))
      .toContain('nextRoute must reference an article route or be null');
  });
});
```

- [ ] **Step 2: Run the tests and verify failure**

```powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/content-pages.test.js
```

Expected: FAIL because `content-page.js` and the `dataModule` contract do not exist.

- [ ] **Step 3: Implement the minimum page validator**

Create `src/content/content-page.js`:

```js
const SECTION_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function articleRouteExists(routes, routeId) {
  return routes.some((route) => route.id === routeId && route.pageType === 'article');
}

export function validateContentPage(page, routes) {
  const errors = [];
  if (!page || !articleRouteExists(routes, page.routeId)) {
    errors.push('routeId must reference a registered article route');
  }
  for (const field of ['eyebrow', 'title', 'summary']) {
    if (typeof page?.[field] !== 'string' || page[field].trim() === '') {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  if (!page?.cover || typeof page.cover.src !== 'string' || typeof page.cover.alt !== 'string') {
    errors.push('cover must define src and alt strings');
  }
  if (!Array.isArray(page?.sections) || page.sections.length === 0) {
    errors.push('sections must be a non-empty array');
  } else {
    const ids = new Set();
    page.sections.forEach((section, index) => {
      if (!SECTION_ID.test(section.id ?? '')) errors.push(`section[${index}].id must use kebab-case`);
      if (ids.has(section.id)) errors.push(`duplicate section id: ${section.id}`);
      ids.add(section.id);
      if (typeof section.title !== 'string' || section.title.trim() === '') {
        errors.push(`section[${index}].title must be a non-empty string`);
      }
      if (!Array.isArray(section.blocks)) errors.push(`section[${index}].blocks must be an array`);
    });
  }
  for (const field of ['previousRoute', 'nextRoute']) {
    if (page?.[field] !== null && !articleRouteExists(routes, page?.[field])) {
      errors.push(`${field} must reference an article route or be null`);
    }
  }
  return errors;
}
```

- [ ] **Step 4: Extend the registry contract**

In `src/portfolio/route-registry.js`, add this field inside `freezeRoute`:

```js
dataModule: route.dataModule ?? null,
```

Replace only the `domain-basics` definition with the same existing values plus:

```js
dataModule: 'domain-basics',
implementationStatus: 'in-progress',
visualStatus: 'no-baseline',
```

In `src/portfolio/registry-validation.js`, add inside the route loop:

```js
if (route.dataModule !== null && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route.dataModule)) {
  errors.push(`${prefix}.dataModule must use lowercase kebab-case or be null`);
}
if (
  route.pageType === 'article'
  && route.implementationStatus !== 'not-started'
  && !route.dataModule
) {
  errors.push(`${prefix}.started article must define dataModule`);
}
```

In `scripts/write-route-inventory.mjs`, add `dataModule` immediately after `localRoute` in both the Markdown header and each route row:

```js
'| id | sourceRoute | sourceEntry | pageType | localRoute | dataModule | viewportBehavior | primaryInteractions | requiredAssets | referenceScreenshots | implementationStatus | visualStatus |',
```

```js
route.localRoute,
route.dataModule,
route.viewportBehavior,
```

- [ ] **Step 5: Regenerate inventory and run related tests**

```powershell
npm.cmd run portfolio:inventory
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/content-pages.test.js tests/unit/works-data.test.js
npm.cmd run portfolio:inventory:check
```

Expected: PASS. Inventory shows `domain-basics` as `in-progress / no-baseline`; Works still treats it as a placeholder because it is not yet `implemented`.

- [ ] **Step 6: Review and commit**

```powershell
git diff --check
git diff -- src/content/content-page.js src/portfolio/route-registry.js src/portfolio/registry-validation.js scripts/write-route-inventory.mjs tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js docs/learning/internal-route-inventory.md
git add src/content/content-page.js src/portfolio/route-registry.js src/portfolio/registry-validation.js scripts/write-route-inventory.mjs tests/unit/content-pages.test.js tests/unit/portfolio-registry.test.js docs/learning/internal-route-inventory.md
git commit -m "feat: define article content contracts"
```

---

### Task 2: Add safe structured content blocks

**Files:**

- Create: `src/content/content-blocks.js`
- Create: `tests/unit/content-blocks.test.js`

**Interfaces:**

- Produces `normalizeContentBlock(block): object | null`.
- Produces `renderContentBlock(documentRef, block): HTMLElement`.
- Produces `renderContentBlocks(documentRef, blocks): DocumentFragment`.
- Accepts only the ten approved block types and safe URL forms.

- [ ] **Step 1: Write the failing normalization tests**

Create `tests/unit/content-blocks.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { normalizeContentBlock } from '../../src/content/content-blocks.js';

describe('content blocks', () => {
  it('normalizes all approved block types', () => {
    const blocks = [
      { type: 'paragraph', text: 'Read the map.' },
      { type: 'heading', text: 'A small heading', level: 3 },
      { type: 'image', src: '/assets/learning-placeholders/domain-map.svg', alt: 'Map', caption: 'Caption' },
      { type: 'code', language: 'txt', code: 'A 192.0.2.1', label: 'DNS' },
      { type: 'quote', text: 'Verify the connection.', cite: 'Learning note' },
      { type: 'callout', tone: 'tip', title: 'Tip', text: 'Lower the TTL first.' },
      { type: 'steps', items: [{ title: 'Inspect', text: 'Read the current records.' }] },
      { type: 'gallery', items: [{ src: '/assets/learning-placeholders/domain-map.svg', alt: 'Map', caption: 'Map' }] },
      { type: 'link-list', items: [{ title: 'MDN', description: 'Reference', href: 'https://developer.mozilla.org/', kind: 'external' }] },
      { type: 'demo', title: 'Canvas map', description: 'Map the relationship.', href: '/infinite-canvas.html' },
    ];
    expect(blocks.map(normalizeContentBlock).map((block) => block.type)).toEqual([
      'paragraph', 'heading', 'image', 'code', 'quote',
      'callout', 'steps', 'gallery', 'link-list', 'demo',
    ]);
  });

  it('drops executable fields, unsafe URLs, and unknown block types', () => {
    expect(normalizeContentBlock({
      type: 'paragraph', text: 'Safe', html: '<img onerror=alert(1)>', onclick: 'alert(1)',
    })).toEqual({ type: 'paragraph', text: 'Safe' });
    expect(normalizeContentBlock({ type: 'image', src: 'javascript:alert(1)', alt: 'Unsafe' }))
      .toBeNull();
    expect(normalizeContentBlock({ type: 'demo', title: 'Unsafe', description: 'No', href: '//example.com' }))
      .toBeNull();
    expect(normalizeContentBlock({ type: 'script', code: 'alert(1)' })).toBeNull();
  });

  it('enforces safe internal and external link semantics', () => {
    expect(normalizeContentBlock({
      type: 'link-list',
      items: [
        { title: 'Works', description: 'Back', href: '/#works', kind: 'internal' },
        { title: 'MDN', description: 'Reference', href: 'https://developer.mozilla.org/', kind: 'external' },
        { title: 'Bad', description: 'Blocked', href: 'javascript:alert(1)', kind: 'external' },
      ],
    }).items).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run the test and verify failure**

```powershell
npx.cmd vitest run tests/unit/content-blocks.test.js
```

Expected: FAIL because `content-blocks.js` does not exist.

- [ ] **Step 3: Implement normalization helpers**

Create `src/content/content-blocks.js` beginning with:

```js
const APPROVED_TYPES = new Set([
  'paragraph', 'heading', 'image', 'code', 'quote',
  'callout', 'steps', 'gallery', 'link-list', 'demo',
]);
const string = (value) => (typeof value === 'string' ? value : '');
const internalHref = (value) => typeof value === 'string' && (
  (value.startsWith('/') && !value.startsWith('//')) || value.startsWith('#')
);
const externalHref = (value) => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};
const imageSrc = (value) => typeof value === 'string' && (
  value.startsWith('/assets/') || value.startsWith('/reference-local/assets/')
);

function normalizeImage(item) {
  if (!item || !imageSrc(item.src) || typeof item.alt !== 'string') return null;
  return { type: 'image', src: item.src, alt: item.alt, caption: string(item.caption) };
}

function normalizeLink(item) {
  if (!item || typeof item.title !== 'string') return null;
  if (item.kind === 'internal' && internalHref(item.href)) {
    return { title: item.title, description: string(item.description), href: item.href, kind: 'internal' };
  }
  if (item.kind === 'external' && externalHref(item.href)) {
    return { title: item.title, description: string(item.description), href: item.href, kind: 'external' };
  }
  return null;
}
```

Then add the complete normalizer:

```js
export function normalizeContentBlock(block) {
  if (!block || !APPROVED_TYPES.has(block.type)) return null;
  switch (block.type) {
    case 'paragraph':
      return typeof block.text === 'string' ? { type: 'paragraph', text: block.text } : null;
    case 'heading':
      return typeof block.text === 'string'
        ? { type: 'heading', text: block.text, level: block.level === 4 ? 4 : 3 }
        : null;
    case 'image':
      return normalizeImage(block);
    case 'code':
      return typeof block.code === 'string'
        ? { type: 'code', language: string(block.language), code: block.code, label: string(block.label) }
        : null;
    case 'quote':
      return typeof block.text === 'string'
        ? { type: 'quote', text: block.text, cite: string(block.cite) }
        : null;
    case 'callout':
      return typeof block.text === 'string'
        ? { type: 'callout', tone: ['tip', 'note', 'warning'].includes(block.tone) ? block.tone : 'note', title: string(block.title), text: block.text }
        : null;
    case 'steps': {
      const items = Array.isArray(block.items)
        ? block.items.filter((item) => typeof item?.title === 'string' && typeof item?.text === 'string')
          .map((item) => ({ title: item.title, text: item.text }))
        : [];
      return items.length ? { type: 'steps', items } : null;
    }
    case 'gallery': {
      const items = Array.isArray(block.items) ? block.items.map(normalizeImage).filter(Boolean) : [];
      return items.length ? { type: 'gallery', items } : null;
    }
    case 'link-list': {
      const items = Array.isArray(block.items) ? block.items.map(normalizeLink).filter(Boolean) : [];
      return items.length ? { type: 'link-list', items } : null;
    }
    case 'demo':
      return typeof block.title === 'string' && typeof block.description === 'string' && internalHref(block.href)
        ? { type: 'demo', title: block.title, description: block.description, href: block.href }
        : null;
    default:
      return null;
  }
}
```

- [ ] **Step 4: Implement safe DOM rendering**

Append to `src/content/content-blocks.js`:

```js
function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function imageButton(documentRef, image) {
  const button = node(documentRef, 'button', 'content-image-button');
  button.type = 'button';
  button.dataset.contentImage = image.src;
  button.dataset.contentImageAlt = image.alt;
  button.dataset.contentImageCaption = image.caption;
  const img = node(documentRef, 'img', 'content-image');
  img.src = image.src;
  img.alt = image.alt;
  img.loading = 'lazy';
  img.addEventListener('error', () => {
    button.disabled = true;
    button.dataset.imageMissing = '';
    button.replaceChildren(node(documentRef, 'span', 'content-image-fallback', 'Image unavailable'));
  }, { once: true });
  button.append(img);
  return button;
}

export function renderContentBlock(documentRef, source) {
  const block = normalizeContentBlock(source);
  if (!block) {
    const fallback = node(documentRef, 'p', 'content-block content-block--unavailable', 'Content block unavailable.');
    fallback.dataset.contentBlock = 'unavailable';
    return fallback;
  }
  const wrapper = node(documentRef, 'div', `content-block content-block--${block.type}`);
  wrapper.dataset.contentBlock = block.type;
  if (block.type === 'paragraph') wrapper.append(node(documentRef, 'p', '', block.text));
  if (block.type === 'heading') wrapper.append(node(documentRef, `h${block.level}`, '', block.text));
  if (block.type === 'image') {
    const figure = node(documentRef, 'figure');
    figure.append(imageButton(documentRef, block));
    if (block.caption) figure.append(node(documentRef, 'figcaption', '', block.caption));
    wrapper.append(figure);
  }
  if (block.type === 'code') {
    const header = node(documentRef, 'div', 'content-code__header');
    header.append(node(documentRef, 'span', '', block.label || block.language || 'Code'));
    const copy = node(documentRef, 'button', 'content-code__copy', 'Copy');
    copy.type = 'button';
    copy.dataset.copyCode = '';
    header.append(copy);
    const pre = node(documentRef, 'pre');
    const code = node(documentRef, 'code', '', block.code);
    code.dataset.codeValue = '';
    if (block.language) code.dataset.language = block.language;
    pre.append(code);
    wrapper.append(header, pre);
  }
  if (block.type === 'quote') {
    const quote = node(documentRef, 'blockquote');
    quote.append(node(documentRef, 'p', '', block.text));
    if (block.cite) quote.append(node(documentRef, 'cite', '', block.cite));
    wrapper.append(quote);
  }
  if (block.type === 'callout') {
    wrapper.dataset.tone = block.tone;
    if (block.title) wrapper.append(node(documentRef, 'strong', '', block.title));
    wrapper.append(node(documentRef, 'p', '', block.text));
  }
  if (block.type === 'steps') {
    const list = node(documentRef, 'ol', 'content-steps');
    block.items.forEach((item) => {
      const entry = node(documentRef, 'li');
      entry.append(node(documentRef, 'strong', '', item.title), node(documentRef, 'p', '', item.text));
      list.append(entry);
    });
    wrapper.append(list);
  }
  if (block.type === 'gallery') {
    const gallery = node(documentRef, 'div', 'content-gallery');
    block.items.forEach((item) => {
      const figure = node(documentRef, 'figure');
      figure.append(imageButton(documentRef, item));
      if (item.caption) figure.append(node(documentRef, 'figcaption', '', item.caption));
      gallery.append(figure);
    });
    wrapper.append(gallery);
  }
  if (block.type === 'link-list') {
    const list = node(documentRef, 'ul', 'content-link-list');
    block.items.forEach((item) => {
      const entry = node(documentRef, 'li');
      const link = node(documentRef, 'a', '', item.title);
      link.href = item.href;
      if (item.kind === 'external') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.append(documentRef.createTextNode(' ↗'));
      }
      entry.append(link);
      if (item.description) entry.append(node(documentRef, 'p', '', item.description));
      list.append(entry);
    });
    wrapper.append(list);
  }
  if (block.type === 'demo') {
    wrapper.append(node(documentRef, 'h3', '', block.title), node(documentRef, 'p', '', block.description));
    const link = node(documentRef, 'a', 'content-demo__link', 'Open local demo →');
    link.href = block.href;
    wrapper.append(link);
  }
  return wrapper;
}

export function renderContentBlocks(documentRef, blocks) {
  const fragment = documentRef.createDocumentFragment();
  blocks.forEach((block) => fragment.append(renderContentBlock(documentRef, block)));
  return fragment;
}
```

- [ ] **Step 5: Run tests and review the security boundary**

```powershell
npx.cmd vitest run tests/unit/content-blocks.test.js
rg -n "innerHTML|insertAdjacentHTML|eval\(|new Function|javascript:" src/content/content-blocks.js
```

Expected: tests pass; the search finds no unsafe rendering operation or accepted `javascript:` URL.

- [ ] **Step 6: Review and commit**

```powershell
git diff --check
git diff -- src/content/content-blocks.js tests/unit/content-blocks.test.js
git add src/content/content-blocks.js tests/unit/content-blocks.test.js
git commit -m "feat: add safe article content blocks"
```

---

### Task 3: Add article sequencing, TOC, and section tracking

**Files:**

- Create: `src/content/content-navigation.js`
- Create: `tests/unit/content-navigation.test.js`

**Interfaces:**

- Produces `getArticleNavigation(page, routes): { previous, next }` from the page's explicit neighbors.
- Produces `selectCurrentSection(entries, fallbackId): string`.
- Produces `createSectionTracker({ sectionIds, links, observerFactory }): { start(), destroy() }`.
- The tracker updates only `aria-current="location"`; it does not own scrolling or global route state.

- [ ] **Step 1: Write failing navigation tests**

Create `tests/unit/content-navigation.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import {
  createSectionTracker,
  getArticleNavigation,
  selectCurrentSection,
} from '../../src/content/content-navigation.js';

const routes = [
  { id: 'domain-basics', pageType: 'article', localRoute: '/tutorials/domain-basics/', implementationStatus: 'implemented', title: 'Domain Basics' },
  { id: 'deployment-notes', pageType: 'article', localRoute: '/tutorials/deployment-notes/', implementationStatus: 'not-started', title: 'Deployment Notes' },
  { id: 'infinite-canvas', pageType: 'canvas', localRoute: '/infinite-canvas.html', implementationStatus: 'implemented', title: 'Canvas' },
];

describe('article navigation', () => {
  it('keeps a series boundary disabled and previews an unfinished next article', () => {
    expect(getArticleNavigation({
      routeId: 'domain-basics', previousRoute: null, nextRoute: 'deployment-notes',
    }, routes)).toEqual({
      previous: null,
      next: {
        id: 'deployment-notes',
        title: 'Deployment Notes',
        href: null,
        disabled: true,
      },
    });
  });

  it('selects the nearest intersecting section above the reading line', () => {
    expect(selectCurrentSection([
      { target: { id: 'second' }, isIntersecting: true, boundingClientRect: { top: 140 } },
      { target: { id: 'first' }, isIntersecting: true, boundingClientRect: { top: -24 } },
    ], 'fallback')).toBe('first');
    expect(selectCurrentSection([], 'fallback')).toBe('fallback');
  });

  it('tracks sections and clears aria-current on destroy', () => {
    const links = new Map([
      ['first', { setAttribute: vi.fn(), removeAttribute: vi.fn() }],
      ['second', { setAttribute: vi.fn(), removeAttribute: vi.fn() }],
    ]);
    let callback;
    const observer = { observe: vi.fn(), disconnect: vi.fn() };
    const tracker = createSectionTracker({
      sectionIds: ['first', 'second'],
      links,
      sectionElements: new Map([
        ['first', { id: 'first' }],
        ['second', { id: 'second' }],
      ]),
      observerFactory: (handler) => { callback = handler; return observer; },
    });
    tracker.start();
    callback([{ target: { id: 'second' }, isIntersecting: true, boundingClientRect: { top: 80 } }]);
    expect(links.get('second').setAttribute).toHaveBeenCalledWith('aria-current', 'location');
    tracker.destroy();
    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });
});
```

- [ ] **Step 2: Run the test and verify failure**

```powershell
npx.cmd vitest run tests/unit/content-navigation.test.js
```

Expected: FAIL because `content-navigation.js` does not exist.

- [ ] **Step 3: Implement article sequencing**

Create `src/content/content-navigation.js`:

```js
function descriptor(route) {
  if (!route) return null;
  const implemented = route.implementationStatus === 'implemented';
  return {
    id: route.id,
    title: route.title,
    href: implemented ? route.localRoute : null,
    disabled: !implemented,
  };
}

export function getArticleNavigation(page, routes) {
  const findArticle = (routeId) => routes.find((route) => (
    route.id === routeId && route.pageType === 'article'
  ));
  return {
    previous: descriptor(findArticle(page.previousRoute)),
    next: descriptor(findArticle(page.nextRoute)),
  };
}

export function selectCurrentSection(entries, fallbackId) {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
  return visible[0]?.target?.id ?? fallbackId;
}
```

- [ ] **Step 4: Implement the observer lifecycle**

Append to `src/content/content-navigation.js`:

```js
export function createSectionTracker({
  sectionIds,
  links,
  sectionElements,
  observerFactory,
}) {
  let observer = null;
  let currentId = sectionIds[0] ?? null;

  function mark(id) {
    currentId = id ?? currentId;
    links.forEach((link, linkId) => {
      if (linkId === currentId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  return {
    start() {
      mark(currentId);
      if (!observerFactory) return;
      observer = observerFactory((entries) => mark(selectCurrentSection(entries, currentId)), {
        rootMargin: '-18% 0px -62% 0px',
        threshold: [0, 0.2, 0.6],
      });
      sectionIds.forEach((id) => {
        const section = sectionElements.get(id);
        if (section) observer.observe(section);
      });
    },
    destroy() {
      observer?.disconnect();
      observer = null;
      links.forEach((link) => link.removeAttribute('aria-current'));
    },
  };
}
```

- [ ] **Step 5: Run related tests and commit**

```powershell
npx.cmd vitest run tests/unit/content-navigation.test.js tests/unit/content-pages.test.js
git diff --check
git diff -- src/content/content-navigation.js tests/unit/content-navigation.test.js
git add src/content/content-navigation.js tests/unit/content-navigation.test.js
git commit -m "feat: add article navigation contracts"
```

Expected: all related tests pass.

---

### Task 4: Add development-only local reference overrides

**Files:**

- Create: `src/portfolio/reference-loader.js`
- Create: `tests/unit/reference-loader.test.js`
- Create: `docs/learning/reference-content-example.json`
- Modify: `.gitignore`

**Interfaces:**

- Consumes `normalizeContentBlock` and the committed Mock page.
- Produces `shouldLoadReference({ isDevelopment, search }): boolean`.
- Produces `sanitizeReferenceOverride(routeId, value): object | null`.
- Produces `loadReferencePage({ routeId, basePage, isDevelopment, search, fetchImpl }): Promise<object>`.
- Never mutates route identity, neighbors, page type, or registry data.

- [ ] **Step 1: Write failing loader tests**

Create `tests/unit/reference-loader.test.js`:

```js
import { describe, expect, it, vi } from 'vitest';
import {
  loadReferencePage,
  sanitizeReferenceOverride,
  shouldLoadReference,
} from '../../src/portfolio/reference-loader.js';

const basePage = {
  routeId: 'domain-basics',
  eyebrow: 'NOTES / 01',
  title: 'Domain Basics',
  summary: 'Mock summary',
  cover: { src: '/assets/learning-placeholders/domain-map.svg', alt: 'Map', caption: 'Mock' },
  sections: [{ id: 'map', title: 'Map', blocks: [{ type: 'paragraph', text: 'Mock text' }] }],
  previousRoute: null,
  nextRoute: 'deployment-notes',
};

describe('reference loader', () => {
  it('loads only in development with an explicit flag', () => {
    expect(shouldLoadReference({ isDevelopment: true, search: '?reference=1' })).toBe(true);
    expect(shouldLoadReference({ isDevelopment: false, search: '?reference=1' })).toBe(false);
    expect(shouldLoadReference({ isDevelopment: true, search: '' })).toBe(false);
  });

  it('keeps only approved page and block fields', () => {
    const override = sanitizeReferenceOverride('domain-basics', {
      title: 'Local title',
      routeId: 'attacker-route',
      previousRoute: 'attacker-route',
      html: '<script>alert(1)</script>',
      sections: [{ id: 'local', title: 'Local', blocks: [{ type: 'paragraph', text: 'Local text', onclick: 'alert(1)' }] }],
    });
    expect(override).toEqual({
      title: 'Local title',
      sections: [{ id: 'local', title: 'Local', blocks: [{ type: 'paragraph', text: 'Local text' }] }],
    });
  });

  it('merges valid overrides and silently falls back on missing or invalid files', async () => {
    const successFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ pages: { 'domain-basics': { title: 'Local title' } } }),
    }));
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: successFetch,
    })).resolves.toMatchObject({ routeId: 'domain-basics', title: 'Local title', previousRoute: null });

    const missingFetch = vi.fn(async () => ({ ok: false }));
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: missingFetch,
    })).resolves.toBe(basePage);

    const invalidFetch = vi.fn(async () => { throw new Error('invalid json'); });
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: invalidFetch,
    })).resolves.toBe(basePage);

    const invalidContentFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ pages: { 'domain-basics': { title: '', sections: [] } } }),
    }));
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: invalidContentFetch,
    })).resolves.toBe(basePage);
  });
});
```

- [ ] **Step 2: Run the test and verify failure**

```powershell
npx.cmd vitest run tests/unit/reference-loader.test.js
```

Expected: FAIL because `reference-loader.js` does not exist.

- [ ] **Step 3: Implement the allowlist and fallback**

Create `src/portfolio/reference-loader.js`:

```js
import { normalizeContentBlock } from '../content/content-blocks.js';

const text = (value) => (
  typeof value === 'string' && value.trim() !== '' ? value : null
);
const imageSrc = (value) => typeof value === 'string' && (
  value.startsWith('/assets/') || value.startsWith('/reference-local/assets/')
);

export function shouldLoadReference({ isDevelopment, search }) {
  return Boolean(isDevelopment) && new URLSearchParams(search).get('reference') === '1';
}

function sanitizeCover(value) {
  if (!value || !imageSrc(value.src) || typeof value.alt !== 'string') return null;
  return { src: value.src, alt: value.alt, caption: text(value.caption) ?? '' };
}

function sanitizeSections(value) {
  if (!Array.isArray(value)) return null;
  const sections = [];
  const ids = new Set();
  for (const section of value) {
    if (
      !section
      || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.id ?? '')
      || ids.has(section.id)
      || text(section.title) === null
    ) return null;
    const blocks = Array.isArray(section.blocks)
      ? section.blocks.map(normalizeContentBlock).filter(Boolean)
      : [];
    ids.add(section.id);
    sections.push({ id: section.id, title: section.title, blocks });
  }
  return sections.length ? sections : null;
}

export function sanitizeReferenceOverride(routeId, value) {
  if (!routeId || !value || typeof value !== 'object' || Array.isArray(value)) return null;
  const result = {};
  for (const field of ['eyebrow', 'title', 'summary']) {
    if (!(field in value)) continue;
    const safe = text(value[field]);
    if (safe === null) return null;
    result[field] = safe;
  }
  if ('cover' in value) {
    const cover = sanitizeCover(value.cover);
    if (!cover) return null;
    result.cover = cover;
  }
  if ('sections' in value) {
    const sections = sanitizeSections(value.sections);
    if (!sections) return null;
    result.sections = sections;
  }
  return Object.keys(result).length ? result : null;
}

export async function loadReferencePage({
  routeId,
  basePage,
  isDevelopment,
  search,
  fetchImpl = fetch,
}) {
  if (!shouldLoadReference({ isDevelopment, search })) return basePage;
  try {
    const response = await fetchImpl('/reference-local/portfolio.json');
    if (!response.ok) return basePage;
    const payload = await response.json();
    const override = sanitizeReferenceOverride(routeId, payload?.pages?.[routeId]);
    return override ? { ...basePage, ...override } : basePage;
  } catch {
    return basePage;
  }
}
```

- [ ] **Step 4: Ignore local content and add a committed schema example**

Append to `.gitignore`:

```gitignore
public/reference-local/
```

Create `docs/learning/reference-content-example.json`:

```json
{
  "pages": {
    "domain-basics": {
      "eyebrow": "LOCAL REFERENCE / ARTICLE",
      "title": "Local reference title",
      "summary": "Optional private development copy.",
      "cover": {
        "src": "/reference-local/assets/domain-cover.png",
        "alt": "Local reference cover",
        "caption": "This file is only an allowed-field example."
      },
      "sections": [
        {
          "id": "local-section",
          "title": "Local section",
          "blocks": [
            { "type": "paragraph", "text": "Private reference content belongs only in the ignored local directory." }
          ]
        }
      ]
    }
  }
}
```

- [ ] **Step 5: Run tests, verify ignore behavior, and commit**

```powershell
npx.cmd vitest run tests/unit/reference-loader.test.js tests/unit/content-blocks.test.js
git check-ignore -v public/reference-local/portfolio.json
git diff --check
git diff -- .gitignore src/portfolio/reference-loader.js tests/unit/reference-loader.test.js docs/learning/reference-content-example.json
git add .gitignore src/portfolio/reference-loader.js tests/unit/reference-loader.test.js docs/learning/reference-content-example.json
git commit -m "feat: add local reference fallback"
```

Expected: tests pass and the hypothetical local file is ignored by the new explicit rule.

---

### Task 5: Build the Domain Basics static article and shared shell

**Files:**

- Create: `src/content/pages/domain-basics.js`
- Create: `src/content/pages/index.js`
- Create: `src/content/content-shell.js`
- Create: `src/content/content.css`
- Create: `src/content/main.js`
- Create: `tutorials/domain-basics/index.html`
- Create: `public/assets/learning-placeholders/domain-map.svg`
- Create: `public/assets/learning-placeholders/domain-checklist.svg`
- Create: `tests/e2e/content-article.spec.js`
- Modify: `tests/unit/content-pages.test.js`
- Modify: `vite.config.js`

**Interfaces:**

- Produces `getContentPage(routeId): object | null` from an explicit page map.
- Produces `createContentPage(root, { page, routes }): controller`.
- Produces `createContentErrorPage(root, message): controller`.
- `main.js` exposes `window.__contentApp` only in development.
- The page is readable and navigable before Task 6 adds enhanced interactions.

- [ ] **Step 1: Add failing page-data and static-entry tests**

Append to `tests/unit/content-pages.test.js`:

```js
import { getContentPage } from '../../src/content/pages/index.js';

it('registers Domain Basics with every approved block type', () => {
  const page = getContentPage('domain-basics');
  expect(validateContentPage(page, PORTFOLIO_ROUTES)).toEqual([]);
  const types = new Set(page.sections.flatMap((section) => section.blocks.map((block) => block.type)));
  expect(types).toEqual(new Set([
    'paragraph', 'heading', 'image', 'code', 'quote',
    'callout', 'steps', 'gallery', 'link-list', 'demo',
  ]));
  expect(getContentPage('missing')).toBeNull();
});
```

Create `tests/e2e/content-article.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('opens Domain Basics as a real static article', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.getByTestId('content-page')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Domain Basics');
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  await expect(page.locator('[data-content-block]')).toHaveCount(11);
  await expect(page.locator('[data-back-to-works]')).toHaveAttribute('href', '/#works');
});

test('keeps unfinished previous and next article boundaries honest', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  await expect(page.locator('[data-article-previous]')).toContainText('Start of series');
  await expect(page.locator('[data-article-previous]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-article-next]')).toContainText('Deployment Notes');
  await expect(page.locator('[data-article-next]')).not.toHaveAttribute('href');
  await expect(page.locator('[data-article-next]')).toHaveAttribute('aria-disabled', 'true');
});

test('keeps article internal and external link semantics explicit', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  const external = page.locator('.content-link-list a[href^="https://"]');
  await expect(external).toHaveAttribute('target', '_blank');
  await expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(page.locator('.content-demo__link')).toHaveAttribute('href', '/infinite-canvas.html');
});
```

- [ ] **Step 2: Run tests and verify failure**

```powershell
npx.cmd vitest run tests/unit/content-pages.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --workers=1
```

Expected: FAIL because the page map and static entry do not exist.

- [ ] **Step 3: Create the complete generic Mock page**

Create `src/content/pages/domain-basics.js`:

```js
export const DOMAIN_BASICS_PAGE = Object.freeze({
  routeId: 'domain-basics',
  eyebrow: 'NOTES & TUTORIALS / 01',
  title: 'Domain Basics',
  summary: 'A calm, testable way to connect a name, a host, and the records between them.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/domain-map.svg',
    alt: 'A generic diagram connecting a domain name, DNS records, and a web host',
    caption: 'A domain setup is a chain of small, verifiable relationships.',
  }),
  previousRoute: null,
  nextRoute: 'deployment-notes',
  sections: Object.freeze([
    Object.freeze({
      id: 'map-the-moving-parts',
      title: 'Map the moving parts',
      blocks: Object.freeze([
        Object.freeze({ type: 'paragraph', text: 'A domain is the readable label people use to reach a service. DNS is the directory that connects that label to a host. Treating those pieces separately makes setup and troubleshooting much easier.' }),
        Object.freeze({ type: 'image', src: '/assets/learning-placeholders/domain-map.svg', alt: 'Domain, DNS, and host shown as three connected learning blocks', caption: 'Write down the owner and purpose of each part before changing records.' }),
        Object.freeze({ type: 'quote', text: 'A useful setup is not the one with the most records. It is the one another person can inspect and explain.', cite: 'Learning Portfolio field note' }),
      ]),
    }),
    Object.freeze({
      id: 'choose-a-naming-path',
      title: 'Choose a naming path',
      blocks: Object.freeze([
        Object.freeze({ type: 'heading', level: 3, text: 'Keep the first version legible' }),
        Object.freeze({ type: 'steps', items: Object.freeze([
          Object.freeze({ title: 'Name the destination', text: 'Record the hosting service and the exact value it expects.' }),
          Object.freeze({ title: 'Choose the public name', text: 'Decide whether the root domain, www, or a subdomain is the primary entry.' }),
          Object.freeze({ title: 'Add only required records', text: 'Avoid carrying old records into a new setup without understanding them.' }),
          Object.freeze({ title: 'Write the rollback', text: 'Save the previous values and note how to restore them.' }),
        ]) }),
        Object.freeze({ type: 'callout', tone: 'tip', title: 'Before a planned change', text: 'Lower the TTL early enough for the previous value to expire, then restore a normal TTL after verification.' }),
      ]),
    }),
    Object.freeze({
      id: 'connect-the-records',
      title: 'Connect the records',
      blocks: Object.freeze([
        Object.freeze({ type: 'code', language: 'dns', label: 'Example records', code: '@   300   IN   A       192.0.2.24\nwww 300   IN   CNAME   example-host.invalid.' }),
        Object.freeze({ type: 'paragraph', text: 'The example values are reserved for documentation. Replace them with the values supplied by the host, then inspect the authoritative result instead of relying only on a dashboard success message.' }),
        Object.freeze({ type: 'gallery', items: Object.freeze([
          Object.freeze({ src: '/assets/learning-placeholders/domain-map.svg', alt: 'A simple domain relationship map', caption: 'Relationship view' }),
          Object.freeze({ src: '/assets/learning-placeholders/domain-checklist.svg', alt: 'A generic verification checklist', caption: 'Verification view' }),
        ]) }),
      ]),
    }),
    Object.freeze({
      id: 'verify-before-launch',
      title: 'Verify before launch',
      blocks: Object.freeze([
        Object.freeze({ type: 'link-list', items: Object.freeze([
          Object.freeze({ title: 'MDN: How the web works', description: 'A durable overview of requests, DNS, and browsers.', href: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works', kind: 'external' }),
          Object.freeze({ title: 'Return to Works', description: 'Review the rest of the learning portfolio.', href: '/#works', kind: 'internal' }),
        ]) }),
        Object.freeze({ type: 'demo', title: 'Draw the setup before changing it', description: 'Use the local Infinite Canvas to map the domain, records, host, and rollback path.', href: '/infinite-canvas.html' }),
      ]),
    }),
  ]),
});
```

Create `src/content/pages/index.js`:

```js
import { DOMAIN_BASICS_PAGE } from './domain-basics.js';

const PAGES = new Map([
  [DOMAIN_BASICS_PAGE.routeId, DOMAIN_BASICS_PAGE],
]);

export function getContentPage(routeId) {
  return PAGES.get(routeId) ?? null;
}
```

- [ ] **Step 4: Create the shared content shell**

Create `src/content/content-shell.js`:

```js
import { renderContentBlocks } from './content-blocks.js';
import { getArticleNavigation } from './content-navigation.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function navItem(documentRef, descriptor, direction) {
  if (!descriptor) {
    const boundary = node(documentRef, 'span', `content-pagination__item content-pagination__item--${direction}`, direction === 'previous' ? 'Start of series' : 'End of series');
    boundary.dataset[`article${direction[0].toUpperCase()}${direction.slice(1)}`] = '';
    return boundary;
  }
  const item = descriptor.href
    ? node(documentRef, 'a', `content-pagination__item content-pagination__item--${direction}`)
    : node(documentRef, 'span', `content-pagination__item content-pagination__item--${direction} is-disabled`);
  item.dataset[`article${direction[0].toUpperCase()}${direction.slice(1)}`] = '';
  if (descriptor.href) item.href = descriptor.href;
  else item.setAttribute('aria-disabled', 'true');
  item.append(
    node(documentRef, 'span', 'content-pagination__label', direction === 'previous' ? 'Previous' : 'Next'),
    node(documentRef, 'strong', '', descriptor.title),
  );
  return item;
}

function createToc(documentRef, sections) {
  const details = node(documentRef, 'details', 'content-toc');
  details.dataset.contentToc = '';
  const summary = node(documentRef, 'summary', 'content-toc__summary', 'On this page');
  const nav = node(documentRef, 'nav', 'content-toc__nav');
  nav.setAttribute('aria-label', 'Article sections');
  const list = node(documentRef, 'ol');
  const links = new Map();
  sections.forEach((section) => {
    const entry = node(documentRef, 'li');
    const link = node(documentRef, 'a', '', section.title);
    link.href = `#${section.id}`;
    link.dataset.tocLink = section.id;
    links.set(section.id, link);
    entry.append(link);
    list.append(entry);
  });
  nav.append(list);
  details.append(summary, nav);
  return { details, links };
}

export function createContentErrorPage(root, message = 'This article is unavailable.') {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('content-document');
  const main = node(documentRef, 'main', 'content-error');
  const back = node(documentRef, 'a', 'content-masthead__back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  main.append(back, node(documentRef, 'p', 'content-eyebrow', 'CONTENT / UNAVAILABLE'), node(documentRef, 'h1', '', 'Article unavailable'), node(documentRef, 'p', '', message));
  root.replaceChildren(main);
  return {
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('content-document'); },
    getSnapshot: () => ({ status: 'error' }),
  };
}

export function createContentPage(root, { page, routes }) {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('content-document');
  const skip = node(documentRef, 'a', 'content-skip', 'Skip to article');
  skip.href = '#article-content';
  const masthead = node(documentRef, 'header', 'content-masthead');
  const back = node(documentRef, 'a', 'content-masthead__back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  masthead.append(back, node(documentRef, 'span', 'content-masthead__marker', 'ARTICLE / LOCAL'));

  const article = node(documentRef, 'article', 'content-article');
  article.dataset.testid = 'content-page';
  const header = node(documentRef, 'header', 'content-header');
  header.append(node(documentRef, 'p', 'content-eyebrow', page.eyebrow), node(documentRef, 'h1', 'content-title', page.title), node(documentRef, 'p', 'content-summary', page.summary));
  const cover = node(documentRef, 'figure', 'content-cover');
  const coverImage = node(documentRef, 'img');
  coverImage.src = page.cover.src;
  coverImage.alt = page.cover.alt;
  coverImage.addEventListener('error', () => {
    coverImage.replaceWith(node(documentRef, 'span', 'content-image-fallback', 'Image unavailable'));
  }, { once: true });
  cover.append(coverImage);
  if (page.cover.caption) cover.append(node(documentRef, 'figcaption', '', page.cover.caption));
  header.append(cover);

  const layout = node(documentRef, 'div', 'content-layout');
  const { details: toc, links: tocLinks } = createToc(documentRef, page.sections);
  const body = node(documentRef, 'div', 'content-body');
  body.id = 'article-content';
  body.tabIndex = -1;
  const sectionElements = new Map();
  page.sections.forEach((section) => {
    const element = node(documentRef, 'section', 'content-section');
    element.id = section.id;
    element.dataset.contentSection = section.id;
    element.append(node(documentRef, 'h2', '', section.title), renderContentBlocks(documentRef, section.blocks));
    sectionElements.set(section.id, element);
    body.append(element);
  });
  layout.append(toc, body);

  const navigation = getArticleNavigation(page, routes);
  const footer = node(documentRef, 'footer', 'content-pagination');
  footer.append(navItem(documentRef, navigation.previous, 'previous'), navItem(documentRef, navigation.next, 'next'));

  const dialog = node(documentRef, 'dialog', 'content-viewer');
  dialog.dataset.contentViewer = '';
  dialog.setAttribute('aria-label', 'Image preview');
  const close = node(documentRef, 'button', 'content-viewer__close', 'Close');
  close.type = 'button';
  close.dataset.closeViewer = '';
  const dialogImage = node(documentRef, 'img');
  const dialogCaption = node(documentRef, 'p', 'content-viewer__caption');
  dialog.append(close, dialogImage, dialogCaption);
  const live = node(documentRef, 'p', 'content-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');

  article.append(header, layout, footer);
  root.replaceChildren(skip, masthead, article, dialog, live);
  return {
    refs: { toc, tocLinks, sectionElements, dialog, dialogImage, dialogCaption, live },
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('content-document'); },
    getSnapshot: () => ({ status: 'ready', routeId: page.routeId, sectionCount: page.sections.length }),
  };
}
```

- [ ] **Step 5: Add the entry module and HTML route**

Create `src/content/main.js`:

```js
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './content.css';
import { validateContentPage } from './content-page.js';
import { createContentErrorPage, createContentPage } from './content-shell.js';
import { getContentPage } from './pages/index.js';
import { PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';
import { loadReferencePage } from '../portfolio/reference-loader.js';

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
const basePage = getContentPage(routeId);
let app;
if (!basePage) {
  app = createContentErrorPage(root, 'The requested route has no registered article data.');
} else {
  const page = await loadReferencePage({
    routeId,
    basePage,
    isDevelopment: import.meta.env.DEV,
    search: window.location.search,
  });
  const errors = validateContentPage(page, PORTFOLIO_ROUTES);
  app = errors.length
    ? createContentErrorPage(root, 'The article data could not be validated.')
    : createContentPage(root, { page, routes: PORTFOLIO_ROUTES });
  document.title = `${page.title} — Learning Portfolio`;
}
if (import.meta.env.DEV) window.__contentApp = app;
```

Create `tutorials/domain-basics/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="A generic learning guide to domain names, DNS records, and safe verification." />
    <meta property="og:title" content="Domain Basics — Learning Portfolio" />
    <meta property="og:description" content="A calm, testable way to connect a domain name and web host." />
    <title>Domain Basics — Learning Portfolio</title>
  </head>
  <body data-route-id="domain-basics">
    <div id="app"></div>
    <script type="module" src="/src/content/main.js"></script>
  </body>
</html>
```

In `vite.config.js`, add one input without changing the existing three:

```js
domainBasics: fileURLToPath(new URL('./tutorials/domain-basics/index.html', import.meta.url)),
```

- [ ] **Step 6: Add two project-owned SVG learning assets**

Create `public/assets/learning-placeholders/domain-map.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Domain relationship map</title>
  <desc id="desc">Three blocks labeled Domain, DNS, and Host connected by yellow lines.</desc>
  <rect width="1200" height="720" fill="#f5edda"/>
  <path d="M340 360H520M680 360H860" stroke="#f1c84a" stroke-width="14" stroke-linecap="round"/>
  <g fill="#fffdf8" stroke="#112a50" stroke-width="4">
    <rect x="80" y="230" width="260" height="260" rx="32"/>
    <rect x="470" y="230" width="260" height="260" rx="32"/>
    <rect x="860" y="230" width="260" height="260" rx="32"/>
  </g>
  <g fill="#112a50" font-family="ui-monospace, monospace" font-size="42" font-weight="700" text-anchor="middle">
    <text x="210" y="375">DOMAIN</text><text x="600" y="375">DNS</text><text x="990" y="375">HOST</text>
  </g>
</svg>
```

Create `public/assets/learning-placeholders/domain-checklist.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720" role="img" aria-labelledby="title desc">
  <title id="title">Domain verification checklist</title>
  <desc id="desc">A generic checklist for records, certificates, redirects, and rollback notes.</desc>
  <rect width="1200" height="720" fill="#112a50"/>
  <rect x="250" y="90" width="700" height="540" rx="34" fill="#fffdf8"/>
  <g fill="none" stroke="#f1c84a" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">
    <path d="M340 230l22 22 44-54M340 330l22 22 44-54M340 430l22 22 44-54M340 530l22 22 44-54"/>
  </g>
  <g fill="#112a50" font-family="ui-monospace, monospace" font-size="34">
    <text x="450" y="240">RECORDS</text><text x="450" y="340">CERTIFICATE</text><text x="450" y="440">REDIRECT</text><text x="450" y="540">ROLLBACK</text>
  </g>
</svg>
```

- [ ] **Step 7: Add the article visual system**

Create `src/content/content.css` with these complete layout rules; keep every selector scoped to `.content-document` or `.content-*`:

```css
.content-document {
  --content-paper: #f3efe5;
  --content-surface: #fffdf8;
  --content-cream: #f5edda;
  --content-ink: #112a50;
  --content-muted: #697280;
  --content-line: #d8d1c4;
  --content-yellow: #f1c84a;
  --content-code: #151b28;
}

.content-document { margin: 0; min-width: 320px; color: var(--content-ink); background: var(--content-paper); font-family: 'Noto Sans SC Variable', system-ui, sans-serif; }
.content-document *, .content-document *::before, .content-document *::after { box-sizing: border-box; }
.content-document img { max-width: 100%; display: block; }
.content-skip { position: fixed; z-index: 100; top: 12px; left: 12px; translate: 0 -180%; padding: 10px 14px; color: white; background: var(--content-ink); }
.content-skip:focus { translate: 0 0; }
.content-masthead { width: min(1120px, calc(100% - 40px)); min-height: 60px; margin-inline: auto; display: flex; align-items: center; justify-content: space-between; gap: 20px; border-bottom: 1px solid rgb(17 42 80 / 14%); font: 650 .68rem/1 'Fira Code Variable', monospace; letter-spacing: .09em; }
.content-masthead a { color: inherit; text-decoration: none; }
.content-masthead__back { min-height: 44px; display: inline-flex; align-items: center; }
.content-masthead__marker { color: rgb(17 42 80 / 50%); }
.content-article { width: min(1120px, calc(100% - 40px)); margin-inline: auto; }
.content-header { padding: clamp(76px, 10vw, 132px) 0 clamp(66px, 8vw, 100px); }
.content-eyebrow { margin: 0 0 20px; color: rgb(17 42 80 / 55%); font: 650 .7rem/1.5 'Fira Code Variable', monospace; letter-spacing: .12em; }
.content-title { max-width: 900px; margin: 0; font: 650 clamp(3.6rem, 8vw, 7.4rem)/.94 'Fraunces Variable', serif; letter-spacing: -.045em; }
.content-summary { max-width: 720px; margin: 28px 0 0; color: var(--content-muted); font-size: clamp(1rem, 1.5vw, 1.25rem); line-height: 1.75; }
.content-cover { margin: clamp(48px, 7vw, 84px) 0 0; }
.content-cover img { width: 100%; aspect-ratio: 5 / 3; object-fit: cover; border: 1px solid rgb(17 42 80 / 12%); border-radius: 18px; }
.content-cover figcaption, .content-block figcaption { margin-top: 12px; color: var(--content-muted); font-size: .82rem; line-height: 1.55; }
.content-layout { display: grid; grid-template-columns: 220px minmax(0, 720px); justify-content: space-between; gap: clamp(48px, 8vw, 110px); align-items: start; }
.content-toc { position: sticky; top: 24px; padding: 20px 0; border-top: 3px solid var(--content-yellow); }
.content-toc__summary { display: none; font: 650 .76rem/1.3 'Fira Code Variable', monospace; letter-spacing: .08em; }
.content-toc ol { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.content-toc a { min-height: 44px; display: flex; align-items: center; padding: 8px 10px; border-radius: 8px; color: var(--content-muted); font-size: .84rem; line-height: 1.4; text-decoration: none; }
.content-toc a:hover, .content-toc a:focus-visible, .content-toc a[aria-current='location'] { color: var(--content-ink); background: var(--content-cream); outline: none; }
.content-body { min-width: 0; }
.content-section { padding: 0 0 clamp(80px, 10vw, 124px); scroll-margin-top: 28px; }
.content-section > h2 { margin: 0 0 30px; font: 640 clamp(2rem, 4vw, 3rem)/1.08 'Fraunces Variable', serif; }
.content-block { margin-top: 28px; color: var(--content-ink); }
.content-block:first-of-type { margin-top: 0; }
.content-block p { margin: 0; color: var(--content-muted); font-size: 1rem; line-height: 1.85; }
.content-block h3, .content-block h4 { margin: 0; font-family: 'Fraunces Variable', serif; line-height: 1.2; }
.content-block--image figure, .content-block--gallery figure { margin: 0; }
.content-image-button { width: 100%; min-height: 44px; padding: 0; overflow: hidden; border: 1px solid rgb(17 42 80 / 12%); border-radius: 14px; background: var(--content-surface); cursor: zoom-in; }
.content-image { width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
.content-image-fallback { width: 100%; min-height: 240px; display: grid; place-items: center; padding: 24px; color: var(--content-muted); background: var(--content-cream); font: 650 .74rem/1.5 'Fira Code Variable', monospace; letter-spacing: .06em; }
.content-code__header { min-height: 44px; display: flex; align-items: center; justify-content: space-between; padding: 0 16px; color: rgb(255 255 255 / 70%); background: #202839; font: 650 .68rem/1 'Fira Code Variable', monospace; }
.content-code__copy { min-width: 68px; min-height: 44px; border: 1px solid rgb(255 255 255 / 20%); border-radius: 7px; color: white; background: transparent; font: inherit; cursor: pointer; }
.content-block--code pre { max-width: 100%; margin: 0; overflow-x: auto; padding: 22px; color: #d7e5ff; background: var(--content-code); }
.content-block--code code { font: 500 .86rem/1.7 'Fira Code Variable', monospace; white-space: pre; }
.content-block--quote { padding: 8px 0 8px 24px; border-left: 4px solid var(--content-yellow); }
.content-block--quote cite { display: block; margin-top: 12px; color: var(--content-muted); font-size: .82rem; }
.content-block--callout { padding: 22px; border: 1px solid rgb(17 42 80 / 10%); border-radius: 12px; background: var(--content-cream); }
.content-block--callout strong { display: block; margin-bottom: 8px; font-family: 'Fira Code Variable', monospace; font-size: .78rem; letter-spacing: .06em; }
.content-steps { display: grid; gap: 18px; margin: 0; padding: 0; counter-reset: step; list-style: none; }
.content-steps li { position: relative; padding: 20px 20px 20px 66px; border-top: 1px solid var(--content-line); counter-increment: step; }
.content-steps li::before { content: counter(step, decimal-leading-zero); position: absolute; left: 10px; top: 20px; color: var(--content-ink); font: 650 .72rem/1 'Fira Code Variable', monospace; }
.content-steps strong { display: block; margin-bottom: 7px; }
.content-gallery { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.content-link-list { display: grid; gap: 10px; margin: 0; padding: 0; list-style: none; }
.content-link-list li { padding: 18px; border: 1px solid rgb(17 42 80 / 10%); border-radius: 10px; background: var(--content-surface); }
.content-link-list a, .content-demo__link { min-height: 44px; display: inline-flex; align-items: center; color: var(--content-ink); font-weight: 700; }
.content-link-list p { margin-top: 7px; font-size: .88rem; }
.content-block--demo { padding: 24px; border-radius: 14px; color: white; background: var(--content-ink); }
.content-block--demo p { margin: 10px 0 18px; color: rgb(255 255 255 / 72%); }
.content-demo__link { min-height: 44px; display: inline-flex; align-items: center; color: var(--content-yellow); }
.content-block--unavailable { padding: 18px; border: 1px dashed var(--content-line); }
.content-pagination { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; padding: 34px 0 110px; border-top: 1px solid rgb(17 42 80 / 14%); }
.content-pagination__item { min-height: 94px; display: flex; flex-direction: column; justify-content: center; padding: 18px; border-radius: 12px; color: var(--content-ink); background: var(--content-surface); text-decoration: none; }
.content-pagination__item--next { text-align: right; align-items: flex-end; }
.content-pagination__item.is-disabled { color: var(--content-muted); background: transparent; border: 1px dashed var(--content-line); }
.content-pagination__label { margin-bottom: 8px; color: var(--content-muted); font: 650 .66rem/1 'Fira Code Variable', monospace; letter-spacing: .08em; text-transform: uppercase; }
.content-viewer { width: min(1000px, calc(100% - 40px)); padding: 54px 20px 20px; border: 0; border-radius: 16px; background: var(--content-surface); }
.content-viewer::backdrop { background: rgb(15 25 43 / 78%); }
.content-viewer img { max-height: 72vh; margin: auto; }
.content-viewer__close { position: absolute; top: 10px; right: 10px; min-width: 64px; min-height: 44px; }
.content-viewer__caption { margin: 14px auto 0; max-width: 720px; color: var(--content-muted); text-align: center; }
.content-live { position: fixed; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.content-error { width: min(720px, calc(100% - 40px)); min-height: 100svh; margin: auto; display: grid; align-content: center; gap: 18px; }

@media (max-width: 900px) {
  .content-layout { grid-template-columns: 1fr; gap: 38px; }
  .content-toc { position: static; padding: 0; border-top: 0; border-bottom: 1px solid var(--content-line); }
  .content-toc__summary { min-height: 48px; display: flex; align-items: center; cursor: pointer; }
  .content-toc__nav { padding: 0 0 18px; }
  .content-section { scroll-margin-top: 16px; }
}

@media (max-width: 560px) {
  .content-masthead, .content-article { width: min(100% - 28px, 1120px); }
  .content-masthead__marker { display: none; }
  .content-header { padding-block: 62px 58px; }
  .content-title { font-size: clamp(3.2rem, 17vw, 5rem); }
  .content-cover { margin-top: 38px; }
  .content-gallery, .content-pagination { grid-template-columns: 1fr; }
  .content-pagination__item--next { text-align: left; align-items: flex-start; }
  .content-section { padding-bottom: 76px; }
}

@media (prefers-reduced-motion: reduce) {
  .content-document { scroll-behavior: auto; }
  .content-document *, .content-document *::before, .content-document *::after { scroll-behavior: auto !important; transition: none !important; }
}
```

- [ ] **Step 8: Run Unit, E2E, and build checks**

```powershell
npx.cmd vitest run tests/unit/content-pages.test.js tests/unit/content-blocks.test.js tests/unit/content-navigation.test.js tests/unit/reference-loader.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js --workers=1
npm.cmd run build
Test-Path dist/tutorials/domain-basics/index.html
```

Expected: all tests pass, build passes, and the nested output path exists.

- [ ] **Step 9: Review scope and commit**

```powershell
git diff --check
git diff --stat
git diff -- src/content tutorials/domain-basics/index.html public/assets/learning-placeholders/domain-map.svg public/assets/learning-placeholders/domain-checklist.svg vite.config.js tests/unit/content-pages.test.js tests/e2e/content-article.spec.js
git add src/content tutorials/domain-basics/index.html public/assets/learning-placeholders/domain-map.svg public/assets/learning-placeholders/domain-checklist.svg vite.config.js tests/unit/content-pages.test.js tests/e2e/content-article.spec.js
git commit -m "feat: add Domain Basics article shell"
```

---

### Task 6: Add TOC, copy, and image-viewer interactions

**Files:**

- Create: `src/content/content-interactions.js`
- Modify: `src/content/main.js`
- Modify: `tests/e2e/content-article.spec.js`

**Interfaces:**

- Produces `mountContentInteractions(root, refs, options): { destroy() }`.
- Consumes the shell refs without re-rendering the article.
- Owns desktop/mobile TOC mode, current Section tracking, Clipboard API handling, image viewer, focus return, and cleanup.

- [ ] **Step 1: Add failing interaction E2E cases**

Append to `tests/e2e/content-article.spec.js`:

```js
test('tracks sections and uses the mobile expandable TOC', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/tutorials/domain-basics/');
  const toc = page.locator('[data-content-toc]');
  await expect(toc).not.toHaveAttribute('open', '');
  await toc.locator('summary').click();
  await expect(toc).toHaveAttribute('open', '');
  await toc.locator('[data-toc-link="connect-the-records"]').click();
  await expect(page).toHaveURL(/#connect-the-records$/);
  await expect(toc).not.toHaveAttribute('open', '');
  await expect(page.locator('[data-toc-link="connect-the-records"]'))
    .toHaveAttribute('aria-current', 'location');
});

test('copies a code block once and announces success', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-copy-code]').click();
  await expect(page.locator('[data-copy-code]')).toHaveText('Copied');
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Code copied to clipboard.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('192.0.2.24');
});

test('opens an article image and restores focus after Escape', async ({ page }) => {
  await page.goto('/tutorials/domain-basics/');
  const trigger = page.locator('[data-content-image]').first();
  await trigger.click();
  const viewer = page.locator('[data-content-viewer]');
  await expect(viewer).toHaveAttribute('open', '');
  await expect(viewer.locator('img')).toHaveAttribute('alt', /Domain/);
  await page.keyboard.press('Escape');
  await expect(viewer).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();
});

test('falls back without page errors when clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-copy-code]').click();
  await expect(page.locator('[data-copy-code]')).toHaveText('Copy unavailable');
  await expect(page.locator('[aria-live="polite"]')).toHaveText('Copy is unavailable in this browser.');
});

test('keeps the reading flow usable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/tutorials/domain-basics/');
  expect(await page.evaluate(() => getComputedStyle(document.body).scrollBehavior)).toBe('auto');
  await page.locator('[data-toc-link="connect-the-records"]').click();
  await expect(page).toHaveURL(/#connect-the-records$/);
});
```

- [ ] **Step 2: Run the E2E file and verify failure**

```powershell
npx.cmd playwright test tests/e2e/content-article.spec.js --workers=1
```

Expected: the static tests pass and the new enhanced-interaction cases fail.

- [ ] **Step 3: Implement the interaction lifecycle**

Create `src/content/content-interactions.js`:

```js
import { createSectionTracker } from './content-navigation.js';

export function mountContentInteractions(root, refs, {
  windowRef = window,
  navigatorRef = navigator,
  observerFactory = typeof IntersectionObserver === 'function'
    ? (callback, options) => new IntersectionObserver(callback, options)
    : null,
} = {}) {
  const desktop = windowRef.matchMedia('(min-width: 901px)');
  let activeImageButton = null;
  let copyResetTimer = 0;
  const tracker = createSectionTracker({
    sectionIds: [...refs.sectionElements.keys()],
    links: refs.tocLinks,
    sectionElements: refs.sectionElements,
    observerFactory,
  });

  function syncTocMode() {
    refs.toc.open = desktop.matches;
  }

  function announce(message) {
    refs.live.textContent = message;
  }

  async function copyCode(button) {
    const code = button.closest('[data-content-block="code"]')?.querySelector('[data-code-value]')?.textContent ?? '';
    if (!navigatorRef.clipboard?.writeText) {
      button.textContent = 'Copy unavailable';
      announce('Copy is unavailable in this browser.');
      return;
    }
    try {
      await navigatorRef.clipboard.writeText(code);
      button.textContent = 'Copied';
      announce('Code copied to clipboard.');
      windowRef.clearTimeout(copyResetTimer);
      copyResetTimer = windowRef.setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    } catch {
      button.textContent = 'Copy unavailable';
      announce('Copy is unavailable in this browser.');
    }
  }

  function openViewer(button) {
    if (typeof refs.dialog.showModal !== 'function') return;
    activeImageButton = button;
    refs.dialogImage.src = button.dataset.contentImage;
    refs.dialogImage.alt = button.dataset.contentImageAlt;
    refs.dialogCaption.textContent = button.dataset.contentImageCaption;
    refs.dialog.showModal();
  }

  function closeViewer() {
    if (refs.dialog.open) refs.dialog.close();
  }

  function onClick(event) {
    const copy = event.target.closest('[data-copy-code]');
    if (copy) { copyCode(copy); return; }
    const image = event.target.closest('[data-content-image]');
    if (image) { openViewer(image); return; }
    if (event.target.closest('[data-close-viewer]')) { closeViewer(); return; }
    if (event.target === refs.dialog) closeViewer();
    const tocLink = event.target.closest('[data-toc-link]');
    if (tocLink && !desktop.matches) refs.toc.open = false;
  }

  function onDialogClose() {
    activeImageButton?.focus();
    activeImageButton = null;
  }

  syncTocMode();
  tracker.start();
  root.addEventListener('click', onClick);
  refs.dialog.addEventListener('close', onDialogClose);
  desktop.addEventListener('change', syncTocMode);

  return {
    destroy() {
      root.removeEventListener('click', onClick);
      refs.dialog.removeEventListener('close', onDialogClose);
      desktop.removeEventListener('change', syncTocMode);
      tracker.destroy();
      windowRef.clearTimeout(copyResetTimer);
    },
  };
}
```

- [ ] **Step 4: Mount interactions without weakening the error path**

In `src/content/main.js`, import:

```js
import { mountContentInteractions } from './content-interactions.js';
```

Replace the successful branch assignment with:

```js
const shell = createContentPage(root, { page, routes: PORTFOLIO_ROUTES });
const interactions = mountContentInteractions(root, shell.refs);
app = {
  getSnapshot: shell.getSnapshot,
  destroy() {
    interactions.destroy();
    shell.destroy();
  },
};
```

Keep the invalid-data branch using only `createContentErrorPage`.

- [ ] **Step 5: Run interactions, reduced-motion, and cleanup checks**

```powershell
npx.cmd playwright test tests/e2e/content-article.spec.js --workers=1
npx.cmd vitest run tests/unit/content-navigation.test.js tests/unit/content-blocks.test.js
```

Expected: all article interaction cases pass. The mobile TOC closes after navigation, Copy writes once, and dialog focus returns.

- [ ] **Step 6: Review and commit**

```powershell
git diff --check
git diff -- src/content/content-interactions.js src/content/main.js tests/e2e/content-article.spec.js
git add src/content/content-interactions.js src/content/main.js tests/e2e/content-article.spec.js
git commit -m "feat: add article reading interactions"
```

---

### Task 7: Approve responsive behavior, visuals, Works linking, and route status

**Files:**

- Create: `tests/visual/content.visual.spec.js`
- Create: six PNG files under `tests/visual/content.visual.spec.js-snapshots/`
- Modify: `tests/e2e/content-article.spec.js`
- Modify: `tests/e2e/works.spec.js`
- Modify: `tests/unit/works-data.test.js`
- Modify: `tests/unit/portfolio-registry.test.js`
- Modify: `src/portfolio/route-registry.js`
- Regenerate: `docs/learning/internal-route-inventory.md`
- Update only when visual evidence requires it: `src/content/content.css`
- Update changed Works PNGs under `tests/visual/home.visual.spec.js-snapshots/`

**Interfaces:**

- Promotes only `domain-basics` to `implemented / matched` after six new article baselines are reviewed.
- Activates the existing Works item through `resolveWorksItem`; no special-case renderer code is added.
- Re-approves Works baselines changed by the new live internal link.

- [ ] **Step 1: Add the failing responsive, reference, navigation, and error matrix**

Append to `tests/e2e/content-article.spec.js`:

```js
for (const viewport of [
  { name: '1440x900', width: 1440, height: 900 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '390x844', width: 390, height: 844 },
]) {
  test(`keeps Domain Basics usable at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/tutorials/domain-basics/');
    await expect(page.locator('[data-content-section]')).toHaveCount(4);
    const overflow = await page.evaluate(() => ({
      document: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      body: document.body.scrollWidth - document.body.clientWidth,
    }));
    expect(overflow.document).toBeLessThanOrEqual(0);
    expect(overflow.body).toBeLessThanOrEqual(0);
    const targetHeights = await page.locator('[data-back-to-works], summary, [data-toc-link], [data-copy-code], [data-content-image], [data-close-viewer], .content-link-list a, .content-demo__link, .content-pagination__item[href]').evaluateAll((elements) =>
      elements.filter((element) => element.offsetParent !== null).map((element) => element.getBoundingClientRect().height));
    expect(Math.min(...targetHeights)).toBeGreaterThanOrEqual(44);
  });
}

test('uses a valid development reference override', async ({ page }) => {
  await page.route('**/reference-local/portfolio.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ pages: { 'domain-basics': {
      title: 'Private Local Reference',
      sections: [{ id: 'local-section', title: 'Local Section', blocks: [{ type: 'paragraph', text: 'Local-only copy.' }] }],
    } } }),
  }));
  await page.goto('/tutorials/domain-basics/?reference=1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Private Local Reference');
  await expect(page.locator('[data-content-section]')).toHaveCount(1);
});

test('silently falls back when the local reference is missing or invalid', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/reference-local/portfolio.json', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/tutorials/domain-basics/?reference=1');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Domain Basics');
  expect(errors).toEqual([]);
});

test('shows project-owned image fallbacks without breaking the article', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/tutorials/domain-basics/');
  await page.locator('.content-cover img').evaluate((img) => img.dispatchEvent(new Event('error')));
  await expect(page.locator('.content-image-fallback').first()).toBeVisible();
  await expect(page.locator('[data-content-section]')).toHaveCount(4);
  expect(errors).toEqual([]);
});

test('returns to Works and exposes zero runtime errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/tutorials/domain-basics/');
  await page.locator('[data-back-to-works]').click();
  await expect(page).toHaveURL(/\/#works$/);
  await expect(page.getByTestId('works-page')).toBeVisible();
  expect(errors).toEqual([]);
});
```

In `tests/e2e/works.spec.js`, replace the Domain Basics placeholder assertions with:

```js
await expect(page.locator('[data-work-item="domain-basics"]'))
  .toHaveAttribute('href', '/tutorials/domain-basics/');
await expect(page.locator('[data-work-item="future-notes"]')).not.toHaveAttribute('href');
await expect(page.locator('[data-work-item="future-notes"]')).toContainText('整理中');
await page.locator('[data-work-item="domain-basics"]').click();
await expect(page).toHaveURL(/\/tutorials\/domain-basics\/$/);
await expect(page.getByTestId('content-page')).toBeVisible();
```

In `tests/unit/works-data.test.js`, change the unfinished-route example from `domain-basics` to `deployment-notes`, and add:

```js
it('activates Domain Basics after the baseline article is implemented', () => {
  expect(resolveWorksItem(
    { id: 'domain', title: 'Domain Basics', icon: 'DB', kind: 'internal', routeId: 'domain-basics' },
    PORTFOLIO_ROUTES,
  )).toMatchObject({
    interactive: true,
    href: '/tutorials/domain-basics/',
    kind: 'internal',
  });
});
```

In `tests/unit/portfolio-registry.test.js`, replace the first-batch-only implementation assertion with:

```js
it('keeps only Canvas and the approved baseline article implemented', () => {
  const implemented = PORTFOLIO_ROUTES.filter(
    (route) => route.implementationStatus === 'implemented',
  );
  expect(implemented.map((route) => route.id)).toEqual([
    'domain-basics',
    'infinite-canvas',
  ]);
  expect(getPortfolioRoute('domain-basics')).toMatchObject({
    localRoute: '/tutorials/domain-basics/',
    dataModule: 'domain-basics',
    visualStatus: 'matched',
  });
});
```

Run now:

```powershell
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --workers=1
```

Expected: responsive and reference cases may expose CSS defects; Works link tests fail because the route is still `in-progress`.

- [ ] **Step 2: Fix only demonstrated responsive defects**

Adjust `src/content/content.css` only when the preceding tests show a concrete issue. Preserve these contracts:

```text
1440×900: two-column article layout and sticky TOC
1280×720: two-column layout remains readable
390×844: one-column layout, collapsed native details TOC, single-column gallery and pagination
all: document/body horizontal overflow <= 0
all: visible primary controls approximately 44px high
```

Re-run until green except for the intentionally unfinished Works link:

```powershell
npx.cmd playwright test tests/e2e/content-article.spec.js --workers=1
```

- [ ] **Step 3: Add six deterministic article visual cases**

Create `tests/visual/content.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

test.skip(process.platform !== 'win32', 'Article baselines are approved on Windows Chromium.');

async function openArticle(page, viewport) {
  await page.setViewportSize(viewport);
  await page.goto('/tutorials/domain-basics/');
  const fonts = await page.evaluate(async () => {
    const expected = [
      ['Fira Code', '500 16px "Fira Code Variable"', 'ARTICLE'],
      ['Fraunces', '600 16px "Fraunces Variable"', 'Domain'],
      ['Noto Sans SC', '500 16px "Noto Sans SC Variable"', '学习'],
    ];
    await Promise.all(expected.map(([, spec, sample]) => document.fonts.load(spec, sample)));
    await document.fonts.ready;
    return expected.map(([name, spec, sample]) => ({ name, loaded: document.fonts.check(spec, sample) }));
  });
  fonts.forEach((font) => expect(font.loaded, `${font.name} should load`).toBe(true));
  await page.locator('img').evaluateAll((images) => Promise.all(images.map(async (img) => {
    img.loading = 'eager';
    try { await img.decode(); } catch { /* E2E assertions expose real failures. */ }
  })));
}

test('Domain Basics top at 1440x900', async ({ page }) => {
  await openArticle(page, { width: 1440, height: 900 });
  await expect(page).toHaveScreenshot('domain-basics-top-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics key section at 1440x900', async ({ page }) => {
  await openArticle(page, { width: 1440, height: 900 });
  await page.locator('#connect-the-records').scrollIntoViewIfNeeded();
  await expect(page).toHaveScreenshot('domain-basics-section-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics bottom at 1440x900', async ({ page }) => {
  await openArticle(page, { width: 1440, height: 900 });
  await page.locator('.content-pagination').scrollIntoViewIfNeeded();
  await expect(page).toHaveScreenshot('domain-basics-bottom-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics top at 390x844', async ({ page }) => {
  await openArticle(page, { width: 390, height: 844 });
  await expect(page).toHaveScreenshot('domain-basics-top-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics open mobile TOC at 390x844', async ({ page }) => {
  await openArticle(page, { width: 390, height: 844 });
  await page.locator('[data-content-toc] summary').click();
  await expect(page).toHaveScreenshot('domain-basics-toc-open-390x844.png', { animations: 'disabled', maxDiffPixels: 100 });
});

test('Domain Basics image viewer at 1440x900', async ({ page }) => {
  await openArticle(page, { width: 1440, height: 900 });
  await page.locator('[data-content-image]').first().click();
  await expect(page.locator('[data-content-viewer]')).toHaveAttribute('open', '');
  await expect.poll(() => page.locator('[data-content-viewer] img').evaluate(
    (img) => img.complete && img.naturalWidth > 0,
  )).toBe(true);
  await expect(page).toHaveScreenshot('domain-basics-image-viewer-1440x900.png', { animations: 'disabled', maxDiffPixels: 100 });
});
```

- [ ] **Step 4: Generate and inspect the six article baselines**

```powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --update-snapshots --workers=1
```

After the files are generated, set only the `domain-basics` `visualStatus` to `baseline-captured`, keep `implementationStatus: 'in-progress'`, and run:

```powershell
npm.cmd run portfolio:inventory
```

This records an honest paused state if visual review is interrupted. Do not mark the route matched before inspection.

Inspect every generated PNG with local image inspection. Confirm title scale, reading width, TOC alignment, Section rhythm, code containment, gallery proportions, mobile TOC, dialog composition, and no clipped content. Correct only demonstrated CSS issues, regenerate, and run without update mode:

```powershell
npx.cmd playwright test tests/visual/content.visual.spec.js --workers=1
```

Expected: 6/6 article visual tests pass after human review.

- [ ] **Step 5: Promote the route and regenerate inventory**

In the `domain-basics` route inside `src/portfolio/route-registry.js`, keep `dataModule: 'domain-basics'` and set:

```js
implementationStatus: 'implemented',
visualStatus: 'matched',
```

Then run:

```powershell
npm.cmd run portfolio:inventory
npm.cmd run portfolio:inventory:check
npx.cmd vitest run tests/unit/portfolio-registry.test.js tests/unit/works-data.test.js tests/unit/content-pages.test.js
npx.cmd playwright test tests/e2e/content-article.spec.js tests/e2e/works.spec.js --workers=1
```

Expected: all related Unit and E2E pass, and Works now links to the article.

- [ ] **Step 6: Re-approve the Works snapshots changed by the live link**

Run the existing Works visual cases in update mode:

```powershell
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --update-snapshots --workers=1
npx.cmd playwright test tests/visual/home.visual.spec.js --grep "Works" --workers=1
```

Inspect all four Works images, including the focus-state baseline. Confirm only the Domain Basics row changes from placeholder styling to `Open →`; no layout or unrelated content shifts.

- [ ] **Step 7: Run the four-entry build and commit**

```powershell
npm.cmd run build
Get-ChildItem dist
Test-Path dist/tutorials/domain-basics/index.html
git diff --check
git diff --stat
git add src/portfolio/route-registry.js src/content/content.css tests/unit/works-data.test.js tests/unit/portfolio-registry.test.js tests/e2e/content-article.spec.js tests/e2e/works.spec.js tests/visual/content.visual.spec.js tests/visual/content.visual.spec.js-snapshots tests/visual/home.visual.spec.js-snapshots docs/learning/internal-route-inventory.md
git commit -m "test: approve Domain Basics baseline"
```

Expected build entries include `dist/index.html`, `dist/works.html`, `dist/infinite-canvas.html`, and `dist/tutorials/domain-basics/index.html`.

---

### Task 8: Run the full gate and record second-batch verification

**Files:**

- Create: `docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md`
- Modify: `CLAUDE.md`
- Regenerate: `AGENTS.md`

**Interfaces:**

- Produces the accepted base for Stage 4 third-batch article rollout.
- Does not merge the implementation branch.

- [ ] **Step 1: Verify generated inventory**

```powershell
npm.cmd run portfolio:inventory:check
```

Record the 17-route count and confirm `domain-basics` is `implemented / matched`, Canvas remains `implemented / matched`, and every other later-batch route retains its prior state.

- [ ] **Step 2: Run all Unit tests**

```powershell
npm.cmd test
```

Record the exact test-file count, test count, duration, and passing result.

- [ ] **Step 3: Run complete E2E and Canvas performance**

```powershell
npm.cmd run test:e2e
```

Record the exact non-performance count, performance count, duration, layer-mutation count, and long-task result. If port `4173` is already owned by another worktree, use a temporary uncommitted Playwright config on a free localhost port, record that fact, and remove the temporary file before committing.

- [ ] **Step 4: Run all visual regression**

```powershell
npm.cmd run test:visual
```

Record the exact count and confirm the six Domain Basics baselines plus the re-approved Works baselines pass on Windows Chromium.

- [ ] **Step 5: Run production build and inspect output**

```powershell
npm.cmd run build
Get-ChildItem dist -Recurse -File | Select-Object FullName
```

Confirm Home, Works, Infinite Canvas, and nested Domain Basics HTML outputs are present.

- [ ] **Step 6: Audit scope, unsafe rendering, rules, and worktree state**

```powershell
git diff --check
git diff --name-status feature/works-portfolio...HEAD
git diff --name-only feature/works-portfolio...HEAD -- src/home src/canvas src/styles/canvas.css
rg -n "innerHTML|insertAdjacentHTML|eval\(|new Function" src/content src/portfolio/reference-loader.js
rg --files src | rg "dashboards|knowledge-network|design-showcase|history-pages"
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ before final update' }
git status --short
```

Expected before the final documentation commit: no Home/Canvas implementation changes, no later-batch modules, no unsafe rendering API, and only the pending verification/rule files when they are created.

- [ ] **Step 7: Write the verification record with concrete command results**

Create `docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md` containing:

- implementation branch, worktree, base commit, and final product/test commit;
- execution date;
- route and inventory state;
- Domain Basics entry, build output, block coverage, navigation, TOC, copy, viewer, reference fallback, responsive, accessibility, error, and overflow results;
- exact Unit, E2E, Canvas performance, visual, and build results from Steps 1–5;
- six article baseline names and the changed Works baseline names;
- confirmation that all images and text are project-owned generic Mock content;
- confirmation that no remaining article, Dashboard, graph, design-showcase, history, Router, CMS, backend, OS, or Canvas feature was implemented;
- final matching rules hash;
- any environment note such as a temporary Playwright port, with confirmation that temporary files were removed.

Do not leave placeholder markers, estimated counts, or claims not supported by the command output.

- [ ] **Step 8: Mark Stage 4 second batch complete in the authoritative rules**

Update only `CLAUDE.md` so Project Scope states:

```text
Stage 4 second batch is complete: the shared static article foundation, safe content blocks, development-only local reference fallback, and the Domain Basics baseline article are implemented and verified.
The next unimplemented Stage 4 scope is the remaining long-form article routes; do not begin them without a separately approved third-batch specification and executable plan.
```

Preserve all unrelated rules. Regenerate the mirror:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\scripts\sync-agent-rules.ps1
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

- [ ] **Step 9: Commit final verification**

```powershell
git diff --check
git add CLAUDE.md AGENTS.md docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md
git commit -m "docs: mark portfolio content foundation complete"
git status --short --branch
```

Expected: implementation worktree is clean. Do not merge into `feature/works-portfolio` or `main` without explicit user approval.

## Completion gate

The Stage 4 second batch is complete only when:

- `/tutorials/domain-basics/` is a real source and build entry;
- Domain Basics is `implemented / matched` in the registry and generated inventory;
- the existing Works item resolves to `/tutorials/domain-basics/` without a hard-coded exception;
- all ten approved content block types are safely normalized and rendered;
- desktop TOC, mobile `<details>` TOC, current Section, copy feedback, image viewer, focus return, article boundaries, and Back to Works pass;
- local reference success and silent fallback pass, while production remains Mock-only;
- six new article visual baselines and all changed Works baselines are reviewed and green;
- `1440×900`, `1280×720`, and `390×844` are usable with zero document overflow;
- full Unit, E2E, Canvas performance, visual, inventory, and four-entry build gates pass;
- Home Stage 3 and Infinite Canvas remain green;
- no third-batch or later Stage 4 product module was created;
- rules match, verification is committed, and the worktree is clean.

Stop after this gate and request explicit approval before merging or beginning Stage 4 third-batch implementation.
