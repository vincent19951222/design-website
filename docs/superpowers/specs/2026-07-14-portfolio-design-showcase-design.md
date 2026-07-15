# 阶段四第五批 B：Design System 展示设计规格

## 1. 批次目标

阶段四第五批 B 完成 route inventory 中全部四条 `design-showcase` 路线，把 Learning Portfolio 的视觉语言整理成可浏览、可操作、可验证的 Design System 展示组。

本批完成后：

- Learning Design System、Components Preview、ReadMe Cards、Design Skill Story 四条路线全部达到 `implemented + matched`。
- 四个真实静态路径可独立打开、刷新和构建。
- `/design-system/` 成为该页面组的唯一总览和导航中心。
- Components Preview 支持组件分类、主题和尺寸切换。
- ReadMe Cards 支持分类筛选和显式状态预览。
- Design Skill Story 使用原创内容解释设计系统从观察、命名、组合到验证的过程。
- Works 中 Visual Experiments 的现有 `Components Preview` 占位条目校正为 `Learning Design System`，并链接到 `/design-system/`。
- 1440×900、1280×720 和 390×844 均可阅读和操作，移动端重新编排而不是缩放桌面画布。

本批不把展示 Token 提升为全站统一 Token，不重构 Home、Works、Article、Dashboard、Knowledge Network 或 Infinite Canvas 的现有样式。

## 2. 队列与实施基线

- 阶段四集成分支：`feature/works-portfolio`。
- Stage 4 Monitor 当前游标：`S4-B5B`。
- `S4-B5B` 依赖 `S4-B5A`。
- `S4-B5A` 已 verified、非快进 integrated 且 post-merge gate 通过；当前集成基线为十二个 Vite HTML 入口、28 个 Unit 文件 / 186 个 Unit、206 个非性能 E2E、1 个 Canvas performance 和 84 个 Visual。
- 已注册的实施分支和 worktree 在旧 launch commit `877e204d3db2ff515f25feb3cd87aa1752dde479` 保持 clean，且尚未开始 reference audit、产品改动或 child commit。
- 实施分支：`feature/portfolio-design-showcase`。
- 实施 worktree：`E:\Projects\design-website\.worktrees\portfolio-design-showcase`。
- 获批的 inherited preflight 修复 `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` 只稳定 `tests/visual/home.visual.spec.js` 的 Playwright clock：初始绝对时间暂停使用安全未来目标并恢复原墙钟，导航后使用相对 `fastForward(100)`；不修改 Home 产品代码、视觉基线或测试覆盖。
- 该修复已通过 Home Visual 33/33、25% exit 5-worker 重复 5/5、连续三次 exact full Visual 84/84，以及完整 Unit、E2E、Canvas performance、build、inventory 和规则同源 gate。
- 获批的第二项 inherited preflight 修复 `bd900aaba17d1e85cf97d42dcc86303a624e9ff0` 仍只修改 `tests/visual/home.visual.spec.js`：25% exit case 在进入 Zoom 前等待 `window.__homeApp` controller ready，并在 `seekExit(0.25)` 后等待 100ms 让 transform 合成提交；不修改 Home 产品代码、视觉基线、阈值或测试覆盖。
- 第二项修复通过 8-worker 重复 20/20、Home Visual 33/33、连续三次 exact full Visual 84/84，以及 inventory、28 文件 / 186 Unit、206 E2E、Canvas performance 8348.9ms（childList 0、long task 0ms）、十二入口 build 和规则同源 gate。
- 刷新后的 Spec 和 Plan 获批后，Monitor 必须从同时包含 `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` 与 `bd900aaba17d1e85cf97d42dcc86303a624e9ff0` 的最新 `feature/works-portfolio` 重新执行 freshness 和 launch gate，再将 clean child 分支/worktree fast-forward 到新的 launch commit；不能从旧 launch 静默继续。
- `S4-B5A` 集成后预计已有十二个 Vite 构建入口；本批新增四个入口，完成后预计十六个入口。实际 launch gate 必须以 Monitor 记录的 `S4-B5A` post-merge 证据为准。

