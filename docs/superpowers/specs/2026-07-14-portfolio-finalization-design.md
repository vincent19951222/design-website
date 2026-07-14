# 阶段四第六批：路由、SEO、视觉矩阵与最终验收设计规格

## 1. 批次目标

阶段四第六批是 Stage 4 的收口批次。它不再创造新的页面类型或产品功能，而是把前五批已经实现的 Works、文章、Dashboard、知识网络、Design System 展示、历史页面、Hero 实验和 Infinite Canvas 纳入一个可机器检查、可重复验证的完成合同。

本批完成后：

- route inventory 中 17 条 route 全部为 implemented + matched。
- Home、Works 与 17 条 internal route 共 19 个真实入口全部进入 Vite build。
- 19 个入口全部具备批准的 SEO／OG 元信息。
- 所有 internal route 可独立打开、刷新并返回 /#works。
- 桌面／移动默认视觉覆盖可以通过一份权威矩阵追踪。
- 既有核心交互视觉、全量 Unit、E2E、Canvas 性能、视觉回归、inventory 和 build 全部通过。
- Stage 4 Verification 提供完整、可复核的提交和测试证据。

本批不实现 Stage 5，不合并 main，也不为前序批次重新设计页面。

## 2. 队列与实施基线

- Monitor 单元：S4-B6。
- 依赖：S4-B5C 已 verified、integrated，且 post-merge gate 通过。
- 实施分支：feature/portfolio-finalization。
- 实施 worktree：E:\Projects\design-website\.worktrees\portfolio-finalization。
- 集成目标：feature/works-portfolio。
- 当前规划可以提前提交和注册，但产品代码、测试和实施 worktree 只能在 Monitor 游标到达 S4-B6 后创建。
- 实施必须从当时最新的 feature/works-portfolio 创建。
- S4-B5C 计划预期集成后拥有 19 个 Vite HTML 入口；真实 Unit、E2E、视觉和构建数量必须从 S4-B5C Verification 与 post-merge gate 读取。

如果 S4-B5C 集成后的 route、入口路径、视觉文件名、测试命令或规则与本规格存在实质差异，先将 S4-B6 标记 needs-refresh 并刷新 Spec／Plan，不得静默修正范围。

## 3. 已批准的产品决策

- 使用“权威 entry manifest + 自动审计脚本 + 现有页面的最小补丁”。
- 不建立 Stage 5 Router，不把多页站改造成 SPA。
- 不重构各页面类型的 renderer、controller 或状态管理。
- 不重新生成已有合格视觉基线，只补矩阵明确缺失的基线。
- B6 可以修复路由接线、返回链接、HTML 元信息、构建输入和测试覆盖。
- B6 不接管前序批次未完成的复杂功能。
- 如果某个 inventory route 在 B5C 集成后仍不是 implemented + matched，先回到拥有该 route 的批次完成或修复，再重新进入 B6。
- Works 中显式 placeholder 且不对应 inventory route 的 Field Notes Collection 可以继续保留；它不属于“遗漏 route”。
- 所有内容继续使用原创通用 Learning Portfolio 文案和项目自有资产。

## 4. 方案比较

### 方案 A：Manifest 驱动的最终审计

建立一个包含 19 个入口的静态 manifest，用同一来源检查：

- route registry。
- source HTML。
- Vite inputs。
- dist 输出。
- SEO／OG。
- 默认桌面／移动视觉基线。

优点：

- 验收合同明确。
- CI 和本地都可重复。
- 不需要重写现有页面。
- 后续 Stage 5 可以复用审计结果。

代价：

- 需要维护一个收口专用 manifest。
- 上游入口变化时必须显式更新。

本批采用方案 A。

### 方案 B：逐文件人工检查

优点是初始代码少；缺点是容易漏 route、漏 meta、漏截图，无法形成稳定完成门，因此拒绝。

### 方案 C：借收口重建统一 Router 和页面 Shell

可能减少长期重复，但会引入 Stage 5 范围、扩大回归面并破坏独立入口，因此拒绝。

## 5. 最终 19 Entry 合同

### 平台入口

| ID | Local route | Source HTML | Dist HTML |
|---|---|---|---|
| home | / | index.html | dist/index.html |
| works | /works.html | works.html | dist/works.html |
| infinite-canvas | /infinite-canvas.html | infinite-canvas.html | dist/infinite-canvas.html |

