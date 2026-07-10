# Infinite Canvas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 使用 Vanilla JavaScript、DOM 卡片、CSS Transform 和 SVG 连线，实现一个桌面优先、功能完整、可保存和撤销的无限画布学习项目。

**Architecture:** `canvasState` 是可序列化的唯一数据源；纯函数模块负责坐标、模板、校验、撤销和持久化；控制器负责 Pointer Events；渲染层只更新 DOM、SVG、图层列表和小地图。拖拽过程中命令式更新受影响元素，手势结束后提交状态、历史和保存。

**Tech Stack:** Vite, Vanilla JavaScript ES Modules, CSS, SVG, Vitest, Playwright

---

## 执行前提

- 执行本计划前使用 `superpowers:using-git-worktrees` 创建独立工作树。
- 从包含规格提交 `5a106d0` 的分支开始。
- 不修改未跟踪的 `docs/superpowers/plans/2026-07-10-hiesther-learning-rebuild-master-plan.md`。
- 规格来源：`docs/superpowers/specs/2026-07-10-infinite-canvas-learning-replica-design.md`。
- 本计划不引入 React、移动端适配、OS 首页、作品集、云同步或多人协作。
- 状态、几何、历史和持久化保持纯模块，为未来独立的 React 迁移项目保留接口。

## 目标文件结构

```text
design-website/
├── CLAUDE.md
├── AGENTS.md
├── package.json
├── vite.config.js
├── playwright.config.js
├── index.html
├── README.md
├── scripts/
│   └── sync-agent-rules.ps1
├── src/
│   ├── main.js
│   ├── styles/
│   │   └── canvas.css
│   └── canvas/
│       ├── app.js
│       ├── state.js
│       ├── templates.js
│       ├── geometry.js
│       ├── history.js
│       ├── persistence.js
│       ├── render.js
│       ├── viewport-controller.js
│       ├── card-controller.js
│       ├── connection-controller.js
│       ├── minimap.js
│       └── image-utils.js
└── tests/
    ├── fixtures/
    │   └── sample-image.svg
    ├── unit/
    │   ├── state.test.js
    │   ├── geometry.test.js
    │   ├── history.test.js
    │   └── persistence.test.js
    ├── e2e/
    │   ├── canvas-shell.spec.js
    │   ├── viewport.spec.js
    │   ├── cards.spec.js
    │   ├── connections.spec.js
    │   ├── minimap.spec.js
    │   └── persistence.spec.js
    └── visual/
        └── canvas.visual.spec.js
```

## Task 1: 初始化规则镜像、Vite 与测试环境

**Files:**

- Create: `CLAUDE.md`
- Create: `AGENTS.md` through the sync script
- Create: `scripts/sync-agent-rules.ps1`
- Modify: `.gitignore`
- Create: `package.json`
- Create: `vite.config.js`
- Create: `playwright.config.js`
- Create: `index.html`
- Create: `src/main.js`
- Create: `src/styles/canvas.css`

- [ ] **Step 1: 创建唯一规则源和同步脚本**

Create `CLAUDE.md`:

````markdown
# Project Agent Rules

## Working Style

- State assumptions before implementation when a decision changes scope.
- Prefer the smallest implementation that satisfies the approved specification.
- Make surgical changes and do not refactor unrelated code.
- Every feature or bug fix starts with a failing test and ends with verification.
- User experience has higher priority than technical elegance.

## Rule Mirroring

- `CLAUDE.md` is the only authoritative source for project agent rules.
- `AGENTS.md` is generated from `CLAUDE.md` by `scripts/sync-agent-rules.ps1`.
- Never edit `AGENTS.md` directly.
- Run the sync script after every rule change.

## Project Scope

- The first implementation covers only the infinite canvas.
- Use Vanilla JavaScript, DOM cards, CSS transforms, and SVG connections.
- Keep generic learning content; do not copy Esther's personal text or images.
- Desktop widths of 1024px and above are the first acceptance target.
````

Create `scripts/sync-agent-rules.ps1`:

```powershell
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root 'CLAUDE.md'
$target = Join-Path $root 'AGENTS.md'

Copy-Item -LiteralPath $source -Destination $target -Force

$sourceHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $source).Hash
$targetHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $target).Hash
if ($sourceHash -ne $targetHash) {
  throw 'AGENTS.md does not match CLAUDE.md'
}

Write-Output 'AGENTS.md synchronized from CLAUDE.md'
```

- [ ] **Step 2: 生成并验证 AGENTS.md 镜像**

Run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
```

Expected:

```text
AGENTS.md synchronized from CLAUDE.md
```

Then run:

```powershell
if ((Get-FileHash CLAUDE.md).Hash -ne (Get-FileHash AGENTS.md).Hash) { exit 1 }
```

Expected: exit code `0`.

- [ ] **Step 3: 创建 npm 配置和安装开发依赖**

Create `package.json`:

```json
{
  "name": "infinite-canvas-learning-replica",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "vite build",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test tests/e2e",
    "test:visual": "playwright test tests/visual"
  },
  "devDependencies": {}
}
```

Run:

```powershell
npm install --save-dev vite vitest @playwright/test
npx playwright install chromium
```

Expected: dependencies install successfully and Chromium installation exits `0`.

- [ ] **Step 4: 创建 Vite 与 Playwright 配置**

Create `vite.config.js`:

```js
import { defineConfig } from 'vite';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node',
  },
});
```

Create `playwright.config.js`:

```js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev -- --port 4173',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
```

- [ ] **Step 5: 创建可构建的最小页面**

Create `index.html`:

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

Create `src/main.js`:

```js
import './styles/canvas.css';

const root = document.querySelector('#app');
root.innerHTML = '<main class="boot-screen">Infinite Canvas Learning Lab</main>';
```

Create `src/styles/canvas.css`:

```css
:root {
  color: #1a1a2e;
  background: #fefcf6;
  font-family: system-ui, sans-serif;
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  width: 100%;
  height: 100%;
  margin: 0;
}

.boot-screen {
  display: grid;
  min-height: 100%;
  place-items: center;
}
```

Append to `.gitignore`:

```text
node_modules/
dist/
playwright-report/
test-results/
```

- [ ] **Step 6: 验证空项目可以构建**

Run:

```powershell
npm run build
```

Expected: Vite exits `0` and creates `dist/index.html`.

- [ ] **Step 7: 提交项目初始化**

```powershell
git add CLAUDE.md AGENTS.md scripts/sync-agent-rules.ps1 .gitignore package.json package-lock.json vite.config.js playwright.config.js index.html src/main.js src/styles/canvas.css
git commit -m "chore: initialize infinite canvas learning project"
```

## Task 2: 建立工作区状态和六种卡片模板

**Files:**

- Create: `src/canvas/state.js`
- Create: `src/canvas/templates.js`
- Create: `tests/unit/state.test.js`

- [ ] **Step 1: 编写状态与模板的失败测试**

Create `tests/unit/state.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  createSeedWorkspace,
  normalizeWorkspace,
  removeCard,
  upsertCard,
} from '../../src/canvas/state.js';
import { CARD_TEMPLATE_TYPES, createCardFromTemplate } from '../../src/canvas/templates.js';

describe('workspace state', () => {
  it('creates a versioned seed workspace', () => {
    const workspace = createSeedWorkspace();
    expect(workspace.schemaVersion).toBe(1);
    expect(workspace.viewport).toEqual({ panX: 60, panY: 20, zoom: 0.85 });
    expect(workspace.cards.length).toBeGreaterThan(0);
  });

  it('provides exactly six card templates', () => {
    expect(CARD_TEMPLATE_TYPES).toEqual([
      'basic',
      'quote',
      'image',
      'sticky',
      'dark',
      'link',
    ]);
  });

  it('creates a serializable card at the requested center', () => {
    const card = createCardFromTemplate('quote', { x: 500, y: 300 }, 'card-fixed');
    expect(card.id).toBe('card-fixed');
    expect(card.type).toBe('quote');
    expect(card.x + card.width / 2).toBe(500);
    expect(card.y + card.height / 2).toBe(300);
    expect(JSON.parse(JSON.stringify(card))).toEqual(card);
  });

  it('removes orphaned and duplicate connections while normalizing', () => {
    const normalized = normalizeWorkspace({
      schemaVersion: 1,
      viewport: { panX: 0, panY: 0, zoom: 1 },
      cards: [
        { id: 'a', type: 'basic', x: 0, y: 0, width: 200, height: 120 },
        { id: 'a', type: 'basic', x: 50, y: 50, width: 200, height: 120 },
      ],
      connections: [
        { id: 'valid', from: 'a', to: 'a', color: 'blue' },
        { id: 'orphan', from: 'a', to: 'missing', color: 'blue' },
      ],
    });
    expect(normalized.cards).toHaveLength(1);
    expect(normalized.connections).toEqual([]);
  });

  it('upserts and removes cards without mutating the original workspace', () => {
    const workspace = createSeedWorkspace();
    const card = createCardFromTemplate('basic', { x: 0, y: 0 }, 'new-card');
    const withCard = upsertCard(workspace, card);
    const withoutCard = removeCard(withCard, 'new-card');
    expect(workspace.cards.some((item) => item.id === 'new-card')).toBe(false);
    expect(withCard.cards.some((item) => item.id === 'new-card')).toBe(true);
    expect(withoutCard.cards.some((item) => item.id === 'new-card')).toBe(false);
  });

  it('normalizes invalid card dimensions and viewport zoom', () => {
    const normalized = normalizeWorkspace({
      schemaVersion: 1,
      viewport: { panX: 0, panY: 0, zoom: 99 },
      cards: [{ id: 'a', type: 'basic', x: Number.NaN, y: 0, width: 10, height: 5 }],
      connections: [],
    });
    expect(normalized.viewport.zoom).toBe(3);
    expect(normalized.cards[0].x).toBe(0);
    expect(normalized.cards[0].width).toBe(180);
    expect(normalized.cards[0].height).toBe(120);
  });
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
npm test -- tests/unit/state.test.js
```

Expected: FAIL because `src/canvas/state.js` and `src/canvas/templates.js` do not exist.

- [ ] **Step 3: 实现六种模板**

Create `src/canvas/templates.js`:

```js
export const CARD_TEMPLATE_TYPES = [
  'basic',
  'quote',
  'image',
  'sticky',
  'dark',
  'link',
];

export const CARD_TEMPLATES = {
  basic: {
    layerName: '文字卡',
    width: 320,
    height: 220,
    content: { title: '新的想法', body: '双击文字开始编辑。' },
    appearance: { accent: 'yellow' },
  },
  quote: {
    layerName: '引用卡',
    width: 360,
    height: 220,
    content: { quote: '值得记住的一句话。', author: '— Unknown' },
    appearance: { accent: 'blue' },
  },
  image: {
    layerName: '图片卡',
    width: 360,
    height: 300,
    content: { title: '图片记录', imageDataUrl: '', alt: '' },
    appearance: { accent: 'red' },
  },
  sticky: {
    layerName: '便利贴',
    width: 240,
    height: 190,
    content: { body: '一张便利贴' },
    appearance: { color: 'yellow', rotation: -2 },
  },
  dark: {
    layerName: '深色卡',
    width: 340,
    height: 220,
    content: { eyebrow: 'NIGHT NOTE', title: '深色卡片', body: '用于打破画布节奏。' },
    appearance: { accent: 'green' },
  },
  link: {
    layerName: '链接卡',
    width: 360,
    height: 200,
    content: { title: '有用的链接', url: 'https://example.com', description: '保存一个稍后阅读的入口。' },
    appearance: { accent: 'blue' },
  },
};

export function createCardFromTemplate(type, center, id = `card-${crypto.randomUUID()}`) {
  const template = CARD_TEMPLATES[type];
  if (!template) throw new Error(`Unknown card template: ${type}`);

  return {
    id,
    type,
    layerName: template.layerName,
    x: center.x - template.width / 2,
    y: center.y - template.height / 2,
    width: template.width,
    height: template.height,
    zIndex: 1,
    hidden: false,
    content: structuredClone(template.content),
    appearance: structuredClone(template.appearance),
  };
}
```

- [ ] **Step 4: 实现状态校验和不可变更新**

Create `src/canvas/state.js`:

```js
import { createCardFromTemplate } from './templates.js';

export const SCHEMA_VERSION = 1;

export function createSeedWorkspace() {
  const first = createCardFromTemplate('basic', { x: 420, y: 280 }, 'card-welcome');
  const second = createCardFromTemplate('quote', { x: 850, y: 420 }, 'card-quote');
  second.zIndex = 2;

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date(0).toISOString(),
    viewport: { panX: 60, panY: 20, zoom: 0.85 },
    cards: [first, second],
    connections: [
      { id: 'connection-welcome', from: first.id, to: second.id, color: 'blue' },
    ],
  };
}

function normalizeCard(card) {
  return {
    id: String(card.id),
    type: String(card.type ?? 'basic'),
    layerName: String(card.layerName ?? card.type ?? 'card'),
    x: Number.isFinite(card.x) ? card.x : 0,
    y: Number.isFinite(card.y) ? card.y : 0,
    width: Math.max(180, Number(card.width) || 320),
    height: Math.max(120, Number(card.height) || 220),
    zIndex: Number.isFinite(card.zIndex) ? card.zIndex : 1,
    hidden: Boolean(card.hidden),
    content: card.content && typeof card.content === 'object' ? structuredClone(card.content) : {},
    appearance: card.appearance && typeof card.appearance === 'object' ? structuredClone(card.appearance) : {},
  };
}

export function normalizeWorkspace(input) {
  if (!input || input.schemaVersion !== SCHEMA_VERSION) {
    throw new Error('Unsupported workspace schema');
  }

  const seenCardIds = new Set();
  const cards = [];
  for (const rawCard of Array.isArray(input.cards) ? input.cards : []) {
    const card = normalizeCard(rawCard);
    if (seenCardIds.has(card.id)) continue;
    seenCardIds.add(card.id);
    cards.push(card);
  }
  const cardIds = new Set(cards.map((card) => card.id));
  const seenPairs = new Set();
  const connections = [];

  for (const connection of Array.isArray(input.connections) ? input.connections : []) {
    if (!cardIds.has(connection.from) || !cardIds.has(connection.to)) continue;
    if (connection.from === connection.to) continue;
    const pair = [connection.from, connection.to].sort().join('::');
    if (seenPairs.has(pair)) continue;
    seenPairs.add(pair);
    connections.push({
      id: String(connection.id),
      from: String(connection.from),
      to: String(connection.to),
      color: String(connection.color ?? 'blue'),
    });
  }

  const viewport = input.viewport ?? {};
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: String(input.updatedAt ?? new Date(0).toISOString()),
    viewport: {
      panX: Number.isFinite(viewport.panX) ? viewport.panX : 0,
      panY: Number.isFinite(viewport.panY) ? viewport.panY : 0,
      zoom: Math.min(3, Math.max(0.15, Number(viewport.zoom) || 1)),
    },
    cards,
    connections,
  };
}