如果当前 route registry、Works 数据、Vite 输入、测试命令、视觉合同、clock 稳定化合同或规则与本规格假设不一致，先执行 freshness refresh，不直接实施。

## 3. 规划假设

- route inventory 的四条 `design-showcase` 路线和本批边界保持不变。
- 本批展示的是 Learning Portfolio 的原创、通用设计语言，不是可发布 npm 包或跨项目组件库。
- 展示页面可以定义自己的 scoped CSS custom properties，但不改写其他页面类型的变量。
- Components Preview 和 ReadMe Cards 的交互状态只保留在当前页面内存中；刷新恢复默认状态。
- 不使用 localStorage、sessionStorage、IndexedDB、cookie 或 URL query 保存展示状态。
- 不增加运行时 reference loader；公开参考只用于实施前审计。
- 原始公开页面若已不可访问，仍以当前 inventory、父规格和本规格的确定合同实施原创版本。

## 4. 已批准的产品决策

- 使用“共享 Showcase Shell + 共享可访问控件 + 页面独立 composition/data/reducer”。
- 不创建万能 schema renderer，不把四页压成一种卡片模板。
- `/design-system/` 是唯一组首页；三个子页不互相复制完整首页内容。
- Design System Token 只用于本展示组，不触发阶段五的全站 Token 统一。
- 页面组采用 English-first 通用学习内容，必要说明可使用简洁中文；不得复制 Esther 的个人文字、经历、图片、Logo 或品牌资产。
- Components Preview 的主题和尺寸只作用于预览舞台，不改变页面外壳，避免控制本身失去可读性。
- ReadMe Cards 的 hover／focus 状态通过显式状态按钮展示，不依赖自动移动鼠标或伪造浏览器焦点。
- Design Skill Story 是静态叙事页，不加入滚动驱动动画、视差、时间线拖拽或 before/after slider。
- 所有核心交互使用原生 DOM、button、link、fieldset、ARIA 和 CSS；不引入 UI 框架或第三方组件库。
- 实施和视觉批准顺序固定为 Design System Home → Components Preview → ReadMe Cards → Design Skill Story。

## 5. 方案比较

### 方案 A：共享外壳与控件、页面独立组合

共享导航、字体、Token、错误状态、segmented controls、live region 和基础预览舞台；四页分别组织数据、状态、布局和叙事。

优点：

- 避免重复基础行为和可访问性错误。
- Components、Cards、Story 的页面差异仍然清晰。
- 纯 reducer 和数据 validator 易于单元测试。
- 不需要配置 DSL 或业务框架。

代价：

- 四页仍需独立 composition 和视觉精修。
- 共享控件接口必须保持克制。

本批采用方案 A。

### 方案 B：单一配置驱动 Design System renderer

所有页面由同一个大型 schema 生成。

优点是表面文件较少；缺点是叙事页、卡片 Demo 和组件舞台的结构差异会被迫进入复杂条件分支，形成只服务四页的虚构框架，因此拒绝。

### 方案 C：四个完全独立页面

优点是视觉自由度最高；缺点是导航、主题控件、ARIA、错误处理、字体和响应式规则重复，修复容易漂移，因此拒绝。

## 6. 本批 Route Inventory

| Route ID | Local route | Approved interaction | Batch result |
|---|---|---|---|
| `learning-design-system` | `/design-system/` | group navigation | `implemented + matched` |
| `components-preview` | `/design-system/components-preview.html` | component category、theme switch、size switch | `implemented + matched` |
| `readme-cards` | `/design-system/readme-cards.html` | category switch、state preview | `implemented + matched` |
| `design-skill-story` | `/design-system/design-skill-story.html` | static narrative navigation | `implemented + matched` |

