# 阶段四第五批 5C：历史版本与 Hero 实验设计规格

## 1. 目标

本批实现 Stage 4 route inventory 中最后三个 `history` 页面：

- `/interface-archive-v1.html`：早期编辑式界面档案。
- `/interface-archive-v2.html`：后期系统式界面档案。
- `/hero-type-playground.html`：Hero 排版变体实验。

用户应能从 Works 的 Visual Experiments 维度打开三个真实静态入口，在三个页面之间导航，理解两个历史版本的视觉演进，并在 Hero playground 中以可访问的控件切换排版方案。每个页面都必须能返回 `/#works`，在 1440×900、1280×720 和 390×844 下可用，并拥有经过审查的视觉基线。

本批不恢复个人网站内容，也不把 Hero playground 扩展为通用设计工具。

## 2. 执行位置与依赖

- Monitor 单元：`S4-B5C`。
- 依赖：`S4-B5B` 已经 `integrated`，且 post-merge gate 通过。
- 实施分支：`feature/portfolio-history`。
- 实施 worktree：`E:\Projects\design-website\.worktrees\portfolio-history`。
- 集成分支：`feature/works-portfolio`。
- Verification：`docs/superpowers/plans/2026-07-14-portfolio-history-verification.md`。

本规格和 Plan 可以提前完成并提交；产品代码、测试和实施 worktree 只能在 Monitor 游标到达 `S4-B5C` 后创建。实施开始时必须以当时最新的 `feature/works-portfolio` 为基线，复核 route registry、Works 数据、Vite inputs、测试矩阵和 `S4-B5B` Verification。若接口或范围发生实质变化，Monitor 必须将本单元标记为 `needs-refresh`，先刷新文档，不得直接实施。

本规划 session 不修改 Monitor 状态；Monitor 的拥有者依据已提交文档和用户授权登记审批证据。

## 3. 已批准的解释与方案选择

### 方案 A：共享历史页外壳 + 三个明确页面模块（采用）

共享返回导航、组内导航、基础 Token、字体加载和可访问性合同；V1、V2 与 Hero playground 各自拥有渲染模块和根级 CSS scope。

优点：公共体验一致，页面差异仍然清晰；新增代码规模适中；测试边界明确；不会污染 Home、Works 或其他详情页。

### 方案 B：三个完全独立的页面应用

每个入口拥有自己的入口脚本、导航和 CSS。

优点是隔离最强；缺点是重复返回导航、字体、可访问性和响应式规则，后续修复容易漂移。

### 方案 C：单一配置驱动的万能历史页 renderer

把版式、内容和 Hero 变体都编码成大型 schema，由一个 renderer 解释。

优点是表面复用率高；缺点是为了三个页面引入不必要抽象，削弱各版本的独特版式，也提高实施与测试成本。

本规格采用方案 A。用户已授权在无需中间确认时使用推荐方案，本选择视为预批准。

### 公开 Hero 参考的刷新决策

2026-07-15 的实施前审计确认，公开 `hero-playground.html` 并不是一个离散 variant switch：它在同一长页中同时展示 A–E 五个方向，通过页内锚点导航，并包含滚动缩小的大字 Hero、hover 翻转名片和终端打字序列。初始 DOM 没有用于切换方案的按钮或表单控件。

针对这一事实有三种解释：

1. **事实参考，保持本地四变体合同（采用）**：记录公开页的五方向结构、色彩、字阶和动态关系，但本地产品仍实现 `editorial`、`index`、`signal`、`quiet` 四个可访问离散变体。
2. **完整恢复公开五方向长页（不采用）**：复制同时展示的五段信息架构以及滚动、翻转和打字能力。该方案会扩大产品、测试和视觉范围，并偏离已批准的 route registry 交互声明。
3. **完全忽略公开 Hero 参考（不采用）**：只使用规格中的原创 fallback。该方案会丢失已经完成的事实审计价值。

用户已明确批准方案 1。公开页只提供视觉关系和信息结构证据，不改变本地四变体数据合同、variant switch 交互、九张新增 History 视觉基线或 19-entry 构建目标。三个 history route 激活后，允许同步刷新下文明确列出的两张既有 Works 基线；该同步不扩大产品能力或 History 页面视觉矩阵。