export function upsertCard(workspace, card) {
  const cards = workspace.cards.some((item) => item.id === card.id)
    ? workspace.cards.map((item) => (item.id === card.id ? structuredClone(card) : item))
    : [...workspace.cards, structuredClone(card)];
  return { ...workspace, cards };
}

export function removeCard(workspace, cardId) {
  return {
    ...workspace,
    cards: workspace.cards.filter((card) => card.id !== cardId),
    connections: workspace.connections.filter(
      (connection) => connection.from !== cardId && connection.to !== cardId,
    ),
  };
}

export function nextZIndex(workspace) {
  return Math.max(0, ...workspace.cards.map((card) => card.zIndex)) + 1;
}
```

- [ ] **Step 5: 运行状态测试并确认通过**

Run:

```powershell
npm test -- tests/unit/state.test.js
```

Expected: `6 passed`.

- [ ] **Step 6: 提交状态和模板**

```powershell
git add src/canvas/state.js src/canvas/templates.js tests/unit/state.test.js
git commit -m "feat: add canvas state and card templates"
```

## Task 3: 实现坐标、缩放、适配视图和 SVG 曲线纯函数

**Files:**

- Create: `src/canvas/geometry.js`
- Create: `tests/unit/geometry.test.js`

- [ ] **Step 1: 编写几何失败测试**

Create `tests/unit/geometry.test.js`:

```js
import { describe, expect, it } from 'vitest';
import {
  cardEdgePoint,
  clampZoom,
  connectionPath,
  fitViewport,
  screenToWorld,
  worldToScreen,
  zoomAtPoint,
} from '../../src/canvas/geometry.js';

describe('canvas geometry', () => {
  it('converts between screen and world coordinates', () => {
    const viewport = { panX: 100, panY: 50, zoom: 2 };
    expect(screenToWorld({ x: 300, y: 250 }, viewport)).toEqual({ x: 100, y: 100 });
    expect(worldToScreen({ x: 100, y: 100 }, viewport)).toEqual({ x: 300, y: 250 });
  });

  it('keeps the world point under the pointer fixed while zooming', () => {
    const before = { panX: 80, panY: 40, zoom: 1 };
    const pointer = { x: 400, y: 300 };
    const world = screenToWorld(pointer, before);
    const after = zoomAtPoint(before, pointer, 2);
    expect(worldToScreen(world, after).x).toBeCloseTo(pointer.x);
    expect(worldToScreen(world, after).y).toBeCloseTo(pointer.y);
  });

  it('clamps zoom from 15% to 300%', () => {
    expect(clampZoom(0.01)).toBe(0.15);
    expect(clampZoom(4)).toBe(3);
  });

  it('returns the rectangle edge facing the target', () => {
    const card = { x: 100, y: 100, width: 200, height: 100 };
    expect(cardEdgePoint(card, { x: 500, y: 150 })).toEqual({ x: 300, y: 150 });
  });

  it('creates a cubic SVG path between cards', () => {
    const path = connectionPath(
      { x: 0, y: 0, width: 100, height: 100 },
      { x: 300, y: 100, width: 100, height: 100 },
    );
    expect(path.startsWith('M ')).toBe(true);
    expect(path.includes(' C ')).toBe(true);
  });

  it('fits card bounds inside the viewport', () => {
    const viewport = fitViewport(
      [
        { x: 0, y: 0, width: 200, height: 100 },
        { x: 800, y: 500, width: 200, height: 100 },
      ],
      { width: 1000, height: 700 },
      80,
    );
    expect(viewport.zoom).toBeGreaterThanOrEqual(0.15);
    expect(viewport.zoom).toBeLessThanOrEqual(1);
  });
});
```

- [ ] **Step 2: 运行测试并确认失败**

Run:

```powershell
npm test -- tests/unit/geometry.test.js
```

Expected: FAIL because `src/canvas/geometry.js` does not exist.

- [ ] **Step 3: 实现几何函数**

Create `src/canvas/geometry.js`:

```js
export function clampZoom(zoom) {
  return Math.min(3, Math.max(0.15, zoom));
}

export function screenToWorld(point, viewport) {
  return {
    x: (point.x - viewport.panX) / viewport.zoom,
    y: (point.y - viewport.panY) / viewport.zoom,
  };
}

export function worldToScreen(point, viewport) {
  return {
    x: point.x * viewport.zoom + viewport.panX,
    y: point.y * viewport.zoom + viewport.panY,
  };
}

export function zoomAtPoint(viewport, pointer, requestedZoom) {
  const zoom = clampZoom(requestedZoom);
  const world = screenToWorld(pointer, viewport);
  return {
    panX: pointer.x - world.x * zoom,
    panY: pointer.y - world.y * zoom,
    zoom,
  };
}

export function cardCenter(card) {
  return { x: card.x + card.width / 2, y: card.y + card.height / 2 };
}

export function cardEdgePoint(card, target) {
  const center = cardCenter(card);
  const dx = target.x - center.x;
  const dy = target.y - center.y;
  const halfWidth = card.width / 2;
  const halfHeight = card.height / 2;

  if (dx === 0 && dy === 0) return center;
  if (Math.abs(dx) * halfHeight > Math.abs(dy) * halfWidth) {
    const x = center.x + Math.sign(dx) * halfWidth;
    return { x, y: center.y + (dy * halfWidth) / Math.abs(dx) };
  }

  const y = center.y + Math.sign(dy) * halfHeight;
  return { x: center.x + (dx * halfHeight) / Math.abs(dy), y };
}

export function connectionPath(source, target) {
  const sourceCenter = cardCenter(source);
  const targetCenter = cardCenter(target);
  const start = cardEdgePoint(source, targetCenter);
  const end = cardEdgePoint(target, sourceCenter);
  const dx = end.x - start.x;
  const bend = Math.max(60, Math.abs(dx) * 0.35);
  const controlOne = { x: start.x + Math.sign(dx || 1) * bend, y: start.y };
  const controlTwo = { x: end.x - Math.sign(dx || 1) * bend, y: end.y };
  return `M ${start.x} ${start.y} C ${controlOne.x} ${controlOne.y}, ${controlTwo.x} ${controlTwo.y}, ${end.x} ${end.y}`;
}

export function fitViewport(cards, size, padding = 80) {
  if (cards.length === 0) {
    return { panX: size.width / 2, panY: size.height / 2, zoom: 1 };
  }

  const left = Math.min(...cards.map((card) => card.x));
  const top = Math.min(...cards.map((card) => card.y));
  const right = Math.max(...cards.map((card) => card.x + card.width));
  const bottom = Math.max(...cards.map((card) => card.y + card.height));
  const width = Math.max(1, right - left);
  const height = Math.max(1, bottom - top);
  const zoom = clampZoom(Math.min(1, (size.width - padding * 2) / width, (size.height - padding * 2) / height));
  return {
    panX: (size.width - width * zoom) / 2 - left * zoom,
    panY: (size.height - height * zoom) / 2 - top * zoom,
    zoom,
  };
}
```

- [ ] **Step 4: 运行几何测试并确认通过**

Run:

```powershell
npm test -- tests/unit/geometry.test.js
```

Expected: `6 passed`.

- [ ] **Step 5: 提交几何引擎**

```powershell
git add src/canvas/geometry.js tests/unit/geometry.test.js
git commit -m "feat: add infinite canvas geometry"
```

## Task 4: 实现撤销命令和版本化本地存储

**Files:**

- Create: `src/canvas/history.js`
- Create: `src/canvas/persistence.js`
- Create: `tests/unit/history.test.js`
- Create: `tests/unit/persistence.test.js`

- [ ] **Step 1: 编写撤销失败测试**

Create `tests/unit/history.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { createHistory } from '../../src/canvas/history.js';
import { createSeedWorkspace, upsertCard } from '../../src/canvas/state.js';
import { createCardFromTemplate } from '../../src/canvas/templates.js';

describe('undo history', () => {
  it('undoes card creation', () => {
    const history = createHistory();
    const before = createSeedWorkspace();
    const card = createCardFromTemplate('basic', { x: 0, y: 0 }, 'created');
    const after = upsertCard(before, card);
    history.push({ entity: 'card', id: card.id, before: null, after: card });
    const restored = history.undo(after);
    expect(restored.cards.some((item) => item.id === card.id)).toBe(false);
  });

  it('restores a deleted card and its connections', () => {
    const history = createHistory();
    const before = createSeedWorkspace();
    const removed = before.cards[0];
    const related = before.connections.filter(
      (item) => item.from === removed.id || item.to === removed.id,
    );
    const after = {
      ...before,
      cards: before.cards.filter((item) => item.id !== removed.id),
      connections: before.connections.filter(
        (item) => item.from !== removed.id && item.to !== removed.id,
      ),
    };
    history.push({
      entity: 'card',
      id: removed.id,
      before: removed,
      after: null,
      relatedConnectionsBefore: related,
    });
    const restored = history.undo(after);
    expect(restored.cards.some((item) => item.id === removed.id)).toBe(true);
    expect(restored.connections).toEqual(before.connections);
  });

  it('keeps at most fifty commands', () => {
    const history = createHistory(50);
    for (let index = 0; index < 55; index += 1) {
      history.push({ entity: 'connection', id: `c-${index}`, before: null, after: { id: `c-${index}` } });
    }
    expect(history.size()).toBe(50);
  });

  it('undoes connection creation and deletion', () => {
    const workspace = upsertCard(
      createSeedWorkspace(),
      createCardFromTemplate('basic', { x: 1200, y: 600 }, 'card-third'),
    );
    const connection = { id: 'extra', from: 'card-welcome', to: 'card-third', color: 'red' };
    const createdState = { ...workspace, connections: [...workspace.connections, connection] };
    const creationHistory = createHistory();
    creationHistory.push({ entity: 'connection', id: connection.id, before: null, after: connection });
    expect(creationHistory.undo(createdState).connections.some((item) => item.id === connection.id)).toBe(false);

    const deletionHistory = createHistory();
    deletionHistory.push({ entity: 'connection', id: connection.id, before: connection, after: null });
    expect(deletionHistory.undo(workspace).connections.some((item) => item.id === connection.id)).toBe(true);
  });
});
```

- [ ] **Step 2: 编写持久化失败测试**

Create `tests/unit/persistence.test.js`:

```js
import { describe, expect, it } from 'vitest';
import { createSeedWorkspace } from '../../src/canvas/state.js';
import { loadWorkspace, saveWorkspace, STORAGE_KEY } from '../../src/canvas/persistence.js';