四条 route 最终增加与 route id 同名的 `dataModule`。

## 7. 参考审计合同

实施开始后，在写页面数据和视觉细节前重新审计：

```text
https://hiesther.me/tutorials/esther-design-system/
https://hiesther.me/tutorials/esther-design-system/components-preview.html
https://hiesther.me/tutorials/esther-design-system/demo-readme-cards.html
https://hiesther.me/tutorials/esther-design-system/design-skill-story.html
```

每条路线记录：

- HTTP 结果。
- 1440×900 和 390×844 的信息结构。
- 页面最大宽度、主要列数、首屏层级和移动重排。
- 组件类别、主题、尺寸、卡片类别和状态预览的可见语义。
- 字体、色彩、边框、间距、圆角和阴影的相对关系。
- 静态叙事页的段落密度、章节顺序和图文比例。
- 是否出现本规格未覆盖的编辑、代码生成、下载、拖拽或持久化能力。

记录写入 `docs/learning/design-showcase-reference-audit.md`。临时截图只能放在 Git 忽略目录 `.superpowers/reference/stage-four-design-showcase/`。

如果公开页面需要实时服务、代码编辑器、可下载组件包、拖拽画布、复杂动画或新的页面类型：

- 停止实施。
- 由 Monitor 将 `S4-B5B` 标记为 `needs-refresh`。
- 更新并重新批准 Spec／Plan。

公开参考只用于结构和视觉审计，不作为运行时依赖。

## 8. 架构

```text
nested HTML entry
  → src/design-showcase/main.js
  → body[data-route-id]
  → src/design-showcase/pages/index.js
  → route-specific page module
  → shared shell + shared controls
  → route-specific reducer and renderer
```

职责边界：

- `showcase-page.js`：验证页面元数据、展示 Token、卡片和组件数据的安全边界。
- `showcase-shell.js`：skip link、Back to Works、组导航、页头、main、错误状态和 live region。
- `showcase-controls.js`：可访问的单选 segmented control 和控制组 DOM 合同。
- `showcase-state.js`：分类、主题、尺寸和状态预览的纯状态辅助函数。
- `showcase-interactions.js`：click、键盘 roving focus 和 controller 挂载。
- `design-tokens.js`：仅供展示组使用的原创 Token 数据和允许值。
- `pages/*.js`：每页 Mock 数据、初始状态、纯 reducer、composition 和页面专属渲染。
- `design-showcase.css`：共享 Token、排版、导航、控件和预览舞台。
- 页面 CSS：只包含该页面独有的 composition，不污染其他页面类型。

不复用 Dashboard renderer，不修改文章 renderer，不修改 OS window manager，不修改 Infinite Canvas 控制器。

## 9. 文件结构

新增共享文件：

```text
src/design-showcase/main.js
src/design-showcase/showcase-page.js
src/design-showcase/showcase-shell.js
src/design-showcase/showcase-controls.js
src/design-showcase/showcase-state.js
src/design-showcase/showcase-interactions.js
src/design-showcase/design-tokens.js
src/design-showcase/design-showcase.css
src/design-showcase/pages/index.js
```

新增页面文件：

```text
src/design-showcase/pages/learning-design-system.js
src/design-showcase/pages/components-preview.js
src/design-showcase/pages/readme-cards.js
src/design-showcase/pages/design-skill-story.js
src/design-showcase/learning-design-system.css
src/design-showcase/components-preview.css
src/design-showcase/readme-cards.css
src/design-showcase/design-skill-story.css
```

新增入口：

```text
design-system/index.html
design-system/components-preview.html
design-system/readme-cards.html
design-system/design-skill-story.html
```

新增项目资产：

```text
public/assets/learning-placeholders/design-system-map.svg
public/assets/learning-placeholders/components-preview-board.svg
public/assets/learning-placeholders/readme-card-anatomy.svg
public/assets/learning-placeholders/design-skill-story.svg
```

修改：