## 4. 范围

### 4.1 包含

- 三个真实静态 HTML 入口。
- `src/history-pages/**` 独立模块。
- 共享历史页外壳和三个明确页面 renderer。
- V1 与 V2 的原创通用 Mock 内容和显著不同的视觉方向。
- Hero playground 的四个离散排版变体。
- 鼠标、键盘和触控可用的 variant switch。
- 返回 Works 和三个 history 页面之间的组内导航。
- route registry、Works、Vite inputs 和生成 inventory 更新。
- Unit、E2E、visual、build、inventory 和全量回归。
- 审查并刷新两张因三个 history 条目从 placeholder 变为真实链接而必然变化的既有 Works baseline；不得更新其他既有 baseline。
- `CLAUDE.md` 的 5C 完成状态更新及 `AGENTS.md` 同步。
- 独立 Verification 文档和提交。
- 对现有 `/infinite-canvas.html` 入口做回归验证，但不修改 Canvas 产品代码。

### 4.2 不包含

- Stage 5 Router、跨页面转场叙事或页面状态恢复。
- Hero 自由文本编辑、颜色选择器、字体上传、拖拽布局、导出、分享链接或持久化。
- URL query/hash 驱动的 Hero 变体状态。
- 公开 Hero 参考的 A–E 五段长页信息架构和页内锚点导航。
- 滚动缩小 Hero、hover 翻转名片、终端打字或其他参考页动态复刻。
- CMS、后台、数据库、登录、同步或分析。
- 新的 Home、OS、Works、Article、Dashboard、Knowledge Network、Design Showcase 或 Infinite Canvas 能力。
- 修改已完成特殊页面组的产品模块。
- 使用或提交 Esther 的文案、照片、Logo、头像、品牌图形或私有 reference 截图。
- 通用 history page builder 或跨页面全局 store。

## 5. 实施前 reference audit

实施 Task 1 必须重新打开以下公开参考入口：

```text
https://hiesther.me/website-ver1.html
https://hiesther.me/website-ver2.html
https://hiesther.me/hero-playground.html
```

在 1440×900 和 390×844 下记录：

- 页面可达性和最终 URL。
- Header、Hero、主体区块和页尾的纵向顺序。
- V1 与 V2 的网格、留白、字阶、色彩、边框和装饰差异。
- Hero playground 的方向数量、页内导航、同时展示结构、交互触发方式和初始 DOM 控件数量。
- 移动端重排、折行、overflow 和交互目标尺寸。
- 页面是否依赖图片、视频、第三方字体或远程脚本。

文字结论提交到：

```text
docs/learning/history-reference-audit.md
```

临时截图只能保存在 Git 忽略目录：

```text
.superpowers/reference/stage-four-history/
```

不得把参考站的个人内容或资产复制到产品代码。Reference audit 只决定视觉关系和信息结构，不授权恢复公开页的个人内容或额外产品能力。已知 Hero 参考包含五个同时展示的方向、页内锚点、滚动缩小、hover 翻转和终端打字；这些已记录事实按本规格第 3 节的批准解释处理，不再触发 `needs-refresh`。若重新审计发现除此清单之外、会实质改变本地四变体合同的新核心能力，或三个 route identity 与现有 registry 不一致，则停止并请求 `needs-refresh`。若公开入口不可访问，则使用本规格第 8–10 节定义的原创 fallback 方向，不阻塞实施。

## 6. 架构

```text
three thin HTML entries
        │
        ▼
src/history-pages/main.js
        │ reads body[data-route-id]
        ├──────────────┬──────────────┐
        ▼              ▼              ▼
archive-v1.js    archive-v2.js  hero-playground.js
        └──────────────┴──────────────┘
                       │
                       ▼
                history-shell.js
                       │
                       ▼
             shared navigation + page mount

CSS
history.css
├─ shared reset, tokens, shell and focus rules
├─ interface-archive-v1.css scoped by .history-page--archive-v1
├─ interface-archive-v2.css scoped by .history-page--archive-v2
└─ hero-playground.css scoped by .history-page--hero-playground
```

边界：

