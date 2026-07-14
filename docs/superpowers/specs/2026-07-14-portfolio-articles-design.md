# 阶段四第三批：全部长文教程页设计规格

## 1. 批次目标

阶段四第三批完成 route inventory 中剩余四条 `article` 路线，并把阶段四文章系列从一篇基准页扩展为完整、可导航、可独立构建和逐页视觉验收的长文模块。

本批完成后：

- 五条 Article 路线全部为 `implemented + matched`。
- 四个新增真实路径可以独立打开、刷新和构建。
- Domain Basics 与四篇新文章组成完整上一篇／下一篇链。
- 每篇文章保留参考页的信息密度和视觉节奏，但使用原创 Learning Portfolio Mock 内容与项目自有资产。
- Works、route registry、page map、inventory、Vite inputs、E2E 和视觉矩阵保持同步。

本批不实现 Dashboard、工具应用、知识网络、Design System 展示、历史页面、Hero playground 或阶段五 Router。

## 2. 实施基线

- 阶段四集成分支：`feature/works-portfolio`。
- 当前集成提交：`2f628ea`（S4-B3 launch commit）；实施分支记录的产品基线为 `8c326c8`。
- 第二批 Verification：`dcd59d6`。
- 第二批集成提交：`b0e9c2a`。
- 当前 Monitor 游标：`S4-B3`。
- 现有文章基准页：`/tutorials/domain-basics/`。
- 当前全量门：22 个 Unit 文件／141 项 Unit、140 项 E2E、1 项 Canvas 性能、43 项视觉回归和四入口构建通过。
- `CLAUDE.md` 与 `AGENTS.md` 当前哈希一致。

建议实施分支与 worktree：

```text
branch: feature/portfolio-articles
worktree: E:\Projects\design-website\.worktrees\portfolio-articles
```

实施前必须从当时最新的 `feature/works-portfolio` 创建，不能从本规格记录的旧提交静默开始。

## 3. 已批准的产品决策

- 采用“共享文章 Shell + 每篇独立 Section／Block 组合”。
- 不复制四份页面外壳，也不创建万能页面生成器。
- 四篇文章使用现有十种安全 Content Blocks。
- 只有新一轮参考审计证明现有 Blocks 无法表达必要结构时，才暂停并刷新本规格；不得在实现中静默扩大 renderer。
- 内容继续采用原创、通用、English-first Learning Portfolio Mock 文案。
- 标题层级、段落长度、图片比例和页面密度参考公开页面，但不复制 Esther 的个人文字、经历、图片或品牌资产。
- 实施顺序为 Deployment → Live Sharing → Creator Workflow → Architecture to AI。
- 2026-07-14 执行刷新批准一个共享样式例外：当完整响应式矩阵证明精确文章标题在 `390×844` 产生横向溢出时，可只修改 `src/content/content.css` 的移动标题字号规则；不得修改标题数据、共享 renderer、Block、导航或交互实现。
- 该修复必须保持 route-agnostic，不得增加 Architecture 专用 selector；批准实现为把 `@media (max-width: 560px)` 下 `.content-title` 从 `clamp(3.2rem, 17vw, 5rem)` 调整为 `clamp(3rem, 16vw, 5rem)`。
- 每篇达到 `implemented + matched` 后，才开始下一篇的视觉精修。

## 4. 本批范围

### 包含

- 四篇公开参考页的桌面和移动结构审计。
- 四个结构化文章数据模块。
- 四组项目自有通用 SVG 资产。
- 四个真实嵌套 HTML 入口。
- page map 注册。
- route registry `dataModule` 与状态推进。
- 完整上一篇／下一篇导航链。
- Vite 多入口构建更新。
- Works 中已有 Deployment 和 Architecture 条目激活。
- Reference override 对四篇新文章的复用验证。
- 每篇独立 Unit、E2E 和视觉验收。
- Domain Basics 底部导航与 Works 视觉的必要重新批准。
- 全量回归、Verification 和 Monitor 更新。

### 明确不包含

- 修改文章 Shell、TOC、复制、图片查看器或 reference loader 的交互合同，除非 freshness 审计发现真实缺陷并先刷新本规格。
- 新 Content Block 类型。
- Markdown、MDX、CMS 或富文本编辑器。
- Dashboard、工具 Demo 或业务状态框架。
- 知识网络、Design System、历史页和 Hero 实验。
- 阶段五完整 Router、Pill Navigation 或 iframe 整合。
- 修改 OS Home 或 Infinite Canvas 行为。
- 自动合并到 `main`。

## 5. 当前 Article Inventory