```text
src/portfolio/route-registry.js
src/works/works-data.js
vite.config.js
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js
tests/e2e/entries.spec.js
tests/e2e/works.spec.js
tests/visual/home.visual.spec.js-snapshots/
docs/learning/internal-route-inventory.md
CLAUDE.md
AGENTS.md
```

新增测试：

```text
tests/unit/design-showcase-page.test.js
tests/unit/design-showcase-state.test.js
tests/unit/design-showcase-pages.test.js
tests/e2e/design-showcase.spec.js
tests/visual/design-showcase.visual.spec.js
tests/visual/design-showcase.visual.spec.js-snapshots/
```

## 10. 共享页面合同

每页数据至少包含：

```text
routeId
eyebrow
title
summary
cover
groupNav
initialState
```

通用规则：

- `routeId` 必须对应 `design-showcase` route。
- `cover` 只允许 `/assets/` 下的项目资产。
- `groupNav` 固定引用本批四条 route，不允许外部 URL。
- 文本数据不包含 HTML、script、style、事件字段或 `javascript:` URL。
- 页面 module 显式导出 `page`、`reducer` 和 `renderContent`。
- 静态页 reducer 接收任意 action 时返回原 state，不产生副作用。
- `pages/index.js` 显式 import 和注册四页。
- 未知 route 返回 `null`。
- 页面初始化失败时渲染 `Design showcase unavailable`、Back to Works 和可读错误摘要，不抛未处理异常。

## 11. 展示 Token 合同

`design-tokens.js` 只导出冻结的展示数据，不直接修改 document root：

```text
colors
type
spacing
radii
shadows
themes
sizes
```

批准的基础 Token：

```text
color.paper: #f3efe5
color.surface: #fffdf8
color.cream: #f5edda
color.ink: #112a50
color.muted: #6f7681
color.line: #d8d1c4
color.yellow: #f1c84a
color.coral: #dc765f
color.green: #5f806d

type.display: Fraunces Variable
type.body: Noto Sans SC Variable
type.mono: Fira Code Variable
type.annotation: Caveat Variable

spacing: 4, 8, 12, 16, 24, 32, 48, 64
radii: 6, 12, 18
```

阴影只允许两级克制 elevation；不得使用大面积模糊、霓虹、玻璃拟态或蓝紫渐变。

这些 Token 是展示组自己的教学数据。实施不得为了复用它们而修改 Works、Home、Article、Dashboard、Knowledge Network 或 Canvas 的现有 CSS。

## 12. 共享 Showcase Shell

Shell 提供：

- skip link，目标为 main。
- Back to Works，`href` 固定为 `/#works`。
- Design System group home link，子页固定指向 `/design-system/`。
- 四项组导航；当前 route 使用 `aria-current="page"`。
- eyebrow、H1、summary 和项目自有 cover。
- main content mount。
- polite live region。
- 无效数据和初始化失败状态。

视觉系统：

- 暖白纸张背景和深蓝正文。
- 黄色用于焦点、活动状态和少量标注。
- coral 和 green 只用于组件反馈示例，不成为页面大面积背景。
- Fraunces 用于主标题，Noto Sans SC 用于正文，Fira Code 用于 Token 和控件标签，Caveat 只用于短注释。
- 主要内容最大宽度约 1180px。
- 页面 shell 不使用卡片嵌套卡片。

## 13. 共享控件合同

Components Preview 和 ReadMe Cards 使用相同的单选控制原语：

- 每个控制组有可见 label。
- 控件使用 `button` 和 `aria-pressed`，不伪装成 tabs。
- active button 保持 `tabindex="0"`；同组其他按钮 `tabindex="-1"`。
- ArrowLeft／ArrowRight 在同组内循环移动焦点并激活。
- Home／End 激活首项／末项。
- click 与键盘产生相同状态结果。
- 状态变化写入 polite live region。
- 同组始终恰好一个 active 值，不允许取消到无选择状态。
- reduced-motion 关闭非必要位移，状态仍立即生效。