class MemoryStorage {
  constructor() {
    this.values = new Map();
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

describe('workspace persistence', () => {
  it('saves and restores the complete workspace', () => {
    const storage = new MemoryStorage();
    const workspace = createSeedWorkspace();
    const saved = saveWorkspace(storage, workspace, () => '2026-07-10T10:00:00.000Z');
    const loaded = loadWorkspace(storage);
    expect(saved.ok).toBe(true);
    expect(loaded.error).toBeNull();
    expect(loaded.workspace.updatedAt).toBe('2026-07-10T10:00:00.000Z');
    expect(loaded.workspace.cards).toEqual(workspace.cards);
    expect(loaded.workspace.connections).toEqual(workspace.connections);
  });

  it('backs up corrupt data and returns the seed workspace', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{broken');
    const loaded = loadWorkspace(storage, () => createSeedWorkspace(), () => 1234);
    expect(loaded.error).toBe('corrupt');
    expect(loaded.workspace.schemaVersion).toBe(1);
    expect(storage.getItem(`${STORAGE_KEY}-corrupt-1234`)).toBe('{broken');
  });

  it('reports storage quota failures without throwing', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        const error = new Error('full');
        error.name = 'QuotaExceededError';
        throw error;
      },
    };
    expect(saveWorkspace(storage, createSeedWorkspace()).ok).toBe(false);
  });

  it('reports unsupported schema versions separately', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 99 }));
    const loaded = loadWorkspace(storage);
    expect(loaded.error).toBe('unsupported');
    expect(loaded.workspace.schemaVersion).toBe(1);
  });
});
```

- [ ] **Step 3: 运行测试并确认失败**

Run:

```powershell
npm test -- tests/unit/history.test.js tests/unit/persistence.test.js
```

Expected: FAIL because the history and persistence modules do not exist.

- [ ] **Step 4: 实现撤销命令**

Create `src/canvas/history.js`:

```js
import { removeCard, upsertCard } from './state.js';

function upsertConnection(workspace, connection) {
  const connections = workspace.connections.some((item) => item.id === connection.id)
    ? workspace.connections.map((item) => (item.id === connection.id ? structuredClone(connection) : item))
    : [...workspace.connections, structuredClone(connection)];
  return { ...workspace, connections };
}

function removeConnection(workspace, connectionId) {
  return {
    ...workspace,
    connections: workspace.connections.filter((item) => item.id !== connectionId),
  };
}

export function applyUndoCommand(workspace, command) {
  if (command.entity === 'card') {
    if (command.before === null) return removeCard(workspace, command.id);
    let next = upsertCard(workspace, command.before);
    const relatedIds = new Set((command.relatedConnectionsBefore ?? []).map((item) => item.id));
    next = {
      ...next,
      connections: next.connections.filter((item) => !relatedIds.has(item.id)),
    };
    for (const connection of command.relatedConnectionsBefore ?? []) {
      next = upsertConnection(next, connection);
    }
    return next;
  }

  if (command.entity === 'connection') {
    return command.before === null
      ? removeConnection(workspace, command.id)
      : upsertConnection(workspace, command.before);
  }

  if (command.entity === 'workspace') return structuredClone(command.before);
  throw new Error(`Unknown undo entity: ${command.entity}`);
}

export function createHistory(limit = 50) {
  const stack = [];
  return {
    push(command) {
      stack.push(structuredClone(command));
      if (stack.length > limit) stack.splice(0, stack.length - limit);
    },
    undo(workspace) {
      const command = stack.pop();
      return command ? applyUndoCommand(workspace, command) : workspace;
    },
    size() {
      return stack.length;
    },
    clear() {
      stack.length = 0;
    },
  };
}
```

- [ ] **Step 5: 实现版本化持久化**

Create `src/canvas/persistence.js`:

```js
import { createSeedWorkspace, normalizeWorkspace } from './state.js';

export const STORAGE_KEY = 'infinite-canvas-workspace-v1';

export function saveWorkspace(
  storage,
  workspace,
  now = () => new Date().toISOString(),
) {
  const value = { ...workspace, updatedAt: now() };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(value));
    return { ok: true, workspace: value, error: null };
  } catch (error) {
    return { ok: false, workspace, error: error.name === 'QuotaExceededError' ? 'quota' : 'write' };
  }
}

export function loadWorkspace(
  storage,
  fallback = () => createSeedWorkspace(),
  timestamp = () => Date.now(),
) {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null) return { workspace: fallback(), recovered: false, error: null };

  try {
    const parsed = JSON.parse(raw);
    if (parsed.schemaVersion !== 1) {
      return { workspace: fallback(), recovered: false, error: 'unsupported' };
    }
    return { workspace: normalizeWorkspace(parsed), recovered: true, error: null };
  } catch {
    try {
      storage.setItem(`${STORAGE_KEY}-corrupt-${timestamp()}`, raw);
    } catch {
      // The recovery workspace remains usable even when the backup cannot be written.
    }
    return { workspace: fallback(), recovered: false, error: 'corrupt' };
  }
}
```

- [ ] **Step 6: 运行纯函数测试并确认通过**

Run:

```powershell
npm test -- tests/unit/history.test.js tests/unit/persistence.test.js
```

Expected: `8 passed`.

- [ ] **Step 7: 提交撤销和存储模块**

```powershell
git add src/canvas/history.js src/canvas/persistence.js tests/unit/history.test.js tests/unit/persistence.test.js
git commit -m "feat: add canvas history and persistence"
```

## Task 5: 渲染固定界面、种子卡片、图层和模板面板

**Files:**

- Create: `src/canvas/render.js`
- Create: `src/canvas/app.js`
- Modify: `src/main.js`
- Replace: `src/styles/canvas.css`
- Create: `tests/e2e/canvas-shell.spec.js`

- [ ] **Step 1: 编写界面失败测试**

Create `tests/e2e/canvas-shell.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('renders the complete desktop canvas shell', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: '新建卡片' })).toBeVisible();
  await expect(page.getByRole('button', { name: '连线模式' })).toBeVisible();
  await expect(page.getByRole('button', { name: '撤销' })).toBeVisible();
  await expect(page.getByTestId('canvas-viewport')).toBeVisible();
  await expect(page.getByTestId('layer-list')).toBeVisible();
  await expect(page.getByTestId('minimap')).toBeVisible();
  await expect(page.locator('.canvas-card')).toHaveCount(2);
});

test('shows six templates from the add button', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '新建卡片' }).click();
  await expect(page.locator('[data-template-type]')).toHaveCount(6);
});
```

- [ ] **Step 2: 运行界面测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/canvas-shell.spec.js
```

Expected: FAIL because the boot screen has no canvas controls.

- [ ] **Step 3: 实现静态渲染层**

Create `src/canvas/render.js`:

```js
import { connectionPath } from './geometry.js';
import { CARD_TEMPLATE_TYPES } from './templates.js';

const TEMPLATE_LABELS = {
  basic: '文字卡',
  quote: '引用卡',
  image: '图片卡',
  sticky: '便利贴',
  dark: '深色卡',
  link: '链接卡',
};

export function renderShell(root) {
  root.innerHTML = `
    <main class="canvas-app">
      <header class="toolbar">
        <div class="brand-mark"><span>E</span> Canvas Lab</div>
        <button type="button" data-action="add-card" aria-label="新建卡片">＋ 新建</button>
        <button type="button" data-action="connect" aria-label="连线模式">⌁ 连线</button>
        <button type="button" data-action="undo" aria-label="撤销" disabled>↩ 撤销</button>
        <div class="save-status" data-save-status>未保存</div>
      </header>
      <aside class="layer-panel">
        <h2>✦ Layers</h2>
        <div class="layer-list" data-testid="layer-list" data-layer-list></div>
        <div class="minimap" data-testid="minimap" data-minimap>
          <div class="minimap-viewport" data-minimap-viewport></div>
        </div>
      </aside>
      <section class="canvas-viewport" data-testid="canvas-viewport" data-canvas-viewport>
        <div class="dot-grid" data-dot-grid></div>
        <div class="canvas-world" data-canvas-world>
          <svg class="connections-svg" data-connections-svg aria-label="卡片连接线"></svg>
          <div class="cards-layer" data-cards-layer></div>
        </div>
      </section>
      <div class="template-picker" data-template-picker hidden>
        ${CARD_TEMPLATE_TYPES.map(
          (type) => `<button type="button" data-template-type="${type}">${TEMPLATE_LABELS[type]}</button>`,
        ).join('')}
      </div>
      <div class="zoom-dock">
        <button type="button" data-action="zoom-out" aria-label="缩小">−</button>
        <span data-zoom-label>85%</span>
        <button type="button" data-action="zoom-in" aria-label="放大">＋</button>
        <button type="button" data-action="zoom-fit" aria-label="适应视图">⊞</button>
        <button type="button" data-action="save" aria-label="保存">💾</button>
      </div>
      <div class="toast" data-toast hidden></div>
    </main>
  `;

  return {
    app: root.querySelector('.canvas-app'),
    viewport: root.querySelector('[data-canvas-viewport]'),
    grid: root.querySelector('[data-dot-grid]'),
    world: root.querySelector('[data-canvas-world]'),
    cardsLayer: root.querySelector('[data-cards-layer]'),
    connectionsSvg: root.querySelector('[data-connections-svg]'),
    layerList: root.querySelector('[data-layer-list]'),
    minimap: root.querySelector('[data-minimap]'),
    minimapViewport: root.querySelector('[data-minimap-viewport]'),
    templatePicker: root.querySelector('[data-template-picker]'),
    zoomLabel: root.querySelector('[data-zoom-label]'),
    saveStatus: root.querySelector('[data-save-status]'),
    toast: root.querySelector('[data-toast]'),
  };
}

function cardContent(card) {
  const field = (name, value, tag = 'div') => `<${tag} class="editable" data-field="${name}">${value ?? ''}</${tag}>`;
  if (card.type === 'quote') return `${field('quote', card.content.quote, 'blockquote')}${field('author', card.content.author)}`;
  if (card.type === 'image') {
    const image = card.content.imageDataUrl
      ? `<img src="${card.content.imageDataUrl}" alt="${card.content.alt ?? ''}" />`
      : '<span>点击或拖放图片</span>';
    return `${field('title', card.content.title, 'h3')}<div class="image-zone" data-image-zone>${image}</div>`;
  }
  if (card.type === 'sticky') return field('body', card.content.body);
  if (card.type === 'dark') return `${field('eyebrow', card.content.eyebrow)}${field('title', card.content.title, 'h3')}${field('body', card.content.body)}`;
  if (card.type === 'link') return `${field('title', card.content.title, 'h3')}${field('url', card.content.url)}${field('description', card.content.description)}`;
  return `${field('title', card.content.title, 'h3')}${field('body', card.content.body)}`;
}

export function renderCards(elements, workspace, selection = null) {
  elements.cardsLayer.innerHTML = workspace.cards
    .map(
      (card) => `
        <article
          class="canvas-card card-${card.type}${selection === card.id ? ' selected' : ''}"
          data-card-id="${card.id}"
          style="left:${card.x}px;top:${card.y}px;width:${card.width}px;height:${card.height}px;z-index:${card.zIndex};${card.hidden ? 'display:none;' : ''}"
        >
          <div class="card-toolbar"><span class="drag-grip">⋮⋮</span><button type="button" data-delete-card aria-label="删除卡片">×</button></div>
          <div class="card-body">${cardContent(card)}</div>
          <div class="resize-handle" data-resize-handle aria-label="调整卡片大小"></div>
        </article>
      `,
    )
    .join('');
}

export function renderConnections(elements, workspace, selection = null) {
  const cards = new Map(workspace.cards.map((card) => [card.id, card]));
  elements.connectionsSvg.innerHTML = workspace.connections
    .map((connection) => {
      const source = cards.get(connection.from);
      const target = cards.get(connection.to);
      if (!source || !target || source.hidden || target.hidden) return '';
      return `<path class="connection${selection === connection.id ? ' selected' : ''}" data-connection-id="${connection.id}" d="${connectionPath(source, target)}" />`;
    })
    .join('');
}

export function renderLayers(elements, workspace, selectedCardId = null) {
  elements.layerList.innerHTML = [...workspace.cards]
    .sort((a, b) => b.zIndex - a.zIndex)
    .map(
      (card) => `
        <div class="layer-row${selectedCardId === card.id ? ' selected' : ''}" data-layer-card-id="${card.id}">
          <button type="button" data-layer-focus aria-label="定位卡片">↗</button>
          <button type="button" data-layer-name>${card.layerName}</button>
          <button type="button" data-layer-visibility aria-label="${card.hidden ? '显示卡片' : '隐藏卡片'}">${card.hidden ? '○' : '●'}</button>
          <button type="button" data-layer-delete aria-label="删除图层">×</button>
        </div>
      `,
    )
    .join('');
}

export function applyViewport(elements, viewport) {
  elements.world.style.transform = `translate(${viewport.panX}px, ${viewport.panY}px) scale(${viewport.zoom})`;
  elements.grid.style.backgroundPosition = `${viewport.panX}px ${viewport.panY}px`;
  elements.grid.style.backgroundSize = `${24 * viewport.zoom}px ${24 * viewport.zoom}px`;
  elements.zoomLabel.textContent = `${Math.round(viewport.zoom * 100)}%`;
}

export function renderWorkspace(elements, workspace, selection = null) {
  applyViewport(elements, workspace.viewport);
  renderCards(elements, workspace, selection?.type === 'card' ? selection.id : null);
  renderConnections(elements, workspace, selection?.type === 'connection' ? selection.id : null);
  renderLayers(elements, workspace, selection?.type === 'card' ? selection.id : null);
}
```