| Route ID | Local route | Current state | Batch result |
|---|---|---|---|
| `domain-basics` | `/tutorials/domain-basics/` | `implemented + matched` | 保留并更新完整文章导航 |
| `deployment-notes` | `/tutorials/deployment-notes/` | `not-started + no-baseline` | `implemented + matched` |
| `live-sharing-notes` | `/tutorials/live-sharing-notes/` | `not-started + no-baseline` | `implemented + matched` |
| `creator-workflow-notes` | `/tutorials/creator-workflow-notes/` | `not-started + no-baseline` | `implemented + matched` |
| `architecture-to-ai` | `/tutorials/architecture-to-ai/` | `not-started + no-baseline` | `implemented + matched` |

`design-skill-story` 虽然具有文章叙事形式，但 route inventory 将它归类为 `design-showcase`，因此留给 `S4-B5B`。

## 6. 架构

继续使用第二批架构：

```text
nested HTML entry
  → src/content/main.js
  → route id from body[data-route-id]
  → src/content/pages/index.js
  → page data module
  → optional development reference override
  → page validation
  → shared content shell + blocks + interactions
```

新增文章只提供：

- 页面数据。
- 项目自有资产。
- 薄 HTML 入口。
- route／build 注册。
- 页面级测试和视觉基线。

共享基础设施保持单一来源。移动长标题使用同一条 route-agnostic `.content-title` 规则；不通过页面数据插入零宽字符，也不创建逐 route CSS。

## 7. 文件职责

新增：

```text
src/content/pages/deployment-notes.js
src/content/pages/live-sharing-notes.js
src/content/pages/creator-workflow-notes.js
src/content/pages/architecture-to-ai.js

tutorials/deployment-notes/index.html
tutorials/live-sharing-notes/index.html
tutorials/creator-workflow-notes/index.html
tutorials/architecture-to-ai/index.html

public/assets/learning-placeholders/deployment-pipeline.svg
public/assets/learning-placeholders/deployment-rollback.svg
public/assets/learning-placeholders/live-session-timeline.svg
public/assets/learning-placeholders/live-session-room.svg
public/assets/learning-placeholders/creator-loop.svg
public/assets/learning-placeholders/creator-board.svg
public/assets/learning-placeholders/architecture-constraint-map.svg
public/assets/learning-placeholders/architecture-ai-comparison.svg

docs/learning/article-reference-audit.md
```

修改：

```text
src/content/pages/index.js
src/content/pages/domain-basics.js
src/content/content.css
src/portfolio/route-registry.js
vite.config.js
tests/unit/content-pages.test.js
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js
tests/e2e/content-article.spec.js
tests/e2e/works.spec.js
tests/visual/content.visual.spec.js
tests/visual/home.visual.spec.js-snapshots/
docs/learning/internal-route-inventory.md
CLAUDE.md
AGENTS.md
```

除上方已批准的 `src/content/content.css` 单行移动字号修复外，不修改 `src/content/content-shell.js`、`content-blocks.js`、`content-navigation.js`、`content-interactions.js`、`src/home/**` 或 `src/canvas/**`。该例外不授权其他共享样式重构。

## 8. 参考审计合同

实施开始后、编写文章数据前，对四个公开参考页分别记录：

- 桌面 `1440×900` 顶部、中段、底部。
- 移动 `390×844` 顶部和目录状态。
- 页面最大宽度、Section 数、标题层级和段落密度。
- 图片数量、图片比例和代码／步骤／引用／Callout 使用情况。
- 是否存在现有十种 Blocks 无法表达的必要结构。
- 页面独有交互。

记录写入 `docs/learning/article-reference-audit.md`。参考截图和临时下载资产只能保存在 Git 忽略目录，不提交目标人物的原始素材。

如果审计发现页面不再属于 `article`、出现复杂独立应用交互或需要新的 Block 类型：

- 停止实现。
- 将 Monitor 状态改为 `needs-refresh`。
- 更新并重新批准 Spec／Plan。

## 9. 文章系列导航

最终顺序固定为：

```text
Domain Basics
  ↔ Deployment Notes
  ↔ Live Sharing Notes
  ↔ Creator Workflow Notes
  ↔ Architecture to AI
```

数据关系：

| Page | previousRoute | nextRoute |
|---|---|---|
| Domain Basics | `null` | `deployment-notes` |
| Deployment Notes | `domain-basics` | `live-sharing-notes` |
| Live Sharing Notes | `deployment-notes` | `creator-workflow-notes` |
| Creator Workflow Notes | `live-sharing-notes` | `architecture-to-ai` |
| Architecture to AI | `creator-workflow-notes` | `null` |

最终状态下所有中间链接必须真实可访问；起点显示 `Start of series`，终点显示 `End of series`。

## 10. Deployment Notes