## 14. Learning Design System Home

定位：解释这套视觉语言解决什么问题，并提供 Token、组件、卡片和设计过程的清晰入口。

信息结构：

```text
Hero / system promise
Four principles
Token specimen strip
Component anatomy
Three demo links
Verification note
```

四条原则：

- `Readable first`：信息层级先于装饰。
- `Warm, not noisy`：纸张感和少量强调色。
- `State is visible`：hover、focus、selected 和 disabled 都有清晰差异。
- `Responsive by composition`：移动端重排，不缩小桌面画布。

行为：

- 页面本身不持有交互状态。
- 三个 Demo link 使用真实同站路径。
- Token specimen 可横向重排但不得依赖横向滚动。
- 每个 Demo link 包含标题、用途和明确动作文案，不使用整张不可辨识点击区域。

## 15. Components Preview

定位：在一个隔离预览舞台中比较通用界面组件的类别、主题和密度。

默认状态：

```text
activeCategory: actions
activeTheme: paper
activeSize: comfortable
```

分类：

- `actions`：primary、secondary、quiet、icon-label button。
- `inputs`：text input、select、checkbox、search field。
- `feedback`：notice、status tag、progress、empty hint。
- `navigation`：breadcrumb、pagination、compact section switcher。

主题：

- `paper`：浅色 paper/surface 舞台。
- `ink`：深蓝舞台和浅色文字。

尺寸：

- `compact`：36px 控件高度、较紧凑间距，仅用于桌面预览比较。
- `comfortable`：44px 控件高度和默认间距。

行为：

- 分类切换替换预览舞台内容。
- theme 和 size 切换不重置当前分类。
- theme 只设置 preview stage 的 `data-preview-theme`。
- size 只设置 preview stage 的 `data-preview-size`。
- 控件 Demo 不提交表单、不请求网络、不写剪贴板、不下载文件。
- 页面 live region 宣布当前 category、theme 和 size。
- 移动端即使选择 compact，实际可点击控制仍不得低于约 44px；compact 只影响展示样本的视觉密度。

## 16. ReadMe Cards

定位：展示用于项目文档、教程入口和学习记录的可读卡片系统。

默认状态：

```text
activeCategory: all
previewState: default
```

分类：

- `all`。
- `starter`。
- `guide`。
- `reference`。

原创卡片共六张，每张包含：

```text
id
category
eyebrow
title
summary
meta
actionLabel
accent
```

状态预览：

- `default`。
- `hover`。
- `focus`。

行为：

- category switch 过滤卡片并保持源数据顺序。
- `all` 恢复六张卡片。
- 每个批准分类至少保留一张卡片，不设计空状态。
- preview state 作用于第一张可见卡片，使用 `data-preview-state` 显式绘制状态。
- `focus` 预览必须显示与真实 `:focus-visible` 等价的轮廓，但不强制移动浏览器焦点。
- 真实键盘 focus 始终优先于展示状态，不能被 CSS 隐藏。
- filter 和 state 切换互不重置。
- live region 宣布可见卡片数和当前展示状态。

## 17. Design Skill Story

定位：用一条清晰、原创的设计过程叙事解释如何把零散界面决策变成可重复验证的系统。

叙事阶段：

```text
01 Observe — collect repeated interface decisions
02 Name — turn recurring decisions into tokens and states
03 Compose — build components without erasing page differences
04 Verify — test behavior, accessibility and responsive layouts
```

信息结构：

- 简短引言。
- 四阶段纵向 story rail。
- 一个组件从 raw note 到 verified pattern 的静态 anatomy。
- “What stays local” 边界说明。
- 指向 Components Preview 和 ReadMe Cards 的下一步链接。

行为：

- 页面无自定义状态机。
- 不使用自动播放、scroll spy、视差、drag、slider 或 canvas。
- 桌面可使用左右交替节奏；移动端按阅读顺序单列。