- [ ] **Step 4: 创建应用入口**

Create `src/canvas/app.js`:

```js
import { createSeedWorkspace } from './state.js';
import { renderShell, renderWorkspace } from './render.js';

export function createCanvasApp(root) {
  const elements = renderShell(root);
  let workspace = createSeedWorkspace();
  let selection = null;
  renderWorkspace(elements, workspace, selection);

  root.querySelector('[data-action="add-card"]').addEventListener('click', () => {
    elements.templatePicker.hidden = !elements.templatePicker.hidden;
  });

  const api = {
    getState: () => structuredClone(workspace),
    getSelection: () => structuredClone(selection),
    replaceState(next) {
      workspace = structuredClone(next);
      renderWorkspace(elements, workspace, selection);
    },
  };

  if (import.meta.env.DEV) window.__canvasApp = api;
  return api;
}
```

Replace `src/main.js`:

```js
import './styles/canvas.css';
import { createCanvasApp } from './canvas/app.js';

createCanvasApp(document.querySelector('#app'));
```

- [ ] **Step 5: 创建完整桌面壳样式**

Replace `src/styles/canvas.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Fraunces:ital,wght@0,700;1,700&family=Fira+Code:wght@400;600&family=Noto+Sans+SC:wght@400;500;700&display=swap');

:root {
  --cream: #fefcf6;
  --cream-dark: #faf6eb;
  --ink: #1a1a2e;
  --muted: #4a4a5a;
  --blue: #2b7fd8;
  --yellow: #f4d758;
  --red: #e84a5f;
  --dark: #151821;
  font-family: 'Noto Sans SC', sans-serif;
  color: var(--ink);
  background: var(--cream);
}

* { box-sizing: border-box; }
html, body, #app { width: 100%; height: 100%; margin: 0; overflow: hidden; }
button { font: inherit; }

.canvas-app {
  display: grid;
  width: 100%;
  height: 100%;
  grid-template: 48px 1fr / 232px 1fr;
  background: var(--cream);
}

.toolbar {
  z-index: 20;
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid rgb(26 26 46 / 12%);
  background: rgb(254 252 246 / 92%);
}

.toolbar button, .zoom-dock button, .template-picker button {
  border: 1px solid rgb(26 26 46 / 14%);
  border-radius: 8px;
  padding: 7px 11px;
  color: var(--ink);
  background: #fff;
  cursor: pointer;
}

.brand-mark { display: flex; align-items: center; gap: 8px; margin-right: auto; font-family: 'Fira Code', monospace; font-weight: 600; }
.brand-mark span { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 8px; color: #fff; background: var(--blue); }
.save-status { font: 12px 'Fira Code', monospace; color: var(--muted); }

.layer-panel {
  z-index: 10;
  overflow: auto;
  padding: 18px 14px;
  border-right: 1px solid rgb(26 26 46 / 10%);
  background: var(--cream-dark);
}

.layer-panel h2 { margin: 0 0 14px; font: 700 18px 'Fraunces', serif; }
.layer-list { display: grid; gap: 7px; }
.layer-row { display: grid; grid-template-columns: auto 1fr auto auto; gap: 4px; padding: 4px; border-radius: 8px; }
.layer-row.selected { background: rgb(43 127 216 / 12%); }
.layer-row button { overflow: hidden; border: 0; background: transparent; text-align: left; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }

.minimap { position: relative; height: 130px; margin-top: 22px; overflow: hidden; border: 1px solid rgb(26 26 46 / 16%); border-radius: 8px; background: #fff; }
.minimap-viewport { position: absolute; border: 2px solid var(--blue); background: rgb(43 127 216 / 10%); }

.canvas-viewport { position: relative; overflow: hidden; touch-action: none; background: var(--cream); cursor: grab; }
.canvas-viewport:active { cursor: grabbing; }
.dot-grid { position: absolute; inset: 0; background-image: radial-gradient(rgb(43 127 216 / 28%) 1.1px, transparent 1.1px); pointer-events: none; }
.canvas-world { position: absolute; inset: 0; transform-origin: 0 0; will-change: transform; }
.connections-svg { position: absolute; left: 0; top: 0; width: 1px; height: 1px; overflow: visible; }
.cards-layer { position: absolute; inset: 0; }

.canvas-card { position: absolute; overflow: hidden; border: 1px solid rgb(26 26 46 / 14%); border-radius: 12px; background: var(--cream); box-shadow: 0 14px 32px rgb(26 26 46 / 13%); user-select: none; }
.canvas-card.selected { outline: 3px solid var(--blue); outline-offset: 3px; }
.card-toolbar { display: flex; height: 30px; align-items: center; justify-content: space-between; padding: 0 8px; background: rgb(43 127 216 / 8%); cursor: grab; }
.card-toolbar button { border: 0; color: var(--red); background: transparent; cursor: pointer; }
.card-body { height: calc(100% - 30px); overflow: auto; padding: 18px; }
.card-body h3 { margin: 0 0 12px; font: 700 24px 'Fraunces', serif; }
.card-body blockquote { margin: 0 0 14px; font: italic 700 25px 'Fraunces', serif; }
.editable { min-height: 1em; }
.image-zone { display: grid; min-height: 150px; place-items: center; overflow: hidden; border: 2px dashed rgb(43 127 216 / 34%); border-radius: 8px; }
.image-zone img { width: 100%; height: 100%; object-fit: cover; }
.card-sticky { background: var(--yellow); transform: rotate(-2deg); }
.card-dark { color: #fefcf6; background: var(--dark); }
.resize-handle { position: absolute; right: 0; bottom: 0; width: 18px; height: 18px; cursor: nwse-resize; }
.resize-handle::after { content: ''; position: absolute; right: 4px; bottom: 4px; width: 8px; height: 8px; border-right: 2px solid var(--blue); border-bottom: 2px solid var(--blue); }

.connection { fill: none; stroke: var(--blue); stroke-width: 3; stroke-dasharray: 8 6; pointer-events: stroke; cursor: pointer; }
.connection.selected { stroke: var(--red); stroke-width: 5; }

.template-picker { position: fixed; z-index: 30; top: 54px; left: 250px; display: grid; width: 220px; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px; border: 1px solid rgb(26 26 46 / 12%); border-radius: 12px; background: var(--cream); box-shadow: 0 18px 40px rgb(26 26 46 / 16%); }
.template-picker[hidden] { display: none; }
.zoom-dock { position: fixed; z-index: 20; right: 18px; bottom: 18px; display: flex; align-items: center; gap: 6px; padding: 6px; border-radius: 10px; background: rgb(254 252 246 / 92%); box-shadow: 0 12px 30px rgb(26 26 46 / 14%); }
.zoom-dock span { min-width: 48px; text-align: center; font: 12px 'Fira Code', monospace; }
.toast { position: fixed; z-index: 40; left: 50%; bottom: 24px; transform: translateX(-50%); padding: 10px 14px; border-radius: 8px; color: #fff; background: var(--ink); }
```

- [ ] **Step 6: 运行界面测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/canvas-shell.spec.js
```

Expected: `2 passed`.

- [ ] **Step 7: 提交桌面壳和渲染层**

```powershell
git add src/canvas/render.js src/canvas/app.js src/main.js src/styles/canvas.css tests/e2e/canvas-shell.spec.js
git commit -m "feat: render infinite canvas shell"
```

## Task 6: 实现空白画布平移和指针中心缩放

**Files:**

- Create: `src/canvas/viewport-controller.js`
- Modify: `src/canvas/app.js`
- Create: `tests/e2e/viewport.spec.js`

- [ ] **Step 1: 编写视口失败测试**

Create `tests/e2e/viewport.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('pans the viewport by dragging empty canvas space', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page.mouse.move(900, 600);
  await page.mouse.down();
  await page.mouse.move(960, 640);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);
  expect(after.panX - before.panX).toBeCloseTo(60, 0);
  expect(after.panY - before.panY).toBeCloseTo(40, 0);
});

test('zooms around the pointer and updates the zoom label', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page.mouse.move(800, 420);
  await page.mouse.wheel(0, -220);
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);
  expect(after.zoom).toBeGreaterThan(before.zoom);
  expect(after.panX).not.toBe(before.panX);
  await expect(page.locator('[data-zoom-label]')).toHaveText(`${Math.round(after.zoom * 100)}%`);
});

test('supports zoom buttons and fit to view', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '放大' }).click();
  const zoomed = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(zoomed).toBeGreaterThan(0.85);
  await page.getByRole('button', { name: '适应视图' }).click();
  const fitted = await page.evaluate(() => window.__canvasApp.getState().viewport.zoom);
  expect(fitted).toBeGreaterThanOrEqual(0.15);
  expect(fitted).toBeLessThanOrEqual(1);
});
```

- [ ] **Step 2: 运行视口测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/viewport.spec.js
```

Expected: FAIL because the viewport has no pointer or wheel controller.

- [ ] **Step 3: 实现视口控制器**

Create `src/canvas/viewport-controller.js`:

```js
import { fitViewport, zoomAtPoint } from './geometry.js';

export function bindViewportController(elements, api) {
  let gesture = null;

  elements.viewport.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || event.target.closest('.canvas-card, .connection')) return;
    elements.viewport.setPointerCapture(event.pointerId);
    const viewport = api.getWorkspace().viewport;
    gesture = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      before: structuredClone(viewport),
    };
  });

  elements.viewport.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    api.updateViewport({
      ...gesture.before,
      panX: gesture.before.panX + event.clientX - gesture.startX,
      panY: gesture.before.panY + event.clientY - gesture.startY,
    });
  });

  const finish = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    api.commitViewport(gesture.before, api.getWorkspace().viewport);
    gesture = null;
  };

  elements.viewport.addEventListener('pointerup', finish);
  elements.viewport.addEventListener('pointercancel', finish);
  window.addEventListener('blur', () => {
    gesture = null;
  });

  elements.viewport.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      const rect = elements.viewport.getBoundingClientRect();
      const pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const before = api.getWorkspace().viewport;
      const factor = event.deltaY < 0 ? 1.08 : 0.92;
      const after = zoomAtPoint(before, pointer, before.zoom * factor);
      api.updateViewport(after);
      api.commitViewport(before, after);
    },
    { passive: false },
  );

  document.querySelector('[data-action="zoom-in"]').addEventListener('click', () => {
    const rect = elements.viewport.getBoundingClientRect();
    const before = api.getWorkspace().viewport;
    const after = zoomAtPoint(before, { x: rect.width / 2, y: rect.height / 2 }, before.zoom * 1.15);
    api.updateViewport(after);
    api.commitViewport(before, after);
  });

  document.querySelector('[data-action="zoom-out"]').addEventListener('click', () => {
    const rect = elements.viewport.getBoundingClientRect();
    const before = api.getWorkspace().viewport;
    const after = zoomAtPoint(before, { x: rect.width / 2, y: rect.height / 2 }, before.zoom / 1.15);
    api.updateViewport(after);
    api.commitViewport(before, after);
  });

  document.querySelector('[data-action="zoom-fit"]').addEventListener('click', () => {
    const rect = elements.viewport.getBoundingClientRect();
    const before = api.getWorkspace().viewport;
    const visibleCards = api.getWorkspace().cards.filter((card) => !card.hidden);
    const after = fitViewport(visibleCards, { width: rect.width, height: rect.height });
    api.updateViewport(after);
    api.commitViewport(before, after);
  });
}
```

- [ ] **Step 4: 集成视口状态更新**

Replace `src/canvas/app.js` with:

```js
import { createSeedWorkspace } from './state.js';
import { applyViewport, renderShell, renderWorkspace } from './render.js';
import { bindViewportController } from './viewport-controller.js';

export function createCanvasApp(root) {
  const elements = renderShell(root);
  let workspace = createSeedWorkspace();
  let selection = null;
  renderWorkspace(elements, workspace, selection);

  const api = {
    getWorkspace: () => workspace,
    getState: () => structuredClone(workspace),
    getSelection: () => structuredClone(selection),
    updateViewport(viewport) {
      workspace = { ...workspace, viewport: structuredClone(viewport) };
      applyViewport(elements, workspace.viewport);
    },
    commitViewport() {
      // Viewport history is intentionally not added to Ctrl+Z history.
    },
    replaceState(next) {
      workspace = structuredClone(next);
      renderWorkspace(elements, workspace, selection);
    },
  };

  root.querySelector('[data-action="add-card"]').addEventListener('click', () => {
    elements.templatePicker.hidden = !elements.templatePicker.hidden;
  });

  bindViewportController(elements, api);
  if (import.meta.env.DEV) window.__canvasApp = api;
  return api;
}
```

- [ ] **Step 5: 运行视口测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/viewport.spec.js
```

Expected: `3 passed`.

- [ ] **Step 6: 提交视口控制器**

```powershell
git add src/canvas/viewport-controller.js src/canvas/app.js tests/e2e/viewport.spec.js
git commit -m "feat: add canvas pan and zoom"
```

## Task 7: 实现卡片新建、选择、置顶、拖拽和删除

**Files:**

- Create: `src/canvas/card-controller.js`
- Modify: `src/canvas/app.js`
- Create: `tests/e2e/cards.spec.js`

- [ ] **Step 1: 编写卡片创建和拖拽失败测试**

Create `tests/e2e/cards.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('creates a selected card at the viewport center', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '新建卡片' }).click();
  await page.locator('[data-template-type="basic"]').click();
  await expect(page.locator('.canvas-card')).toHaveCount(3);
  const selection = await page.evaluate(() => window.__canvasApp.getSelection());
  expect(selection.type).toBe('card');
  const created = await page.evaluate(() => {
    const state = window.__canvasApp.getState();
    return state.cards.find((card) => card.id === window.__canvasApp.getSelection().id);
  });
  expect(created.type).toBe('basic');
});

test('drags a card in world coordinates and raises its z-index', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('[data-card-id="card-welcome"]');
  const grip = card.locator('.card-toolbar');
  const before = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  const box = await grip.boundingBox();
  await page.mouse.move(box.x + 30, box.y + 15);
  await page.mouse.down();
  await page.mouse.move(box.x + 110, box.y + 65);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  expect(after.x).toBeGreaterThan(before.x);
  expect(after.y).toBeGreaterThan(before.y);
  const highest = await page.evaluate(() => Math.max(...window.__canvasApp.getState().cards.map((item) => item.zIndex)));
  expect(after.zIndex).toBe(highest);
});

test('deletes a card after confirmation', async ({ page }) => {
  await page.goto('/');
  page.on('dialog', (dialog) => dialog.accept());
  await page.locator('[data-card-id="card-welcome"] [data-delete-card]').click();
  await expect(page.locator('[data-card-id="card-welcome"]')).toHaveCount(0);
});
```

- [ ] **Step 2: 运行卡片测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/cards.spec.js
```

Expected: FAIL because templates do not create cards and cards are not draggable or deletable.

- [ ] **Step 3: 实现卡片控制器**

Create `src/canvas/card-controller.js`:

```js
import { screenToWorld } from './geometry.js';
import { nextZIndex, removeCard, upsertCard } from './state.js';
import { createCardFromTemplate } from './templates.js';

export function bindCardController(root, elements, api) {
  let drag = null;

  elements.templatePicker.addEventListener('click', (event) => {
    const button = event.target.closest('[data-template-type]');
    if (!button) return;
    const rect = elements.viewport.getBoundingClientRect();
    const workspace = api.getWorkspace();
    const center = screenToWorld({ x: rect.width / 2, y: rect.height / 2 }, workspace.viewport);
    const card = createCardFromTemplate(button.dataset.templateType, center);
    card.zIndex = nextZIndex(workspace);
    api.commitWorkspace(upsertCard(workspace, card), {
      entity: 'card',
      id: card.id,
      before: null,
      after: card,
    });
    api.setSelection({ type: 'card', id: card.id });
    elements.templatePicker.hidden = true;
  });

  elements.cardsLayer.addEventListener('pointerdown', (event) => {
    if (api.getInteractionMode() === 'connecting') return;
    if (event.target.closest('[data-delete-card], [data-resize-handle], .editable, [data-image-zone]')) return;
    const cardElement = event.target.closest('.canvas-card');
    if (!cardElement || event.button !== 0) return;
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === cardElement.dataset.cardId);
    const raised = { ...card, zIndex: nextZIndex(workspace) };
    api.previewCard(raised);
    api.setSelection({ type: 'card', id: raised.id }, false);
    cardElement.setPointerCapture(event.pointerId);
    drag = {
      pointerId: event.pointerId,
      before: structuredClone(card),
      startX: event.clientX,
      startY: event.clientY,
    };
  });

  elements.cardsLayer.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const zoom = api.getWorkspace().viewport.zoom;
    api.previewCard({
      ...api.getWorkspace().cards.find((card) => card.id === drag.before.id),
      x: drag.before.x + (event.clientX - drag.startX) / zoom,
      y: drag.before.y + (event.clientY - drag.startY) / zoom,
    });
  });

  const finishDrag = (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const after = api.getWorkspace().cards.find((card) => card.id === drag.before.id);
    api.finishPreview({ entity: 'card', id: after.id, before: drag.before, after });
    drag = null;
  };

  elements.cardsLayer.addEventListener('pointerup', finishDrag);
  elements.cardsLayer.addEventListener('pointercancel', finishDrag);

  elements.cardsLayer.addEventListener('click', (event) => {
    const deleteButton = event.target.closest('[data-delete-card]');
    if (!deleteButton) return;
    const cardElement = deleteButton.closest('.canvas-card');
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === cardElement.dataset.cardId);
    if (!window.confirm('确认删除这张卡片？')) return;
    const relatedConnectionsBefore = workspace.connections.filter(
      (connection) => connection.from === card.id || connection.to === card.id,
    );
    api.commitWorkspace(removeCard(workspace, card.id), {
      entity: 'card',
      id: card.id,
      before: card,
      after: null,
      relatedConnectionsBefore,
    });
    api.setSelection(null);
  });
}
```

- [ ] **Step 4: 扩展应用状态 API 并接入历史栈**

Replace `src/canvas/app.js` with:

```js
import { createHistory } from './history.js';
import { createSeedWorkspace, upsertCard } from './state.js';
import {
  applyViewport,
  renderConnections,
  renderLayers,
  renderShell,
  renderWorkspace,
} from './render.js';
import { bindViewportController } from './viewport-controller.js';
import { bindCardController } from './card-controller.js';

export function createCanvasApp(root) {
  const elements = renderShell(root);
  const history = createHistory(50);
  let workspace = createSeedWorkspace();
  let selection = null;
  let interactionMode = 'idle';
  renderWorkspace(elements, workspace, selection);

  function updateUndoButton() {
    const button = root.querySelector('[data-action="undo"]');
    button.disabled = history.size() === 0;
  }

  const api = {
    getWorkspace: () => workspace,
    getState: () => structuredClone(workspace),
    getSelection: () => (selection ? structuredClone(selection) : null),
    getInteractionMode: () => interactionMode,
    setInteractionMode(mode) {
      interactionMode = mode;
    },
    showToast(message) {
      elements.toast.textContent = message;
      elements.toast.hidden = false;
      window.setTimeout(() => {
        elements.toast.hidden = true;
      }, 2400);
    },
    setSelection(next, rerender = true) {
      selection = next ? structuredClone(next) : null;
      if (rerender) {
        renderWorkspace(elements, workspace, selection);
        return;
      }
      elements.cardsLayer.querySelectorAll('.canvas-card').forEach((element) => {
        element.classList.toggle(
          'selected',
          selection?.type === 'card' && element.dataset.cardId === selection.id,
        );
      });
      renderConnections(elements, workspace, selection?.type === 'connection' ? selection.id : null);
      renderLayers(elements, workspace, selection?.type === 'card' ? selection.id : null);
    },
    updateViewport(viewport) {
      workspace = { ...workspace, viewport: structuredClone(viewport) };
      applyViewport(elements, workspace.viewport);
    },
    commitViewport() {},
    previewCard(card) {
      workspace = upsertCard(workspace, card);
      const element = elements.cardsLayer.querySelector(`[data-card-id="${card.id}"]`);
      if (element) {
        element.style.left = `${card.x}px`;
        element.style.top = `${card.y}px`;
        element.style.zIndex = String(card.zIndex);
      }
      renderConnections(elements, workspace, selection?.type === 'connection' ? selection.id : null);
    },
    finishPreview(command) {
      history.push(command);
      renderLayers(elements, workspace, selection?.type === 'card' ? selection.id : null);
      updateUndoButton();
    },
    commitWorkspace(next, command) {
      workspace = structuredClone(next);
      history.push(command);
      renderWorkspace(elements, workspace, selection);
      updateUndoButton();
    },
    replaceState(next) {
      workspace = structuredClone(next);
      renderWorkspace(elements, workspace, selection);
    },
  };

  root.querySelector('[data-action="add-card"]').addEventListener('click', () => {
    elements.templatePicker.hidden = !elements.templatePicker.hidden;
  });

  bindViewportController(elements, api);
  bindCardController(root, elements, api);
  updateUndoButton();
  if (import.meta.env.DEV) window.__canvasApp = api;
  return api;
}
```

- [ ] **Step 5: 运行卡片测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/cards.spec.js
```

Expected: `3 passed`.

- [ ] **Step 6: 提交卡片基础交互**

```powershell
git add src/canvas/card-controller.js src/canvas/app.js tests/e2e/cards.spec.js
git commit -m "feat: add card creation and dragging"
```

## Task 8: 实现文字编辑、尺寸调整、图层显隐与图片上传

**Files:**

- Create: `src/canvas/image-utils.js`
- Modify: `src/canvas/card-controller.js`
- Modify: `src/canvas/render.js`
- Modify: `src/canvas/app.js`
- Create: `tests/fixtures/sample-image.svg`
- Extend: `tests/e2e/cards.spec.js`

- [ ] **Step 1: 增加编辑、缩放、显隐和上传失败测试**

Append to `tests/e2e/cards.spec.js`:

```js
test('edits card text without dragging the card', async ({ page }) => {
  await page.goto('/');
  const title = page.locator('[data-card-id="card-welcome"] [data-field="title"]');
  const before = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  await title.dblclick();
  await title.fill('修改后的标题');
  await page.locator('.toolbar').click();
  const after = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  expect(after.content.title).toBe('修改后的标题');
  expect(after.x).toBe(before.x);
  expect(after.y).toBe(before.y);
});