定位：代码、步骤和风险控制密度最高的基础教程。

建议 Section：

```text
Define the release target
Prepare the build
Publish safely
Verify and roll back
```

主要 Blocks：

- paragraph。
- code。
- steps。
- callout。
- image。
- link-list。

项目资产：

- deployment pipeline。
- rollback checklist。

页面需要验证多个 code block 的复制行为，以及部署步骤在移动端的阅读顺序。

## 11. Live Sharing Notes

定位：叙事和准备清单为主的活动复盘文章。

建议 Section：

```text
Frame the session
Build a run of show
Keep the room involved
Review the recording
```

主要 Blocks：

- paragraph。
- quote。
- steps。
- callout。
- gallery。
- link-list。

项目资产：

- session timeline。
- room participation map。

页面需要验证长引用、时间顺序和移动目录跳转。

## 12. Creator Workflow Notes

定位：从捕捉信号到复盘复用的创作流程文章。

建议 Section：

```text
Capture useful signals
Shape one clear idea
Publish a working version
Reflect and reuse
```

主要 Blocks：

- paragraph。
- steps。
- gallery。
- link-list。
- callout。
- demo。

项目资产：

- capture-to-publish loop。
- editorial learning board。

Demo 只能指向项目内已实现的学习工具，不创建新的临时应用。

## 13. Architecture to AI

定位：视觉密度最高的图像工作流文章，作为系列终点。

建议 Section：

```text
Translate spatial constraints
Build a visual study
Compare generated directions
Record design decisions
```

主要 Blocks：

- image。
- gallery。
- code。
- quote。
- callout。
- steps。

项目资产：

- architecture constraint map。
- AI direction comparison grid。

页面需要重点验证 gallery、图片查看器、长图比例和移动单列重排。

## 14. 页面数据合同

所有页面继续满足：

```text
routeId
eyebrow
title
summary
cover
sections
previousRoute
nextRoute
```

规则：

- routeId 必须对应 `article` route。
- Section id 页面内唯一并使用 kebab-case。
- 每篇至少四个 Section。
- 每篇至少使用五种批准 Blocks。
- 图片路径只能使用项目资产或开发 reference 资产。
- 外链只使用 HTTPS。
- 内容数据不包含 HTML、script、style 或事件字段。
- page map 必须显式 import 和登记四篇页面。

## 15. Route 与状态推进

每条 route 增加对应 `dataModule`：

```text
deployment-notes
live-sharing-notes
creator-workflow-notes
architecture-to-ai
```

逐页状态：

```text
not-started / no-baseline
→ in-progress / no-baseline
→ in-progress / baseline-captured
→ implemented / matched
```

每次状态变化后重新生成 inventory 并运行 drift check。

## 16. HTML 与构建入口

每个嵌套 HTML 入口：

- 使用自己的 `body[data-route-id]`。
- 加载共享 `/src/content/main.js`。
- 提供独立 `title`、description、OG title 和 OG description。
- 不包含文章正文的重复 HTML。

Vite 最终从四入口增加为八入口：

```text
Home
Works
Infinite Canvas
Domain Basics
Deployment Notes
Live Sharing Notes
Creator Workflow Notes
Architecture to AI
```

## 17. 视觉合同

继续使用 Domain Basics 已批准的 Learning Portfolio 文章视觉系统：

- 暖白纸张背景。
- 深蓝正文。
- 黄色小面积强调。
- Fraunces 标题。
- Noto Sans SC 正文。
- Fira Code 标签和代码。
- 桌面双列文章＋sticky TOC。
- 移动单列文章＋原生 details TOC。

允许页面通过 Block 顺序、图片比例和段落节奏形成差异；不允许每篇创建独立主题、全局 CSS 或不同交互语言。

## 18. 响应式与可访问性

基准：

- `1440×900`。
- `1280×720` 回归。
- `390×844`。

每篇要求：

- document 和 body 横向溢出为 0。
- 目录、复制、图片和导航可键盘操作。
- 可见主要触控目标至少约 44px。
- 图片拥有有效 alt。
- 目录当前 Section 使用 `aria-current`。
- Copy 结果使用 polite live region。
- reduced-motion 不影响内容可达。
- 移动标题规则固定为 `clamp(3rem, 16vw, 5rem)`，以保持原始标题文本不变并让最长单词在 `390×844` 内零溢出。

## 19. Reference Override

现有 reference loader 必须无需修改即可根据 route id 覆盖四篇新文章。

测试至少证明：

- 新 route 使用 `?reference=1` 可以读取允许字段。
- 缺失、HTTP 失败、无效 JSON、无效结构和未知 route 回退 Mock。
- routeId、前后篇关系、pageType、localRoute 和脚本不能被覆盖。
- 默认和 production 路径不请求 reference。