- `main.js` 只选择页面模块、挂载并加载 CSS，不保存业务状态。
- `history-shell.js` 只负责共享顶栏、返回 Works、组内导航和主内容容器。
- `archive-v1.js` 与 `archive-v2.js` 只渲染各自确定的静态结构。
- `hero-playground.js` 拥有 Hero 变体数据、纯状态解析和 DOM 交互生命周期。
- 每个页面 renderer 返回自己的清理函数；静态页面清理函数为空操作，Hero 页面移除事件监听。
- 不使用运行时动态 import、客户端路由、任意 HTML 字符串或外部数据请求。

## 7. 文件结构

```text
interface-archive-v1.html
interface-archive-v2.html
hero-type-playground.html

src/history-pages/
  main.js
  history-shell.js
  history-data.js
  archive-v1.js
  archive-v2.js
  hero-playground.js
  history.css
  interface-archive-v1.css
  interface-archive-v2.css
  hero-playground.css

tests/unit/
  history-pages.test.js

tests/e2e/
  history-pages.spec.js

tests/visual/
  history-pages.visual.spec.js
  history-pages.visual.spec.js-snapshots/
  home.visual.spec.js-snapshots/
    works-390x844-chromium-win32.png
    works-item-focus-1440x900-chromium-win32.png

docs/learning/
  history-reference-audit.md

docs/superpowers/plans/
  2026-07-14-portfolio-history-verification.md
```

除 registry、Works、Vite、测试入口、规则镜像和生成 inventory 外，本批不得修改其他产品目录。

## 8. 共享数据合同

`src/history-pages/history-data.js` 导出冻结数据：

```js
HISTORY_PAGE_LINKS = [
  { routeId: 'interface-archive-v1', label: 'Archive 01', href: '/interface-archive-v1.html' },
  { routeId: 'interface-archive-v2', label: 'Archive 02', href: '/interface-archive-v2.html' },
  { routeId: 'hero-type-playground', label: 'Hero Lab', href: '/hero-type-playground.html' },
]

HERO_VARIANTS = [
  { id: 'editorial', label: 'Editorial', eyebrow: 'FIELD NOTE 01', title: 'Make the idea readable.', note: 'A serif-led opening with a handwritten aside.' },
  { id: 'index', label: 'Index', eyebrow: 'STUDY / 02', title: 'Observe. Build. Reflect.', note: 'A structured index with code-like metadata.' },
  { id: 'signal', label: 'Signal', eyebrow: 'NOW TRANSMITTING', title: 'Learning leaves a signal.', note: 'A high-contrast typographic broadcast.' },
  { id: 'quiet', label: 'Quiet', eyebrow: 'A SMALL PRACTICE', title: 'Leave room for the next thought.', note: 'A minimal composition led by whitespace.' },
]
```

所有数组、对象和嵌套值均冻结。数据只包含项目原创的通用学习内容，不接受 HTML 字符串。

`resolveHeroVariant(variantId)` 的合同：

- 已知 id 返回对应冻结对象。
- `null`、空字符串和未知 id 返回 `editorial`。
- 不抛出异常，不读取 DOM，不写入 storage 或 URL。

## 9. 共享历史页外壳

`renderHistoryShell({ root, routeId, renderContent })`：

- 在 `#app` 内创建唯一 `.history-page` 根节点。
- 根节点附加 `history-page--<routeId>` 对应的批准短 class，而不是直接拼接任意输入。
- 顶栏包含站点标签 `Learning Portfolio / History`、返回 `/#works` 和三个组内链接。
- 当前组内链接使用 `aria-current="page"`。
- `main` 拥有可聚焦的跳转目标，页面提供 `Skip to content`。
- 顶栏与页面内容共享最大宽度，但页面 renderer 可以在自己的 scope 内创建 full-bleed 区块。
- `renderContent` 只接收由外壳创建的 `<main>` 元素。
- 未知 `body[data-route-id]` 时渲染项目自有错误状态：`This history page is unavailable.`，提供返回 Works 链接，不抛出未捕获错误。

三个入口的 `<body>` 分别使用：

```html
data-route-id="interface-archive-v1"
data-route-id="interface-archive-v2"
data-route-id="hero-type-playground"
```