test('resizes a card with the resize handle', async ({ page }) => {
  await page.goto('/');
  const handle = page.locator('[data-card-id="card-welcome"] [data-resize-handle]');
  const box = await handle.boundingBox();
  const before = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  await page.mouse.move(box.x + 6, box.y + 6);
  await page.mouse.down();
  await page.mouse.move(box.x + 86, box.y + 56);
  await page.mouse.up();
  const after = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  expect(after.width).toBeGreaterThan(before.width);
  expect(after.height).toBeGreaterThan(before.height);
});

test('hides and reveals a card from the layer panel', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('[data-layer-card-id="card-welcome"]');
  await row.locator('[data-layer-visibility]').click();
  await expect(page.locator('[data-card-id="card-welcome"]')).toBeHidden();
  await row.locator('[data-layer-visibility]').click();
  await expect(page.locator('[data-card-id="card-welcome"]')).toBeVisible();
});

test('uploads a local image into an image card', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '新建卡片' }).click();
  await page.locator('[data-template-type="image"]').click();
  const selectedId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  await page.locator(`[data-card-id="${selectedId}"] [data-image-zone]`).click();
  await page.locator('[data-image-input]').setInputFiles('tests/fixtures/sample-image.svg');
  await expect(page.locator(`[data-card-id="${selectedId}"] [data-image-zone] img`)).toBeVisible();
  const dataUrl = await page.evaluate((id) => window.__canvasApp.getState().cards.find((item) => item.id === id).content.imageDataUrl, selectedId);
  expect(dataUrl.startsWith('data:image/')).toBe(true);
});

test('accepts an image dropped onto an image card', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '新建卡片' }).click();
  await page.locator('[data-template-type="image"]').click();
  const selectedId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  await page.locator(`[data-card-id="${selectedId}"] [data-image-zone]`).evaluate((zone) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20" fill="#2B7FD8"/></svg>';
    const file = new File([svg], 'drop.svg', { type: 'image/svg+xml' });
    const transfer = new DataTransfer();
    transfer.items.add(file);
    zone.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
  });
  await expect(page.locator(`[data-card-id="${selectedId}"] [data-image-zone] img`)).toBeVisible();
});
```

- [ ] **Step 2: 创建图片测试素材**

Create `tests/fixtures/sample-image.svg`:

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">
  <rect width="320" height="180" fill="#2B7FD8"/>
  <circle cx="90" cy="90" r="52" fill="#F4D758"/>
  <text x="165" y="100" fill="#FEFCF6" font-family="sans-serif" font-size="28">Canvas</text>
</svg>
```

- [ ] **Step 3: 运行扩展卡片测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/cards.spec.js
```

Expected: the original three tests pass and the five new tests fail.

- [ ] **Step 4: 渲染共享图片文件输入**

Add the hidden input before the closing `</main>` in `renderShell`:

```html
<input type="file" accept="image/*" data-image-input hidden />
```

Add to the returned elements object:

```js
imageInput: root.querySelector('[data-image-input]'),
```

- [ ] **Step 5: 实现浏览器内图片压缩**

Create `src/canvas/image-utils.js`:

```js
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result), { once: true });
    reader.addEventListener('error', () => reject(new Error('Image encoding failed')), { once: true });
    reader.readAsDataURL(blob);
  });
}

export async function compressImageFile(file, { maxEdge = 1600, quality = 0.82 } = {}) {
  if (!file.type.startsWith('image/')) throw new Error('Unsupported image type');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
  if (!blob) throw new Error('Image compression failed');
  return blobToDataUrl(blob);
}
```

- [ ] **Step 6: 扩展卡片控制器**

Add this import to `src/canvas/card-controller.js`:

```js
import { compressImageFile } from './image-utils.js';
```

Append these bindings inside `bindCardController` in `src/canvas/card-controller.js`, before its closing brace:

```js
  let resize = null;
  let editing = null;

  elements.cardsLayer.addEventListener('dblclick', (event) => {
    const field = event.target.closest('.editable');
    if (!field) return;
    const cardElement = field.closest('.canvas-card');
    const card = api.getWorkspace().cards.find((item) => item.id === cardElement.dataset.cardId);
    editing = { before: structuredClone(card), field: field.dataset.field };
    field.contentEditable = 'true';
    field.focus();
    api.setInteractionMode('editing-text');
  });

  elements.cardsLayer.addEventListener('focusout', (event) => {
    const field = event.target.closest('.editable');
    if (!field || !editing) return;
    const current = api.getWorkspace().cards.find((item) => item.id === editing.before.id);
    const after = {
      ...current,
      content: { ...current.content, [editing.field]: field.textContent },
    };
    field.contentEditable = 'false';
    api.previewCard(after);
    api.finishPreview({ entity: 'card', id: after.id, before: editing.before, after });
    api.setInteractionMode('idle');
    editing = null;
  });

  elements.cardsLayer.addEventListener('pointerdown', (event) => {
    const handle = event.target.closest('[data-resize-handle]');
    if (!handle || event.button !== 0) return;
    event.stopPropagation();
    const cardElement = handle.closest('.canvas-card');
    const card = api.getWorkspace().cards.find((item) => item.id === cardElement.dataset.cardId);
    handle.setPointerCapture(event.pointerId);
    resize = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      before: structuredClone(card),
    };
  });

  elements.cardsLayer.addEventListener('pointermove', (event) => {
    if (!resize || event.pointerId !== resize.pointerId) return;
    const zoom = api.getWorkspace().viewport.zoom;
    api.previewCard({
      ...api.getWorkspace().cards.find((card) => card.id === resize.before.id),
      width: Math.max(180, resize.before.width + (event.clientX - resize.startX) / zoom),
      height: Math.max(120, resize.before.height + (event.clientY - resize.startY) / zoom),
    });
  });

  const finishResize = (event) => {
    if (!resize || event.pointerId !== resize.pointerId) return;
    const after = api.getWorkspace().cards.find((card) => card.id === resize.before.id);
    api.finishPreview({ entity: 'card', id: after.id, before: resize.before, after });
    resize = null;
  };

  elements.cardsLayer.addEventListener('pointerup', finishResize);
  elements.cardsLayer.addEventListener('pointercancel', finishResize);

  elements.layerList.addEventListener('click', (event) => {
    const row = event.target.closest('[data-layer-card-id]');
    if (!row) return;
    const card = api.getWorkspace().cards.find((item) => item.id === row.dataset.layerCardId);
    if (event.target.closest('[data-layer-visibility]')) {
      const after = { ...card, hidden: !card.hidden };
      api.commitWorkspace(upsertCard(api.getWorkspace(), after), {
        entity: 'card', id: card.id, before: card, after,
      });
      return;
    }
    if (event.target.closest('[data-layer-delete]')) {
      if (!window.confirm('确认删除这张卡片？')) return;
      const relatedConnectionsBefore = api.getWorkspace().connections.filter(
        (connection) => connection.from === card.id || connection.to === card.id,
      );
      api.commitWorkspace(removeCard(api.getWorkspace(), card.id), {
        entity: 'card', id: card.id, before: card, after: null, relatedConnectionsBefore,
      });
      api.setSelection(null);
      return;
    }
    if (event.target.closest('[data-layer-focus]')) {
      api.setSelection({ type: 'card', id: card.id });
    }
  });

  let activeImageCardId = null;

  async function applyImageFile(cardId, file) {
    const card = api.getWorkspace().cards.find((item) => item.id === cardId);
    try {
      const imageDataUrl = await compressImageFile(file);
      const after = { ...card, content: { ...card.content, imageDataUrl } };
      api.commitWorkspace(upsertCard(api.getWorkspace(), after), {
        entity: 'card', id: card.id, before: card, after,
      });
    } catch (error) {
      api.showToast(error.message);
    }
  }

  elements.cardsLayer.addEventListener('click', (event) => {
    const zone = event.target.closest('[data-image-zone]');
    if (!zone) return;
    activeImageCardId = zone.closest('.canvas-card').dataset.cardId;
    elements.imageInput.click();
  });

  elements.imageInput.addEventListener('change', async () => {
    const file = elements.imageInput.files?.[0];
    if (!file || !activeImageCardId) return;
    try {
      await applyImageFile(activeImageCardId, file);
    } finally {
      elements.imageInput.value = '';
      activeImageCardId = null;
    }
  });

  elements.cardsLayer.addEventListener('dragover', (event) => {
    if (event.target.closest('[data-image-zone]')) event.preventDefault();
  });

  elements.cardsLayer.addEventListener('drop', async (event) => {
    const zone = event.target.closest('[data-image-zone]');
    if (!zone) return;
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    const cardId = zone.closest('.canvas-card').dataset.cardId;
    await applyImageFile(cardId, file);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && editing) document.activeElement?.blur();
  });

  window.addEventListener('blur', () => {
    if (drag) {
      const after = api.getWorkspace().cards.find((card) => card.id === drag.before.id);
      api.finishPreview({ entity: 'card', id: after.id, before: drag.before, after });
      drag = null;
    }
    if (resize) {
      const after = api.getWorkspace().cards.find((card) => card.id === resize.before.id);
      api.finishPreview({ entity: 'card', id: after.id, before: resize.before, after });
      resize = null;
    }
    if (editing) document.activeElement?.blur();
  });
```

Also extend `previewCard` in `src/canvas/app.js` so it updates card size:

```js
element.style.width = `${card.width}px`;
element.style.height = `${card.height}px`;
```

- [ ] **Step 7: 运行扩展卡片测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/cards.spec.js
```

Expected: `8 passed`.

- [ ] **Step 8: 提交完整卡片编辑能力**

```powershell
git add src/canvas/image-utils.js src/canvas/card-controller.js src/canvas/render.js src/canvas/app.js tests/fixtures/sample-image.svg tests/e2e/cards.spec.js
git commit -m "feat: add card editing resize and images"
```

## Task 9: 实现卡片连线、选择和删除

**Files:**

- Create: `src/canvas/connection-controller.js`
- Modify: `src/canvas/app.js`
- Create: `tests/e2e/connections.spec.js`

- [ ] **Step 1: 编写连线失败测试**

Create `tests/e2e/connections.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('connects two cards and keeps the path attached after movement', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '新建卡片' }).click();
  await page.locator('[data-template-type="basic"]').click();
  const createdCardId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  await page.getByRole('button', { name: '连线模式' }).click();
  const first = page.locator('[data-card-id="card-quote"]');
  const second = page.locator(`[data-card-id="${createdCardId}"]`);
  const firstBox = await first.boundingBox();
  const secondBox = await second.boundingBox();
  await page.mouse.move(firstBox.x + firstBox.width / 2, firstBox.y + firstBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(secondBox.x + secondBox.width / 2, secondBox.y + secondBox.height / 2);
  await page.mouse.up();
  await expect(page.locator('.connection')).toHaveCount(2);
  const createdId = await page.evaluate(() => window.__canvasApp.getState().connections.at(-1).id);
  const beforePath = await page.locator(`[data-connection-id="${createdId}"]`).getAttribute('d');
  const grip = second.locator('.card-toolbar');
  const gripBox = await grip.boundingBox();
  await page.mouse.move(gripBox.x + 20, gripBox.y + 12);
  await page.mouse.down();
  await page.mouse.move(gripBox.x + 100, gripBox.y + 70);
  await page.mouse.up();
  const afterPath = await page.locator(`[data-connection-id="${createdId}"]`).getAttribute('d');
  expect(afterPath).not.toBe(beforePath);
});

test('selects and deletes a connection', async ({ page }) => {
  await page.goto('/');
  const path = page.locator('[data-connection-id="connection-welcome"]');
  await path.click({ force: true });
  await page.keyboard.press('Delete');
  await expect(path).toHaveCount(0);
});
```