## 20. E2E 合同

每篇至少覆盖：

- 真实路径独立打开。
- 标题、Section 数和主要 Block 存在。
- Back to Works。
- 上一篇／下一篇。
- 桌面 TOC 和移动 TOC。
- 当前 Section。
- 至少一个页面核心交互。
- 1440×900、1280×720、390×844 无横向溢出。
- console error 和 pageerror 为 0。

跨页覆盖：

- 从 Domain Basics 连续导航到系列终点。
- 浏览器 Back 保持正常。
- Works 中 Deployment 和 Architecture 为真实内链。
- Live Sharing 和 Creator Workflow 可通过系列导航和直接路径访问。
- Reference override 对新 route 工作。

## 21. 视觉矩阵

每篇新增五张基线，共 20 张：

```text
deployment-notes-top-1440x900.png
deployment-notes-section-1440x900.png
deployment-notes-bottom-1440x900.png
deployment-notes-top-390x844.png
deployment-notes-toc-open-390x844.png

live-sharing-notes-top-1440x900.png
live-sharing-notes-section-1440x900.png
live-sharing-notes-bottom-1440x900.png
live-sharing-notes-top-390x844.png
live-sharing-notes-toc-open-390x844.png

creator-workflow-notes-top-1440x900.png
creator-workflow-notes-section-1440x900.png
creator-workflow-notes-bottom-1440x900.png
creator-workflow-notes-top-390x844.png
creator-workflow-notes-toc-open-390x844.png

architecture-to-ai-top-1440x900.png
architecture-to-ai-section-1440x900.png
architecture-to-ai-bottom-1440x900.png
architecture-to-ai-top-390x844.png
architecture-to-ai-toc-open-390x844.png
```

额外重新批准：

- `domain-basics-bottom-1440x900.png`，因为 Next 导航变为真实链接。
- 四张 Works 基线，因为 Deployment 和 Architecture 条目变为可打开。

每篇视觉审查通过后才能设置 `matched`。

## 22. Unit 合同

- 五篇页面全部通过 page validator。
- route id、Section id 和前后篇链完整。
- 每篇至少四个 Section 和五种 Blocks。
- page map 返回所有五篇且未知 route 返回 null。
- started／implemented article 都拥有合法 dataModule。
- Works 中已完成的 Article item 解析为真实内链。
- inventory 和 registry 同步。

## 23. 失败与降级

- 单篇数据无效时只显示该页错误外壳和 Back to Works。
- 图片失败显示项目自有文字占位。
- Clipboard、dialog 或 IntersectionObserver 不可用时保持基本阅读能力。
- Reference 失败回退 Mock。
- 单篇失败不得破坏其他文章、Works、Home 或 Canvas。
- 预期降级不得产生未处理异常。

## 24. 建议任务拆分

1. Fresh reference audit 与完整文章链数据合同。
2. Deployment Notes 数据、资产、入口、测试和视觉 matched。
3. Live Sharing Notes 数据、资产、入口、测试和视觉 matched。
4. Creator Workflow Notes 数据、资产、入口、测试和视觉 matched。
5. Architecture to AI 数据、资产、入口、测试和视觉 matched。
6. Works、Domain 导航、Reference、构建与跨页矩阵。
7. 全量回归、Verification、规则和 Monitor 证据。

每个任务遵循失败测试、最小实现、相关验证、diff 审查和独立提交。

## 25. 完成门

只有以下条件全部满足，本批才完成：

- 四篇新文章入口真实存在并进入 `dist`。
- 五篇 Article route 全部 `implemented + matched`。
- 完整前后篇链工作。
- 四篇数据使用现有 Blocks 和共享 Shell。
- 每篇桌面、移动、交互、错误和 overflow 验收通过。
- 20 张新文章基线和必要旧基线经过审查。
- 共享移动标题规则变化后，五篇 Article 的 `top-390x844` 与 `toc-open-390x844` 共 10 张移动基线重新生成并按原生尺寸审查。
- Works、Home 和 Canvas 无回归。
- inventory、Unit、E2E、Canvas 性能、视觉和八入口 build 全部通过。
- 没有修改后续页面类型或阶段五功能。
- 共享基础设施差异仅限 `src/content/content.css` 中已批准的移动 `.content-title` 字号调整；renderer、Blocks、导航和交互保持不变。
- Verification 已提交。
- `CLAUDE.md` 与 `AGENTS.md` 一致。
- implementation worktree 干净。

完成后由 Monitor 登记 `verified`，自动合并到 `feature/works-portfolio`，执行 post-merge gate，再推进到 `S4-B4`。不得自动合并 `main`。