### Article

| ID | Local route | Source HTML |
|---|---|---|
| domain-basics | /tutorials/domain-basics/ | tutorials/domain-basics/index.html |
| deployment-notes | /tutorials/deployment-notes/ | tutorials/deployment-notes/index.html |
| live-sharing-notes | /tutorials/live-sharing-notes/ | tutorials/live-sharing-notes/index.html |
| creator-workflow-notes | /tutorials/creator-workflow-notes/ | tutorials/creator-workflow-notes/index.html |
| architecture-to-ai | /tutorials/architecture-to-ai/ | tutorials/architecture-to-ai/index.html |

### Dashboard

| ID | Local route | Source HTML |
|---|---|---|
| learning-system | /dashboards/learning-system/ | dashboards/learning-system/index.html |
| local-tool-builder | /tools/local-tool-builder/ | tools/local-tool-builder/index.html |
| personal-learning-dashboard | /dashboards/personal-learning/ | dashboards/personal-learning/index.html |

### Special pages

| ID | Local route | Source HTML |
|---|---|---|
| knowledge-library-network | /knowledge-library-network.html | knowledge-library-network.html |
| learning-design-system | /design-system/ | design-system/index.html |
| components-preview | /design-system/components-preview.html | design-system/components-preview.html |
| readme-cards | /design-system/readme-cards.html | design-system/readme-cards.html |
| design-skill-story | /design-system/design-skill-story.html | design-system/design-skill-story.html |
| interface-archive-v1 | /interface-archive-v1.html | interface-archive-v1.html |
| interface-archive-v2 | /interface-archive-v2.html | interface-archive-v2.html |
| hero-type-playground | /hero-type-playground.html | hero-type-playground.html |

manifest 必须显式记录 inputName、routeId、localRoute、sourceHtml、distHtml、title、description、readySelector、requiresBackToWorks、desktopBaseline 和 mobileBaseline。

## 6. Route 完成合同

17 条 registry route 必须：

- id 唯一。
- localRoute 唯一。
- implementationStatus 为 implemented。
- visualStatus 为 matched。
- 非 Canvas route 拥有其页面类型要求的 dataModule。
- localRoute、manifest 和 Vite entry 一致。

B6 只修复：

- route 已实现但 registry 状态未同步。
- source HTML／Vite input／dist 路径接线遗漏。
- 返回 Works 链接遗漏。
- Works internal item 未根据 implemented route 激活。

B6 不修复：

- 缺少整页 renderer。
- 缺少批准核心交互。
- 页面仍处于 in-progress。
- 视觉尚未达到 owning batch 的 matched 门。

以上复杂缺口必须退回 B3、B4、B5A、B5B 或 B5C。

## 7. 返回 Works 与导航合同

- 17 条 internal route 都必须有可键盘访问的 data-back-to-works 元素。
- href 固定为 /#works。
- 触控目标至少约 44×44px。
- Browser Back 保持真实多页行为。
- Home 和 Works 不需要 Back to Works。

Infinite Canvas 当前品牌链接属于已知接线缺口。本批将：

- 保留品牌视觉和 toolbar 位置。
- 把品牌 href 从 # 改为 /#works。
- 增加 data-back-to-works。
- aria-label 改为“返回 Works”语义。
- 不修改 Canvas state、pan、zoom、cards、connections 或 persistence。

## 8. SEO／OG 合同

19 个 source HTML 全部必须包含：

- 非空 title。
- 非空 meta name=description。
- link rel=icon。
- meta property=og:title。
- meta property=og:description。
- meta property=og:image。

规则：

- title 与 manifest 完全一致。
- description 是原创、通用页面摘要。
- favicon 使用项目自有 /assets/ 路径。
- og:image 使用项目自有 /assets/ 路径。
- 不使用公开参考站 URL、头像、Logo 或个人资产。
- 不引入 canonical、JSON-LD、analytics 或社交 SDK；这些不属于当前总规划完成门。

新增共享资产：

~~~text
public/assets/learning-placeholders/stage-four-mark.svg
public/assets/learning-placeholders/stage-four-og.svg
~~~

页面已有合格项目 favicon／OG image 时可以保留；缺失项使用上述共享资产。

## 9. Entry Audit 架构

新增：