## 10. 页面设计

### 10.1 Interface Archive V1：编辑式纸张档案

目的：表现一个较早、较直觉、像工作台笔记的首页方向。

内容顺序：

```text
Version stamp / 01
Large serif manifesto
Handwritten annotation
Three-column practice list
Selected experiments list
Closing note + group navigation
```

视觉合同：

- 暖白纸张背景、深蓝文字、黄色标记和细红铅笔线作为小面积强调。
- Fraunces 主标题、Noto Sans SC 正文、Caveat 注记、Fira Code 元数据。
- 桌面 Hero 使用不对称两列，注记轻微旋转但不遮挡正文。
- 项目列表是开放式行布局，不使用卡片嵌套。
- CSS 装饰用伪元素和边框完成，不创建图片资产。
- 移动端恢复自然文档流，所有旋转装饰回正或移到正文之后。

静态页面不添加伪交互；只有真实导航链接可点击。

### 10.2 Interface Archive V2：系统式夜间档案

目的：表现一次从个人笔记向结构化 Learning OS 方向演进的版本。

内容顺序：

```text
Version stamp / 02
Compact system header
Large modular Hero
Observe / Build / Reflect rails
Current studies index
Closing system message + group navigation
```

视觉合同：

- 深墨蓝画布、cream 文字、低饱和黄和青色作为小面积状态色。
- Hero 使用严格十二列感的 CSS Grid，对比 V1 的自由排版。
- Fira Code 承担系统标签，Fraunces 只用于主标题中的关键短语。
- 内容块以分隔线和网格组织，不使用发光、玻璃拟态或蓝紫渐变。
- 桌面允许局部深色 full-bleed；共享导航仍保持清晰的 focus ring。
- 移动端折叠为单列，状态 rail 变为纵向顺序，不能产生横向滚动。

静态页面不模拟终端输入、窗口拖拽或 Dashboard 状态。

### 10.3 Hero Type Playground：四种离散排版变体

本地四个 variant ID 不是公开参考 A–E 的一一复制。它们从公开页提取“方向差异应明显、排版关系可比较”的原则，以一个固定 live stage 和真实按钮组提供更紧凑、可访问、可测试的原创解释。公开页的长滚动、翻转和终端序列不进入 renderer 或状态模型。

结构：

```text
Lab introduction
Variant controls
Live Hero stage
Variant anatomy note
Keyboard hint
```

变体只改变以下已批准属性：

- Hero 的网格分区。
- eyebrow、title、note 的文本和层级。
- 允许的字体组合、字阶、对齐与小面积强调色。
- 装饰线、编号和背景块的位置。

变体不得改变全站导航、返回路径、页面宽度合同或用户输入内容，因为本批没有用户输入。

交互合同：

- 控件使用真实 `<button type="button">`，容器使用可读标签 `Hero variants`。
- 当前按钮 `aria-pressed="true"`，其他按钮为 `false`。
- 初始变体始终为 `editorial`。
- 点击按钮切换变体。
- 控件聚焦时，`ArrowRight`／`ArrowDown` 选择下一个，`ArrowLeft`／`ArrowUp` 选择上一个；首尾循环。
- `Home` 选择第一个，`End` 选择最后一个。
- 键盘切换后焦点跟随当前按钮。
- 切换更新 stage 的 `data-hero-variant`、文本节点和 anatomy note，不替换共享页面外壳。
- 页面不自动轮播，不使用计时器，不写入 localStorage/sessionStorage，不修改 URL。
- `prefers-reduced-motion: reduce` 下禁用过渡；其他情况下只允许 180–240ms 的 opacity/transform 过渡。
- `destroy()` 后按钮不再响应旧 listener。

## 11. CSS 隔离与 Token

`history.css` 只定义：

- `--history-*` 自有 Token。
- `.history-page`、共享顶栏、skip link、focus ring 和基础排版。
- `box-sizing` 仅从 `.history-page` 向下应用。
- 字体 `@import`／模块 import 与全局 body 最小 reset。

页面文件的每条选择器必须以对应根 class 开始：

```text
.history-page--archive-v1 ...
.history-page--archive-v2 ...
.history-page--hero-playground ...
```