## 18. 导航与 Works

每页：

- Back to Works 固定进入 `/#works`。
- 子页同时提供 Back to Design System，固定进入 `/design-system/`。
- 组导航使用真实静态路径。
- 浏览器 Back 保持真实多页行为。
- 入口可直接打开和刷新。

Works 的 Visual Experiments 条目从：

```text
id: components
title: Components Preview
routeId: components-preview
```

校正为：

```text
id: design-system
title: Learning Design System
routeId: learning-design-system
```

理由：route inventory 明确把 `learning-design-system` 标记为 Works 入口，而 `components-preview` 是 Design System 组内子页。Works 仍只根据 route registry 的 `implementationStatus` 激活，不增加特殊判断。

本批不新增 OS desktop icon、Design Skill folder 或 window manager 能力；原始 `sourceEntry` 继续作为参考来源记录，阶段五再处理完整 OS 导航整合。

## 19. Route 状态推进

每页状态：

```text
not-started / no-baseline
→ in-progress / no-baseline
→ in-progress / baseline-captured
→ implemented / matched
```

规则：

- 创建 data module、entry 和 route 注册后仍为 `in-progress`。
- Unit、E2E、桌面、移动和核心交互通过后才可 `implemented`。
- baseline 截图未经逐张审查只能 `baseline-captured`。
- 该页批准视觉矩阵全部审查后才可 `matched`。
- 每次状态变化后重新生成 inventory 并运行 drift check。
- 四页依次推进，不一次性把未验收页面标记为 matched。

## 20. HTML 与构建入口

每个入口：

- 使用独立 `body[data-route-id]`。
- 加载共享 `/src/design-showcase/main.js`。
- 提供独立 title、description、OG title、OG description 和项目 favicon。
- 不重复页面正文 HTML。

预计构建入口：

```text
S4-B5A integrated baseline: 12 entries
S4-B5B final: 16 entries
```

四个新增 entry 名称固定为：

```text
learningDesignSystem
componentsPreview
readmeCards
designSkillStory
```

## 21. SEO 与项目资产

每页 title、description、OG title 和 OG description 使用通用 Learning Portfolio 内容。

本批新增四个原创 SVG：

- `design-system-map.svg`：Token、component、page、verification 四层关系。
- `components-preview-board.svg`：四类组件和两种主题的抽象预览。
- `readme-card-anatomy.svg`：eyebrow、title、summary、meta、action 的卡片结构。
- `design-skill-story.svg`：Observe、Name、Compose、Verify 的过程图。

不得提交公开参考页截图、个人头像、Logo、原始插图、第三方组件截图或品牌资产。

## 22. 响应式合同

基准：

- 1440×900：主要桌面。
- 1280×720：小桌面。
- 390×844：移动可操作路径。

共享规则：

- document 和 body 横向溢出为 0。
- 可见主要触控目标至少约 44×44px。
- 页面 header、group nav、controls 和内容按阅读顺序重排。
- 不隐藏 Token、组件类别、卡片或 story 阶段来适配手机。
- reduced-motion 关闭非必要位移；状态变化和内容可达性不变。

Design System Home 移动：

- principles、Token specimen 和 Demo links 全部单列。
- Token 值允许换行，不创建横向代码滚动区。

Components Preview 移动：

- category、theme、size 三组 controls 纵向排列并可换行。
- preview stage 单列；navigation 和 form 示例重新编排。
- compact 样本不能导致真实页面控制低于可触达尺寸。

ReadMe Cards 移动：

- filter 和 preview state 分组纵向排列。
- 卡片单列；meta 和 action 可换行。

Design Skill Story 移动：

- story rail 从交替双列改为单列。
- 装饰连接线不能覆盖标题或正文。

## 23. 可访问性