- [ ] **Step 2: 运行连线测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/connections.spec.js
```

Expected: FAIL because connect mode does not create or select connections.

- [ ] **Step 3: 实现连线控制器**

Create `src/canvas/connection-controller.js`:

```js
import { cardCenter, cardEdgePoint, screenToWorld } from './geometry.js';

function removeConnection(workspace, id) {
  return { ...workspace, connections: workspace.connections.filter((item) => item.id !== id) };
}

export function bindConnectionController(root, elements, api) {
  let sourceId = null;
  let temporaryPath = null;

  function abortConnection() {
    sourceId = null;
    temporaryPath?.remove();
    temporaryPath = null;
  }

  root.querySelector('[data-action="connect"]').addEventListener('click', () => {
    const active = api.getInteractionMode() === 'connecting';
    api.setInteractionMode(active ? 'idle' : 'connecting');
    root.querySelector('[data-action="connect"]').classList.toggle('active', !active);
  });

  elements.cardsLayer.addEventListener(
    'pointerdown',
    (event) => {
      if (api.getInteractionMode() !== 'connecting') return;
      const cardElement = event.target.closest('.canvas-card');
      if (!cardElement) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      sourceId = cardElement.dataset.cardId;
      temporaryPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      temporaryPath.classList.add('connection', 'temporary');
      elements.connectionsSvg.appendChild(temporaryPath);
    },
    true,
  );

  window.addEventListener('pointermove', (event) => {
    if (!sourceId || !temporaryPath) return;
    const workspace = api.getWorkspace();
    const source = workspace.cards.find((card) => card.id === sourceId);
    const rect = elements.viewport.getBoundingClientRect();
    const pointer = screenToWorld(
      { x: event.clientX - rect.left, y: event.clientY - rect.top },
      workspace.viewport,
    );
    const start = cardEdgePoint(source, pointer);
    const center = cardCenter(source);
    const controlX = start.x + Math.sign(pointer.x - center.x || 1) * 80;
    temporaryPath.setAttribute('d', `M ${start.x} ${start.y} C ${controlX} ${start.y}, ${pointer.x} ${pointer.y}, ${pointer.x} ${pointer.y}`);
  });

  window.addEventListener('pointerup', (event) => {
    if (!sourceId) return;
    temporaryPath?.remove();
    temporaryPath = null;
    const targetElement = event.target.closest?.('.canvas-card');
    const targetId = targetElement?.dataset.cardId;
    const workspace = api.getWorkspace();
    const duplicate = workspace.connections.some(
      (item) =>
        (item.from === sourceId && item.to === targetId) ||
        (item.from === targetId && item.to === sourceId),
    );
    if (targetId && targetId !== sourceId && !duplicate) {
      const connection = {
        id: `connection-${crypto.randomUUID()}`,
        from: sourceId,
        to: targetId,
        color: 'blue',
      };
      api.commitWorkspace(
        { ...workspace, connections: [...workspace.connections, connection] },
        { entity: 'connection', id: connection.id, before: null, after: connection },
      );
      api.setSelection({ type: 'connection', id: connection.id });
    }
    sourceId = null;
  });

  window.addEventListener('pointercancel', abortConnection);
  window.addEventListener('blur', abortConnection);

  elements.connectionsSvg.addEventListener('click', (event) => {
    const path = event.target.closest('[data-connection-id]');
    if (path) api.setSelection({ type: 'connection', id: path.dataset.connectionId });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      abortConnection();
      api.setInteractionMode('idle');
      root.querySelector('[data-action="connect"]').classList.remove('active');
      return;
    }
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (document.activeElement?.isContentEditable) return;
    const selection = api.getSelection();
    if (selection?.type !== 'connection') return;
    const workspace = api.getWorkspace();
    const connection = workspace.connections.find((item) => item.id === selection.id);
    if (!connection) return;
    api.commitWorkspace(removeConnection(workspace, connection.id), {
      entity: 'connection', id: connection.id, before: connection, after: null,
    });
    api.setSelection(null);
  });
}
```

- [ ] **Step 4: 集成连线控制器**

In `src/canvas/app.js`, add:

```js
import { bindConnectionController } from './connection-controller.js';
```

After `bindCardController(root, elements, api);`, add:

```js
bindConnectionController(root, elements, api);
```

- [ ] **Step 5: 运行连线测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/connections.spec.js
```

Expected: `2 passed`.

- [ ] **Step 6: 提交连线交互**

```powershell
git add src/canvas/connection-controller.js src/canvas/app.js tests/e2e/connections.spec.js
git commit -m "feat: add svg card connections"
```

## Task 10: 实现小地图、图层定位和图层重命名

**Files:**

- Create: `src/canvas/minimap.js`
- Modify: `src/canvas/app.js`
- Modify: `src/canvas/card-controller.js`
- Create: `tests/e2e/minimap.spec.js`

- [ ] **Step 1: 编写小地图和图层定位失败测试**

Create `tests/e2e/minimap.spec.js`:

```js
import { expect, test } from '@playwright/test';

test('centers a card when its layer name is clicked', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  await page.locator('[data-layer-card-id="card-quote"] [data-layer-focus]').click();
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);
  expect(after).not.toEqual(before);
  await expect(page.locator('[data-card-id="card-quote"]')).toHaveClass(/selected/);
});

test('renames a layer and persists the name in card state', async ({ page }) => {
  await page.goto('/');
  const name = page.locator('[data-layer-card-id="card-welcome"] [data-layer-name]');
  await name.dblclick();
  await name.fill('学习入口');
  await name.press('Enter');
  const layerName = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome').layerName);
  expect(layerName).toBe('学习入口');
});

test('navigates by clicking the minimap', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => window.__canvasApp.getState().viewport);
  const minimap = page.getByTestId('minimap');
  await minimap.click({ position: { x: 24, y: 24 } });
  const after = await page.evaluate(() => window.__canvasApp.getState().viewport);
  expect(after.panX).not.toBe(before.panX);
  expect(after.panY).not.toBe(before.panY);
});
```

- [ ] **Step 2: 运行小地图测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/minimap.spec.js
```

Expected: FAIL because the minimap has no dots or navigation behavior and layer names are not editable.

- [ ] **Step 3: 实现小地图渲染与坐标映射**

Create `src/canvas/minimap.js`:

```js
function boundsForCards(cards) {
  if (cards.length === 0) return { left: -500, top: -400, width: 1000, height: 800 };
  const padding = 300;
  const left = Math.min(...cards.map((card) => card.x)) - padding;
  const top = Math.min(...cards.map((card) => card.y)) - padding;
  const right = Math.max(...cards.map((card) => card.x + card.width)) + padding;
  const bottom = Math.max(...cards.map((card) => card.y + card.height)) + padding;
  return { left, top, width: right - left, height: bottom - top };
}

export function updateMinimap(elements, workspace) {
  const bounds = boundsForCards(workspace.cards);
  elements.minimap.dataset.bounds = JSON.stringify(bounds);
  const width = elements.minimap.clientWidth || 202;
  const height = elements.minimap.clientHeight || 130;
  const scaleX = width / bounds.width;
  const scaleY = height / bounds.height;

  elements.minimap.querySelectorAll('.minimap-dot').forEach((dot) => dot.remove());
  for (const card of workspace.cards) {
    if (card.hidden) continue;
    const dot = document.createElement('div');
    dot.className = 'minimap-dot';
    dot.dataset.cardId = card.id;
    dot.style.left = `${(card.x - bounds.left) * scaleX}px`;
    dot.style.top = `${(card.y - bounds.top) * scaleY}px`;
    dot.style.width = `${Math.max(4, card.width * scaleX)}px`;
    dot.style.height = `${Math.max(3, card.height * scaleY)}px`;
    elements.minimap.appendChild(dot);
  }

  const viewportWidth = elements.viewport.clientWidth / workspace.viewport.zoom;
  const viewportHeight = elements.viewport.clientHeight / workspace.viewport.zoom;
  const worldLeft = -workspace.viewport.panX / workspace.viewport.zoom;
  const worldTop = -workspace.viewport.panY / workspace.viewport.zoom;
  elements.minimapViewport.style.left = `${(worldLeft - bounds.left) * scaleX}px`;
  elements.minimapViewport.style.top = `${(worldTop - bounds.top) * scaleY}px`;
  elements.minimapViewport.style.width = `${viewportWidth * scaleX}px`;
  elements.minimapViewport.style.height = `${viewportHeight * scaleY}px`;
}

export function bindMinimap(elements, api) {
  elements.minimap.addEventListener('click', (event) => {
    const bounds = JSON.parse(elements.minimap.dataset.bounds);
    const rect = elements.minimap.getBoundingClientRect();
    const worldX = bounds.left + ((event.clientX - rect.left) / rect.width) * bounds.width;
    const worldY = bounds.top + ((event.clientY - rect.top) / rect.height) * bounds.height;
    const viewport = api.getWorkspace().viewport;
    api.updateViewport({
      ...viewport,
      panX: elements.viewport.clientWidth / 2 - worldX * viewport.zoom,
      panY: elements.viewport.clientHeight / 2 - worldY * viewport.zoom,
    });
    api.refreshMinimap();
  });
}
```

- [ ] **Step 4: 把小地图接入渲染生命周期**

In `src/styles/canvas.css`, append:

```css
.minimap-dot { position: absolute; border-radius: 2px; background: var(--yellow); pointer-events: none; }
```

In `src/canvas/app.js`, add:

```js
import { bindMinimap, updateMinimap } from './minimap.js';
```

Add this method to the `api` object:

```js
refreshMinimap() {
  updateMinimap(elements, workspace);
},
```

Call `updateMinimap(elements, workspace);` after the initial `renderWorkspace`, inside `previewCard`, inside `finishPreview`, inside `commitWorkspace`, inside `replaceState`, and inside `updateViewport`.

After the other controller bindings, add:

```js
bindMinimap(elements, api);
```

- [ ] **Step 5: 实现图层定位和重命名**

In the existing `elements.layerList` click handler in `src/canvas/card-controller.js`, replace the `[data-layer-focus]` branch with:

```js
    if (!event.target.closest('[data-layer-focus]')) return;
    const rect = elements.viewport.getBoundingClientRect();
    const viewport = api.getWorkspace().viewport;
    api.updateViewport({
      ...viewport,
      panX: rect.width / 2 - (card.x + card.width / 2) * viewport.zoom,
      panY: rect.height / 2 - (card.y + card.height / 2) * viewport.zoom,
    });
    api.setSelection({ type: 'card', id: card.id });
    api.refreshMinimap();
```

Append inside `bindCardController`:

```js
  elements.layerList.addEventListener('dblclick', (event) => {
    const name = event.target.closest('[data-layer-name]');
    if (!name) return;
    event.preventDefault();
    name.contentEditable = 'true';
    name.focus();
    const onKeyDown = (keyEvent) => {
      if (keyEvent.key === 'Enter') {
        keyEvent.preventDefault();
        name.blur();
      }
      if (keyEvent.key === 'Escape') {
        keyEvent.preventDefault();
        name.textContent = name.dataset.originalName;
        name.blur();
      }
    };
    name.dataset.originalName = name.textContent;
    const finish = () => {
      name.removeEventListener('keydown', onKeyDown);
      const row = name.closest('[data-layer-card-id]');
      const card = api.getWorkspace().cards.find((item) => item.id === row.dataset.layerCardId);
      const after = { ...card, layerName: name.textContent.trim() || card.layerName };
      name.contentEditable = 'false';
      delete name.dataset.originalName;
      if (after.layerName === card.layerName) return;
      api.commitWorkspace(upsertCard(api.getWorkspace(), after), {
        entity: 'card', id: card.id, before: card, after,
      });
    };
    name.addEventListener('blur', finish, { once: true });
    name.addEventListener('keydown', onKeyDown);
  });
```

- [ ] **Step 6: 运行小地图测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/minimap.spec.js
```

Expected: `3 passed`.

- [ ] **Step 7: 提交小地图和图层导航**

```powershell
git add src/canvas/minimap.js src/canvas/app.js src/canvas/card-controller.js src/styles/canvas.css tests/e2e/minimap.spec.js
git commit -m "feat: add canvas minimap and layer navigation"
```

## Task 11: 集成撤销、自动保存、手动保存和损坏恢复