禁止未限定的 `h1`、`button`、`.card`、`:root` 或通用工具 class。禁止修改 `src/home/**`、`src/works/**` CSS 或 `src/portfolio/portfolio-tokens.css` 来迁就本批视觉。

## 12. HTML、元信息与构建入口

三个 HTML 文件都是薄入口，只包含元信息、`#app` 和 `/src/history-pages/main.js`。

标题：

```text
Interface Archive V1 — Learning Portfolio
Interface Archive V2 — Learning Portfolio
Hero Type Playground — Learning Portfolio
```

每个入口必须有唯一 description、`og:title` 和 `og:description`。不在本批创建 OG 图片；Stage 4 Finalization 统一处理完整 OG 资产矩阵。

`vite.config.js` 新增三个稳定 input key：

```text
interfaceArchiveV1
interfaceArchiveV2
heroTypePlayground
```

## 13. Route Registry、Works 与 inventory

仅更新三个既有 route，不增删 route identity：

```text
interface-archive-v1
interface-archive-v2
hero-type-playground
```

完成条件：

- `dataModule` 保持 `null`；history 页面不伪装成 article data module。
- `implementationStatus: 'implemented'`。
- `visualStatus: 'matched'`。
- `hero-type-playground.primaryInteractions` 保持 `['variant switch']`。
- V1/V2 不添加不存在的交互声明。
- `npm run portfolio:inventory` 重新生成 Markdown。
- `npm run portfolio:inventory:check` 通过。

Works 不需要改 renderer 或数据结构。Registry 状态变为 implemented 后，现有 `resolveWorksItem` 应让三个 Visual Experiments 条目自动从 placeholder 变为真实链接。测试必须证明 href 正确。

这一状态变化会把既有 Works 视觉中的三个条目从灰色 placeholder 和 `筹备中` 文案变为正常链接样式和 `Open` 文案。只允许审查并更新以下两个现有 Windows Chromium snapshot：

```text
tests/visual/home.visual.spec.js-snapshots/works-390x844-chromium-win32.png
tests/visual/home.visual.spec.js-snapshots/works-item-focus-1440x900-chromium-win32.png
```

不得修改 `tests/visual/home.visual.spec.js`、截图阈值、测试覆盖、Works 产品代码或其他基线。候选图必须证明差异只落在 `Interface Archive V1`、`Interface Archive V2` 和 `Hero Type Playground` 三行的图标、文字色及 `筹备中` → `Open` 状态；任何其他像素区域的实质变化都必须停止并重新评估。

## 14. 响应式与可访问性合同

三个页面均需满足：

- 1440×900：完整桌面构图和批准基线。
- 1280×720：不截断关键导航或 Hero 控件，页面可正常滚动。
- 390×844：单列可用路径，无横向 overflow。
- 可见交互目标最小高度 44px。
- 键盘可到达 skip link、返回 Works、组内导航和 Hero variant 控件。
- 所有 focus 状态可见，不能只靠颜色表达当前项。
- 标题层级从一个 `h1` 开始，不跳级。
- 深色 V2 的正文、链接、focus ring 和状态色满足清晰可读的对比。
- 装饰元素 `aria-hidden="true"`，不进入可访问名称。
- 页面在 JavaScript 正常运行时没有 console error、pageerror 或失败的必要资源请求。
- 页面在 reduced motion 下仍完整可用。

## 15. 测试策略

### 15.1 Unit

`tests/unit/history-pages.test.js` 覆盖：

- 三个 group link 的 routeId、href 和唯一性。
- 四个 Hero variant 的 id、label 和冻结状态。
- `resolveHeroVariant` 的已知与 fallback 行为。
- history page renderer map 只接受三个批准 routeId。
- registry 中三个 history route 达到 `implemented + matched` 后仍通过全局 validation。

### 15.2 E2E

`tests/e2e/history-pages.spec.js` 覆盖：