- 页面使用 header、nav、main、section 和语义标题层级。
- skip link 可见于 focus。
- 当前组导航项使用 `aria-current="page"`。
- 控制组拥有可见 label；button 使用 `aria-pressed`。
- Arrow、Home、End 键盘行为可用且不捕获无关按键。
- 结果变化使用 polite live region。
- hover 展示有真实 focus-visible 等价状态。
- 展示的 input 仍有 label；纯装饰组件使用适当 `aria-hidden`。
- cover 和页面内图像拥有有效 alt。
- ink theme 保持至少可读对比，不通过颜色单独表达状态。
- reduced-motion 不改变状态流。
- 错误外壳仍可键盘到达 Back to Works。

## 24. Unit 合同

- showcase page validator 接受合法 `design-showcase` route。
- 未知 route、非 design-showcase route、无效 cover、外部 groupNav 和不安全字段被拒绝。
- Design Token 数据冻结、允许值唯一且基础色值格式合法。
- 单选控制始终保留一个 active 值。
- roving focus 的 ArrowLeft／ArrowRight／Home／End 结果正确。
- Components reducer 的 category、theme、size 和未知 action 结果正确。
- theme／size 切换不重置 category。
- ReadMe filter 保持源顺序且不修改源数组。
- ReadMe reducer 的 category、previewState 和未知 action 结果正确。
- filter 和 state 切换互不重置。
- pages map 返回四页，未知 route 返回 null。
- started／implemented design-showcase route 必须拥有合法 `dataModule`。
- Works `design-system` 条目在 implemented 后解析为 `/design-system/`。
- inventory 与 registry 同步。

## 25. E2E 合同

共享：

- 四个真实路径独立打开、刷新并返回 Works。
- 子页可返回 Design System Home。
- 页面 H1、main、group nav 和默认状态正确。
- browser Back 正常。
- 1440×900、1280×720、390×844 无横向溢出。
- 触控目标达标。
- segmented controls 支持 click、Arrow、Home 和 End。
- reduced-motion 下可完成主要路径。
- console error 和 pageerror 为 0。

Design System Home：

- 三个 Demo link 指向批准路径。
- Token、principles 和 verification section 完整。

Components Preview：

- 四个 category 可切换。
- paper／ink theme 可切换。
- compact／comfortable size 可切换。
- category、theme、size 互不重置。
- preview stage 的 data attributes 和 live region 同步。

ReadMe Cards：

- 四个 category 结果数正确。
- default／hover／focus state 可切换。
- state 作用于第一张可见卡片。
- All 恢复六张卡片。

Design Skill Story：

- 四阶段按顺序存在。
- 下一步链接指向 Components Preview 和 ReadMe Cards。

Works：

- `Learning Design System` 为真实 href `/design-system/`。
- 打开后显示 Design System Home。
- 旧 `Components Preview` Works 标题不再存在。

## 26. 视觉矩阵

新增十八张：

```text
learning-design-system-default-1440x900.png
learning-design-system-tokens-1440x900.png
learning-design-system-default-1280x720.png
learning-design-system-default-390x844.png

components-preview-default-1440x900.png
components-preview-ink-compact-1440x900.png
components-preview-default-1280x720.png
components-preview-default-390x844.png
components-preview-controls-390x844.png

readme-cards-default-1440x900.png
readme-cards-guide-focus-1440x900.png
readme-cards-default-1280x720.png
readme-cards-default-390x844.png
readme-cards-guide-focus-390x844.png

design-skill-story-default-1440x900.png
design-skill-story-process-1440x900.png
design-skill-story-default-1280x720.png
design-skill-story-default-390x844.png
```

额外重新批准四张 Works 基线，因为 Visual Experiments 条目标题、id、href 和交互语义变化：

```text
works-1440x900.png
works-1280x720.png
works-390x844.png
works-item-focus-1440x900.png
```

视觉审查必须确认：