~~~text
scripts/stage-four-entry-manifest.mjs
scripts/check-stage-four-entries.mjs
tests/unit/stage-four-entry-manifest.test.js
docs/learning/stage-four-entry-audit.md
~~~

stage-four-entry-manifest.mjs 是 19 entry 的唯一收口来源。

check-stage-four-entries.mjs 检查：

- manifest 恰好 19 项。
- 17 个 routeId 与 PORTFOLIO_ROUTES 一一对应。
- source HTML 存在。
- Vite input 恰好覆盖 19 个 source HTML。
- registry route 全部 implemented + matched。
- Works internal items 全部解析为真实链接。
- 每个 source HTML 满足 SEO／OG 合同。
- 使用 --dist 时每个 dist HTML 存在。

docs/learning/stage-four-entry-audit.md 由脚本生成，记录入口、route 状态、SEO 状态、source 和 dist 路径。

## 10. 最终核心视觉矩阵

矩阵要求 19 个入口各有一张 1440×900 默认状态和一张 390×844 默认／等价移动状态，共 38 个核心覆盖项。

### 平台

~~~text
home-desktop-1440x900.png
home-desktop-390x844.png
works-1440x900.png
works-390x844.png
canvas-1440x900.png
canvas-390x844.png
~~~

Canvas 390×844 是当前已知缺失项，本批新增。

### Article

~~~text
domain-basics-top-1440x900.png
domain-basics-top-390x844.png
deployment-notes-top-1440x900.png
deployment-notes-top-390x844.png
live-sharing-notes-top-1440x900.png
live-sharing-notes-top-390x844.png
creator-workflow-notes-top-1440x900.png
creator-workflow-notes-top-390x844.png
architecture-to-ai-top-1440x900.png
architecture-to-ai-top-390x844.png
~~~

### Dashboard

~~~text
learning-system-default-1440x900.png
learning-system-default-390x844.png
local-tool-builder-default-1440x900.png
local-tool-builder-default-390x844.png
personal-learning-dashboard-default-1440x900.png
personal-learning-dashboard-default-390x844.png
~~~

### Knowledge Network

~~~text
knowledge-network-default-1440x900.png
knowledge-network-list-390x844.png
~~~

### Design Showcase

~~~text
learning-design-system-default-1440x900.png
learning-design-system-default-390x844.png
components-preview-default-1440x900.png
components-preview-default-390x844.png
readme-cards-default-1440x900.png
readme-cards-default-390x844.png
design-skill-story-default-1440x900.png
design-skill-story-default-390x844.png
~~~

### History

~~~text
interface-archive-v1-1440x900.png
interface-archive-v1-390x844.png
interface-archive-v2-1440x900.png
interface-archive-v2-390x844.png
hero-playground-editorial-1440x900.png
hero-playground-editorial-390x844.png
~~~

## 11. 视觉矩阵审计

新增：

~~~text
scripts/check-stage-four-visual-matrix.mjs
docs/learning/stage-four-visual-matrix.md
~~~

脚本：