- 三个真实静态入口独立打开，标题和 `h1` 正确。
- 每页返回 Works，组内导航链接与 `aria-current` 正确。
- V1 与 V2 的关键结构存在且没有虚假控件。
- Hero 默认 `editorial`，点击可切换四个变体。
- Hero 完整键盘循环、Home、End 和 focus 跟随。
- refresh 后恢复 `editorial`，证明无持久化。
- reduced motion 下切换可用且 transition duration 为 0。
- 1440×900、1280×720、390×844 无横向 overflow，交互目标至少 44px。
- 页面返回 Works 后 Works mount 可见。
- `/infinite-canvas.html` 仍能独立打开并显示 canvas viewport。
- 三页无 console error 和 pageerror。

`tests/e2e/entries.spec.js` 新增三个 entry smoke tests。

### 15.3 Visual

Windows Chromium 批准以下九个基线：

```text
interface-archive-v1-1440x900.png
interface-archive-v1-390x844.png
interface-archive-v2-1440x900.png
interface-archive-v2-390x844.png
hero-playground-editorial-1440x900.png
hero-playground-index-1440x900.png
hero-playground-signal-1440x900.png
hero-playground-quiet-1440x900.png
hero-playground-editorial-390x844.png
```

截图前必须等待 Caveat、Fira Code、Fraunces 和 Noto Sans SC 完成加载，关闭动画，并验证必要资源可用。每张基线需人工检查内容截断、对齐、对比、focus 污染、overflow 和参考关系，不能只以 snapshot test 通过代替审查。

此外，按第 13 节的严格边界刷新两张既有 Works baseline。刷新后必须先单 worker 复跑两个 Works visual 用例，再运行完整 Visual；预期总数为 111/111。九张 History baseline 仍是本批唯一新增的 snapshot 文件。

## 16. 错误与降级

- 未知 routeId：渲染项目自有 unavailable 状态和返回 Works，不显示空白页。
- 未知 Hero variant：回退 `editorial`。
- CSS 动画不可用或 reduced motion：立即切换最终状态。
- 字体加载较慢：使用批准的系统 fallback，布局不得依赖字体加载事件才能出现。
- 公开参考入口不可访问：使用本规格原创 fallback，audit 记录失败证据。
- 不引入图片，因此没有产品图片 fallback 或外部资源依赖。

## 17. 提交与 Monitor 边界

实施分支按任务提交，最后创建 Verification。子分支不得：

- 修改 Stage 4 Monitor 的状态字段。
- 合并自己到 `feature/works-portfolio`。
- 创建或修改 S4-B6 产品范围。
- 合并 `main`、force push、删除分支或 worktree。

完成后由 Monitor：

1. 登记 `verified` 证据。
2. 非快进合并到 `feature/works-portfolio`。
3. 执行 post-merge gate。
4. 只有 gate 通过后才将 `S4-B5C` 标记为 `integrated` 并推进到 `S4-B6`。

## 18. 验收标准

- 三个 history route 都有真实静态入口并可独立打开。
- V1 与 V2 视觉方向明显不同，同时共享一致的返回和组内导航体验。
- Hero playground 恰好提供四个批准变体，点击和键盘合同全部通过。
- Hero 页面不包含公开参考的五段长页、页内方案锚点、滚动缩放、翻转卡片或终端打字能力。
- 没有自由编辑、持久化、URL 状态、通用 renderer 或 Stage 5 Router。
- 三个页面在 1440×900、1280×720 和 390×844 无横向 overflow。
- 九张新增 History 视觉基线通过并完成人工审查；两张明确授权的既有 Works baseline 只反映三个 history 链接激活并通过复核。
- 三个 registry route 为 `implemented + matched`，inventory 无漂移。
- Works 的三个 history 条目成为真实链接。
- Home、Works、Article、Dashboard、Knowledge Network、Design Showcase 和 Infinite Canvas 全量回归通过。
- Build 包含三个新增入口并成功。
- Verification 记录实际 Unit、E2E、performance、visual、build、inventory、规则哈希和 scope audit 结果。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- 产品改动只落在本规格允许的文件，worktree 最终干净。

## 19. 明确成功状态

本批完成只代表 Stage 4 的 `S4-B5C` 可以进入 Monitor 集成流程。它不代表 Stage 4 总体验收完成，不自动开始 S4-B6，不自动进入 Stage 5，也不授权合并 `main`。