- 四页共享视觉语言但不共享相同版式。
- 首页像一份可浏览的 field guide，不像后台 Dashboard。
- Components stage 的 category、theme 和 size 差异清楚。
- ReadMe card 的 default、hover、focus 差异清楚且真实 focus 未被覆盖。
- Story 页有叙事节奏，不退化成等宽卡片网格。
- 不存在卡片嵌套卡片、玻璃拟态、蓝紫渐变或无关统计数字。
- 1280×720 首屏仍保留主要页面任务。
- 390×844 控件、内容、导航和恢复路径完整。

## 27. 失败与降级

- 未知 route 显示 `Design showcase unavailable` 和 Back to Works。
- 页面数据无效只影响当前入口。
- 无效 initial category/theme/size/state 回退到该页第一个批准值。
- 某 ReadMe category 无卡片时回退 `all`；批准 Mock 数据本身不得产生该状态。
- cover 加载失败时保留文字内容和安全背景，不抛未处理异常。
- 不支持 `matchMedia` 时仍保留完整内容。
- 任一预期降级不得产生 console error 或 pageerror。

## 28. 明确不包含

- 把展示 Token 迁移为全站 Token 或修改其他页面 CSS。
- 可安装组件包、npm 发布、Storybook、文档生成器或代码导出。
- 实时代码编辑器、HTML/CSS sandbox、复制代码、下载模板或文件生成。
- 用户自定义主题、任意颜色输入或持久化偏好。
- 拖拽组件、画布编排、复杂动画或滚动驱动叙事。
- Knowledge Network、历史页面、Hero playground 或阶段六最终验收工作。
- 阶段五 Router、Pill Navigation、iframe 整合和个人化。
- 新 OS desktop icon、Design Skill folder、window type 或 window manager 能力。
- 登录、后台、数据库、网络 API 或分析服务。
- 修改 Article、Dashboard、Knowledge Network、Home、Canvas 或 reference loader 模块。
- 在 child 中重新修改 inherited Home visual clock/exit synchronization、Home 产品代码或非 Works 的 Home 视觉基线；`5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` 与 `bd900aaba17d1e85cf97d42dcc86303a624e9ff0` 是只读 launch-base 证据。

## 29. 建议任务拆分

1. Freshness、S4-B5A 证据读取与四页参考审计。
2. Showcase page validator、Token、共享状态纯函数和 pages map。
3. 共享 Shell、group navigation、controls、keyboard 和错误外壳。
4. Design System Home 静态结构、入口和视觉 matched。
5. Components Preview reducer、交互、响应式和视觉 matched。
6. ReadMe Cards reducer、筛选、状态预览和视觉 matched。
7. Design Skill Story 静态叙事、响应式和视觉 matched。
8. Works 入口校正、四条 route 最终状态、旧 Works 基线重批。
9. 跨页面 E2E、全量回归、十六入口构建、规则同步和 Verification。

每个产品任务遵循失败测试、最小实现、相关验证、diff 审查和独立提交。

## 30. 完成门

只有以下条件全部满足，本批才完成：

- `S4-B5A` 已 integrated 且 post-merge gate 通过。
- 四条 `design-showcase` route 全部 `implemented + matched`。
- 四个真实入口存在并进入 dist；构建预计包含十六个入口。
- Components category/theme/size 和 ReadMe category/state 按批准合同工作。
- 四页桌面、小桌面、移动、键盘、reduced-motion、错误和 overflow 验收通过。
- 十八张新基线和四张 Works 基线经过逐张审查。
- Works `Learning Design System` 条目为真实同站内链，旧 Components Preview Works 条目已移除。
- inventory、Unit、E2E、Canvas 性能、视觉和 production build 全部通过。
- 没有实现 `S4-B5C`、`S4-B6`、阶段五或全站 Token 重构。
- Verification 已提交。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- implementation worktree 干净。

完成后由 Monitor 登记 verified，自动非快进合并到 `feature/works-portfolio`，执行 post-merge gate，再推进到 `S4-B5C`。不得自动合并 `main`。