- 从 entry manifest 读取 38 个核心 baseline 名称。
- 在 tests/visual/**-snapshots/ 查找对应 Windows Chromium PNG。
- 生成 route → desktop → mobile → owning visual spec 的 Markdown。
- 缺少任一 PNG 时退出非零。

现有交互状态仍由 owning visual spec 负责并通过完整 npm run test:visual 执行。B6 不删除、不合并或重命名前序交互基线。

S4-B5C 预期视觉总数为 111，本批新增 Canvas mobile 后预期为 112。真实 launch baseline 如果不同，刷新 Plan 中的字面数量，但 38 项核心矩阵合同不变。

## 12. 最终 E2E 矩阵

新增 stage-four-final.spec.js。

19 个入口分别验证：

- direct load HTTP 成功。
- manifest title。
- description、favicon、OG title、OG description、OG image 存在。
- readySelector 可见。
- console error 和 pageerror 为 0。
- 1440×900 与 390×844 document／body 横向溢出为 0。

17 条 internal route 额外验证：

- data-back-to-works 可见。
- href 为 /#works。
- 点击后进入 Works。
- browser Back 返回原 route。

Home 和 Works 验证各自主要 mount；不伪造返回链接。

## 13. 响应式与可访问性

- 1440×900、1280×720 和 390×844 全量既有测试继续通过。
- 19-entry 最终矩阵至少覆盖 1440×900 与 390×844。
- 所有可见返回链接至少约 44px。
- SEO 补丁不改变页面内容顺序。
- Canvas 返回链接沿用现有 toolbar 品牌目标，不增加漂浮覆盖控件。
- reduced-motion 既有路径继续通过。

## 14. 最终测试门

### Unit

- 19-entry manifest 唯一且完整。
- 17 route 与 manifest 一一对应。
- Vite inputs 与 manifest 一致。
- SEO 字段非空且使用项目路径。
- 核心视觉矩阵恰好 38 项。
- Works internal items 全部可解析。
- intentional placeholder 不被误判为 route gap。

### E2E

- 19-entry final matrix。
- 17 条 return-to-Works 和 browser Back。
- 全部 owning batch E2E。
- console/pageerror 0。
- overflow 0。

### Visual

- 新增 Canvas 390×844。
- 38 项核心 baseline 文件检查。
- 全量 owning visual specs。
- 预计 112 项视觉测试，实际以刷新后的 S4-B5C baseline + 1 为准。

### Build

- inventory drift check。
- stage-four entry check。
- stage-four visual matrix check。
- Vite build。
- dist entry check。
- 恰好 19 个批准 HTML 输入。

### Regression

- Home 全量。
- Works 全量。
- Infinite Canvas Unit、E2E、视觉和性能。
- Articles、Dashboards、Knowledge Network、Design Showcase、History 全量。

## 15. 失败与处理

- route 未 implemented + matched：停止 B6，退回 owning batch。
- entry manifest 与 route registry 不一致：修复接线或刷新文档。
- Vite input 缺失：增加批准 entry 的 input，不创建新 route。
- SEO 缺失：使用项目共享 asset 和 manifest copy 补齐。
- baseline 缺失：确认 owning visual test；只有 Canvas mobile 是已批准新增基线。
- baseline 视觉失败：判断为真实回归后修改 owning page 的最小相关样式，重新审查受影响截图。
- 公开参考变化不影响本批；B6 不再重新追踪参考站视觉。
- 任一修复不得产生未处理异常或横向溢出。

## 16. 明确不包含

- 新 route 或新 page type。
- 重做任何已 matched 页面。
- Stage 5 Router、统一 iframe、Pill Navigation 或个人化。
- CMS、Markdown 平台、后台、认证、数据库或网络 API。
- analytics、cookie banner、canonical 或 JSON-LD。
- 新增复杂页面交互。
- 删除 Field Notes Collection intentional placeholder。
- 自动合并 main。

## 17. 建议任务拆分

1. S4-B5C freshness、19-entry 和 17-route 完成审计。
2. Entry manifest、route/Vite/Works checker 和生成 audit。
3. SEO／OG checker、共享资产与 19-entry metadata 收口。
4. Canvas Back to Works 与最终导航矩阵。
5. Visual manifest、Canvas mobile baseline 和 38-core matrix checker。
6. 19-entry final E2E、dist 检查和全量视觉复核。
7. 全量 gate、Stage 4 Verification、规则同步和 Monitor handoff。

每个产品或测试任务遵循失败测试、最小实现、相关验证、diff 审查和独立提交。

## 18. 完成门

只有以下条件全部满足，Stage 4 才可完成：

- S4-B5C integrated 且 post-merge gate passed。
- 19-entry manifest、source HTML、Vite 和 dist 一致。
- 17 条 registry route 全部 implemented + matched。
- 19 个入口全部满足 SEO／OG。
- 17 条 internal route 全部可返回 Works。
- 38 项核心视觉矩阵完整。
- Canvas 390×844 baseline 经过审查。
- 全量 Unit、E2E、Canvas 性能、视觉、inventory 和 build 通过。
- Verification 记录真实测试数量、19 entries、112 或刷新后的视觉总数和提交证据。
- CLAUDE.md 与 AGENTS.md SHA-256 一致。
- implementation worktree 干净。

完成后由 Monitor：

- 登记 S4-B6 verified。
- 非快进合并到 feature/works-portfolio。
- 执行最终 post-merge gate。
- 将 currentCursor 改为 complete。
- 将 monitorState 改为 stage-four-complete。

不得自动创建 Stage 5 文档，不得自动合并 main。