**Files:**

- Modify: `src/canvas/app.js`
- Modify: `src/canvas/card-controller.js`
- Create: `tests/e2e/persistence.spec.js`

- [ ] **Step 1: 编写撤销与持久化失败测试**

Create `tests/e2e/persistence.spec.js`:

```js
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('undoes card deletion with Ctrl+Z', async ({ page }) => {
  page.on('dialog', (dialog) => dialog.accept());
  await page.locator('[data-card-id="card-welcome"] [data-delete-card]').click();
  await expect(page.locator('[data-card-id="card-welcome"]')).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-card-id="card-welcome"]')).toBeVisible();
});

test('undoes card movement resize edit and visibility changes', async ({ page }) => {
  const card = page.locator('[data-card-id="card-welcome"]');
  const gripBox = await card.locator('.card-toolbar').boundingBox();
  const original = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  await page.mouse.move(gripBox.x + 20, gripBox.y + 12);
  await page.mouse.down();
  await page.mouse.move(gripBox.x + 80, gripBox.y + 52);
  await page.mouse.up();
  await page.keyboard.press('Control+z');
  let current = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  expect({ x: current.x, y: current.y }).toEqual({ x: original.x, y: original.y });

  const handleBox = await card.locator('[data-resize-handle]').boundingBox();
  await page.mouse.move(handleBox.x + 5, handleBox.y + 5);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + 55, handleBox.y + 45);
  await page.mouse.up();
  await page.keyboard.press('Control+z');
  current = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  expect({ width: current.width, height: current.height }).toEqual({ width: original.width, height: original.height });

  const title = card.locator('[data-field="title"]');
  await title.dblclick();
  await title.fill('临时标题');
  await page.locator('.toolbar').click();
  await page.keyboard.press('Control+z');
  current = await page.evaluate(() => window.__canvasApp.getState().cards.find((item) => item.id === 'card-welcome'));
  expect(current.content.title).toBe(original.content.title);

  await page.locator('[data-layer-card-id="card-welcome"] [data-layer-visibility]').click();
  await page.keyboard.press('Control+z');
  await expect(card).toBeVisible();
});

test('undoes image replacement and connection deletion', async ({ page }) => {
  await page.getByRole('button', { name: '新建卡片' }).click();
  await page.locator('[data-template-type="image"]').click();
  const imageCardId = await page.evaluate(() => window.__canvasApp.getSelection().id);
  await page.locator(`[data-card-id="${imageCardId}"] [data-image-zone]`).click();
  await page.locator('[data-image-input]').setInputFiles('tests/fixtures/sample-image.svg');
  await expect(page.locator(`[data-card-id="${imageCardId}"] [data-image-zone] img`)).toBeVisible();
  await page.keyboard.press('Control+z');
  await expect(page.locator(`[data-card-id="${imageCardId}"] [data-image-zone] img`)).toHaveCount(0);

  const connection = page.locator('[data-connection-id="connection-welcome"]');
  await connection.click({ force: true });
  await page.keyboard.press('Delete');
  await expect(connection).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(page.locator('[data-connection-id="connection-welcome"]')).toBeVisible();
});

test('restores cards connections visibility and viewport after reload', async ({ page }) => {
  await page.locator('[data-layer-card-id="card-welcome"] [data-layer-visibility]').click();
  await page.mouse.move(900, 600);
  await page.mouse.down();
  await page.mouse.move(960, 640);
  await page.mouse.up();
  await page.getByRole('button', { name: '保存' }).click();
  const before = await page.evaluate(() => window.__canvasApp.getState());
  await page.reload();
  const after = await page.evaluate(() => window.__canvasApp.getState());
  expect(after.viewport).toEqual(before.viewport);
  expect(after.cards).toEqual(before.cards);
  expect(after.connections).toEqual(before.connections);
});

test('recovers from corrupt storage', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('infinite-canvas-workspace-v1', '{broken'));
  await page.reload();
  await expect(page.locator('[data-toast]')).toContainText('存档损坏');
  await expect(page.locator('.canvas-card')).toHaveCount(2);
});
```

- [ ] **Step 2: 运行持久化测试并确认失败**

Run:

```powershell
npx playwright test tests/e2e/persistence.spec.js
```

Expected: FAIL because undo controls and storage integration are not wired.

- [ ] **Step 3: 用持久化结果初始化应用并实现保存状态**

In `src/canvas/app.js`, add:

```js
import { loadWorkspace, saveWorkspace } from './persistence.js';
```

Replace the initial workspace declaration:

```js
const loaded = loadWorkspace(window.localStorage);
let workspace = loaded.workspace;
```

After the initial render, add:

```js
let saveTimer = null;

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.hidden = false;
  window.setTimeout(() => {
    elements.toast.hidden = true;
  }, 2400);
}

function persistNow() {
  window.clearTimeout(saveTimer);
  const result = saveWorkspace(window.localStorage, workspace);
  if (result.ok) {
    workspace = result.workspace;
    elements.saveStatus.textContent = '已保存';
  } else {
    elements.saveStatus.textContent = '尚未保存';
    showToast(result.error === 'quota' ? '存储空间不足，当前修改尚未保存' : '保存失败');
  }
}

function scheduleSave() {
  elements.saveStatus.textContent = '保存中…';
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(persistNow, 300);
}

if (loaded.error === 'corrupt') showToast('存档损坏，已加载默认画布');
if (loaded.error === 'unsupported') showToast('存档版本不受支持，已加载默认画布');
```

Call `scheduleSave();` at the end of `finishPreview` and `commitWorkspace`.

Bind the save button:

```js
root.querySelector('[data-action="save"]').addEventListener('click', persistNow);
```

- [ ] **Step 4: 实现撤销按钮和快捷键**

Add inside `createCanvasApp`:

```js
function undo() {
  const next = history.undo(workspace);
  if (next === workspace) return;
  workspace = next;
  selection = null;
  renderWorkspace(elements, workspace, selection);
  updateMinimap(elements, workspace);
  updateUndoButton();
  scheduleSave();
}

root.querySelector('[data-action="undo"]').addEventListener('click', undo);
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
    if (document.activeElement?.isContentEditable) return;
    event.preventDefault();
    undo();
  }
});
```

- [ ] **Step 5: 实现选中卡片的 Delete 快捷键**

Append inside `bindCardController`:

```js
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (document.activeElement?.isContentEditable) return;
    const selection = api.getSelection();
    if (selection?.type !== 'card') return;
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === selection.id);
    if (!card || !window.confirm('确认删除这张卡片？')) return;
    const relatedConnectionsBefore = workspace.connections.filter(
      (connection) => connection.from === card.id || connection.to === card.id,
    );
    api.commitWorkspace(removeCard(workspace, card.id), {
      entity: 'card', id: card.id, before: card, after: null, relatedConnectionsBefore,
    });
    api.setSelection(null);
  });
```

- [ ] **Step 6: 运行撤销和持久化测试并确认通过**

Run:

```powershell
npx playwright test tests/e2e/persistence.spec.js
```

Expected: `5 passed`.

- [ ] **Step 7: 运行全部单元和 E2E 测试**

Run:

```powershell
npm test
npm run test:e2e
```

Expected: every unit and E2E test passes with zero failures.

- [ ] **Step 8: 提交撤销和完整保存**

```powershell
git add src/canvas/app.js src/canvas/card-controller.js tests/e2e/persistence.spec.js
git commit -m "feat: add canvas undo and workspace persistence"
```

## Task 12: 完成桌面视觉回归、性能检查和交付文档

**Files:**

- Create: `tests/visual/canvas.visual.spec.js`
- Modify: `src/styles/canvas.css`
- Create: `README.md`

- [ ] **Step 1: 编写三个桌面视口的视觉测试**

Create `tests/visual/canvas.visual.spec.js`:

```js
import { expect, test } from '@playwright/test';

const viewports = [
  { name: '1024x720', width: 1024, height: 720 },
  { name: '1280x720', width: 1280, height: 720 },
  { name: '1440x900', width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`canvas default ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`canvas-default-${viewport.name}.png`, {
      animations: 'disabled',
      maxDiffPixelRatio: 0.005,
    });
  });
}

test('template picker visual state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  await page.getByRole('button', { name: '新建卡片' }).click();
  await page.evaluate(() => document.fonts.ready);
  await expect(page).toHaveScreenshot('canvas-template-picker-1280x720.png', {
    animations: 'disabled',
    maxDiffPixelRatio: 0.005,
  });
});
```

- [ ] **Step 2: 补充 1024px 桌面适配和 reduced-motion**

Append to `src/styles/canvas.css`:

```css
@media (max-width: 1100px) {
  .canvas-app { grid-template-columns: 200px 1fr; }
  .template-picker { left: 214px; }
  .toolbar { padding-inline: 10px; }
  .toolbar button { padding-inline: 8px; }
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

- [ ] **Step 3: 建立并验证视觉基线**

Run once to create the approved local baselines:

```powershell
npm run test:visual -- --update-snapshots
```

Expected: four screenshot baselines are created under `tests/visual/canvas.visual.spec.js-snapshots/`.

Then run:

```powershell
npm run test:visual
```

Expected: `4 passed` with zero screenshot differences above `0.005`.

- [ ] **Step 4: 执行 30 卡片、40 连线的性能检查**

Run the local site:

```powershell
npm run dev
```

In Chrome DevTools Performance:

1. Create cards until the workspace contains 30 cards.
2. Create connections until the workspace contains 40 connections.
3. Record 10 seconds while dragging a connected card, zooming twice, and panning the viewport.
4. Confirm no single interaction task exceeds 100ms.
5. Confirm pointer movement does not trigger a full cards-layer rebuild.
6. Confirm the dragged card and connected paths remain visually attached.

Expected: no visible input lag, no long task above 100ms during the recorded gestures, and no repeated full-workspace DOM replacement during pointer movement.

- [ ] **Step 5: 创建运行与学习说明**

Create `README.md`:

````markdown
# Infinite Canvas Learning Lab

一个使用 Vanilla JavaScript、DOM、CSS Transform 和 SVG 从零实现的无限画布学习项目。

## Run

```powershell
npm install
npm run dev
```

## Verify

```powershell
npm test
npm run test:e2e
npm run test:visual
npm run build
```

## Architecture

- `state.js`: versioned serializable workspace.
- `geometry.js`: coordinate conversion and connection curves.
- `history.js`: bounded undo commands.
- `persistence.js`: localStorage save, restore, and recovery.
- `viewport-controller.js`: pan and pointer-centered zoom.
- `card-controller.js`: card create, drag, edit, resize, delete, layers, and images.
- `connection-controller.js`: SVG connection gestures and selection.
- `minimap.js`: world overview and navigation.
- `image-utils.js`: browser-side image resizing and compression.

## Learning Boundary

This is a private, non-commercial clean-room learning implementation. It uses generic example content and does not copy Esther's personal text or images.
````

- [ ] **Step 6: 运行最终验证**

Run:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
git diff --check
npm test
npm run test:e2e
npm run test:visual
npm run build
```

Expected:

- Rule hashes match.
- `git diff --check` prints no errors.
- Unit tests pass.
- E2E tests pass.
- Four visual tests pass.
- Vite build exits `0` and produces `dist/index.html`.

- [ ] **Step 7: 提交视觉基线和交付文档**

```powershell
git add src/styles/canvas.css tests/visual README.md
git commit -m "test: verify infinite canvas experience"
```

## Final Acceptance Checklist

- [ ] Six card templates can be created and edited.
- [ ] Canvas pan and pointer-centered zoom remain aligned.
- [ ] Cards can be selected, raised, moved, resized, hidden, revealed, renamed, and deleted.
- [ ] Images can be uploaded and compressed.
- [ ] SVG connections can be created, selected, moved with cards, deleted, and undone.
- [ ] Layer panel and minimap navigation work.
- [ ] Undo covers create, move, resize, edit, visibility, delete, image replacement, and connections.
- [ ] Complete workspace state survives reload.
- [ ] Corrupt storage falls back safely.
- [ ] 1024×720, 1280×720, and 1440×900 visual baselines pass.
- [ ] The 30-card/40-connection performance check passes.
- [ ] `npm test`, `npm run test:e2e`, `npm run test:visual`, and `npm run build` all pass.
