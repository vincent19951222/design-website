# 阶段四第四批：App／Dashboard 页面设计规格

## 1. 批次目标

阶段四第四批完成 route inventory 中全部三条 dashboard 路线，把 Learning Portfolio 从静态 Works 与长文模块扩展为可独立打开、可操作、可响应式重排并经过视觉验收的轻量应用页面。

本批完成后：

- Learning System、Local Tool Builder、Personal Learning Dashboard 三条路线全部达到 implemented + matched。
- 三个真实静态路径可独立打开、刷新和构建。
- Works 中 Learning System、Local Tool Builder、Personal Learning Dashboard 三个条目变为真实同站内链。
- 页面共享 Learning Portfolio 的导航、Token 和交互语义，但每页保留独立信息架构、Mock 数据与状态。
- 标签、筛选、展开／折叠、局部视图切换和引导流程都有真实、确定、可测试的行为。
- 1440×900、1280×720 和 390×844 均可操作，移动端采用重新编排而不是桌面等比缩小。

本批不实现知识网络、Design System 展示、历史页面、Hero playground、阶段五 Router、登录、后台、实时服务、持久化或后端。

## 2. 队列与实施基线

- 阶段四集成分支：feature/works-portfolio。
- 本次参考漂移刷新基线：`a30b9a7`。
- Stage 4 Monitor 当前游标：S4-B4。
- S4-B4 依赖 S4-B3。
- S4-B3 已通过 Verification、非快进合并和 post-merge gate，并以 `integrated` 状态解除 S4-B4 启动依赖。
- 建议实施分支：feature/portfolio-dashboards。
- 建议实施 worktree：E:\Projects\design-website\.worktrees\portfolio-dashboards。
- 实施必须从当时最新的 feature/works-portfolio 创建，不能从本规格提交静默开始。
- S4-B3 实际集成基线为 22 个 Unit 文件／145 项 Unit、166 项 E2E、1 项 Canvas 性能、63 项视觉回归和八入口构建；证据来自 Monitor 登记的 merge `60bf608` 与 passing post-merge gate。

如果 S4-B3 集成后的 route registry、Works 数据、构建入口、测试计数或共享视觉合同与本规格假设不一致，先执行 freshness refresh，不直接实施。

## 3. 已批准的产品决策

- 使用“共享 Dashboard Shell + 共享可访问交互原语 + 每页独立 composition/controller/data”。
- 不创建万能配置驱动 Dashboard renderer。
- 不复制三份导航、字体加载、错误外壳和基础控件。
- 每页状态保留在内存中，刷新恢复批准的默认状态。
- 不使用 localStorage、sessionStorage、IndexedDB、cookie 或 URL 状态同步。
- 页面不请求网络、不依赖 API、不模拟登录和云同步。
- Mock 内容采用原创、通用、English-first Learning Portfolio 数据。
- 参考公开页面的信息密度、区块比例、控制层级和移动重排，不复制 Esther 的个人经历、文字、图片或品牌资产。
- 2026-07-14 双视口复核确认：公开 Learning System 与 Local Tool Builder 已变为长篇叙事页面，Personal Learning Dashboard 仍为交互式看板；该事实必须原样记录，不能把不存在的公开交互写入审计证据。
- 公开页面不是本地 route taxonomy 或交互需求的权威来源。三条本地 route 继续保留已批准的 dashboard pageType 和交互合同；前两条公开长文仅提供排版节奏、信息密度、留白、图文比例和移动阅读顺序参考。
- Learning System 的 system views／guided workflow、Local Tool Builder 的 tabs／filters／expand panels，以及 Personal Learning Dashboard 的 tabs／filters／view switch 仍以本规格和 route inventory 为产品权威，不复制公开页面内容或品牌资产。
- 实施和视觉批准顺序固定为 Learning System → Local Tool Builder → Personal Learning Dashboard。
- 前一页达到 implemented + matched 后，才开始下一页的视觉精修。

## 4. 方案比较

### 方案 A：共享外壳与原语、页面独立组合

共享 Back to Works、skip link、页头、字体、错误边界、tabs、filters、accordion、view toggle 和 live region；三个页面分别组织数据、状态、布局和事件。

优点：

- 避免重复基础行为。
- 页面差异仍然清晰。
- 单元测试可以覆盖纯状态与共享控件。
- 不需要业务框架或配置 DSL。

代价：

- 页面 composition 仍需分别实现。
- 共用原语接口需要保持克制。

本批采用方案 A。

### 方案 B：通用配置驱动 Dashboard renderer

所有页面由一个大型 schema 生成。

优点是新增页面速度快；缺点是为三页建立虚构业务框架、页面差异难表达、调试成本高，违反 YAGNI，因此拒绝。

### 方案 C：三个完全独立页面

优点是页面自由度最高；缺点是 tabs、筛选、导航、可访问性和错误处理重复，后续修复容易漂移，因此拒绝。

## 5. 本批 Route Inventory

| Route ID | Local route | Source interaction | Batch result |
|---|---|---|---|
| learning-system | /dashboards/learning-system/ | system views、guided workflow | implemented + matched |
| local-tool-builder | /tools/local-tool-builder/ | tabs、filters、expand panels | implemented + matched |
| personal-learning-dashboard | /dashboards/personal-learning/ | tabs、filters、view switch | implemented + matched |

三条 route 最终增加同名 dataModule。

## 6. 参考审计合同

实施开始后，在编写页面数据和视觉细节前重新审计：

~~~text
https://hiesther.me/tutorials/人生系统/
https://hiesther.me/tutorials/Build-Your-Own-Tool/
https://hiesther.me/tutorials/personal-dashboard/
~~~

每条路线记录：

- HTTP 结果。
- 1440×900 和 390×844 的结构。
- 页面最大宽度、主要列数和重排方式。
- 当前公开页面类型，以及实际存在的导航、tabs、filters、accordion、view switch；不存在的控件必须明确记录为零，不能虚构 changed state。
- 首屏信息密度、卡片／列表比例和主要留白。
- 对真实交互页记录核心状态变化前后；对叙事页记录标题层级、阅读长度、图文节奏和移动阅读顺序。
- 是否出现本规格未覆盖的复杂业务交互。

记录写入 docs/learning/dashboard-reference-audit.md。临时截图只能放在 Git 忽略目录 .superpowers/reference/stage-four-dashboards/。

本次刷新接受以下已验证漂移，不再把它本身视为停止条件：

- Learning System：HTTP 200；1440×900／390×844 页面高度约 6,359px／7,922px；18 个标题；0 buttons、links、inputs 或 tabs。
- Local Tool Builder：HTTP 200；1440×900／390×844 页面高度约 7,857px／6,845px；21 个标题；0 buttons、links、inputs 或 tabs。
- Personal Learning Dashboard：HTTP 200；仍有 50 buttons、17 links 和 18 inputs，可作为真实交互密度参考。
- 三条公开页面在两个审计视口均无横向溢出。

只有当后续公开变化或本地实现事实要求实时服务、复杂编辑器、图谱、拖拽编排、新页面类型、修改前序 Article renderer，或无法在既有批准范围内实现三条本地交互合同时：

- 停止实施。
- 由 Monitor 将 S4-B4 标记为 needs-refresh。
- 更新并重新批准 Spec／Plan。

本批不为 Dashboard 增加运行时 reference loader；公开参考只用于事实审计、视觉方向和信息结构启发，不决定本地产品分类，也不覆盖本规格的交互合同。

## 7. 架构

~~~text
nested HTML entry
  → src/dashboards/main.js
  → body[data-route-id]
  → src/dashboards/pages/index.js
  → route-specific page module
  → shared shell + shared controls
  → route-specific controller and renderer
~~~

职责边界：

- dashboard-page.js：验证通用页面元数据和安全数据边界。
- dashboard-shell.js：skip link、Back to Works、页头、main、错误状态和 live region。
- dashboard-controls.js：tabs、filter group、accordion、view toggle 的 DOM 与 ARIA 合同。
- dashboard-state.js：共享纯状态辅助函数，不持有全局状态。
- dashboard-interactions.js：键盘 tabs、click 委托和控制器挂载。
- pages/*.js：每页 Mock 数据、初始状态、纯 reducer、composition 和页面专属渲染。
- dashboards.css：共享 Token、排版、布局和控件。
- 页面 CSS：只包含该页面独有的 composition，不污染 Works、文章、Home 或 Canvas。

不复用文章 renderer，不修改 OS window manager，不引入第三方组件库。

## 8. 文件结构

新增共享文件：

~~~text
src/dashboards/main.js
src/dashboards/dashboard-page.js
src/dashboards/dashboard-shell.js
src/dashboards/dashboard-controls.js
src/dashboards/dashboard-state.js
src/dashboards/dashboard-interactions.js
src/dashboards/dashboards.css
src/dashboards/pages/index.js
~~~

新增页面文件：

~~~text
src/dashboards/pages/learning-system.js
src/dashboards/pages/local-tool-builder.js
src/dashboards/pages/personal-learning-dashboard.js
src/dashboards/learning-system.css
src/dashboards/local-tool-builder.css
src/dashboards/personal-learning-dashboard.css
~~~

新增入口：

~~~text
dashboards/learning-system/index.html
tools/local-tool-builder/index.html
dashboards/personal-learning/index.html
~~~

新增项目资产：

~~~text
public/assets/learning-placeholders/learning-system-map.svg
public/assets/learning-placeholders/tool-builder-workbench.svg
public/assets/learning-placeholders/personal-learning-board.svg
~~~

修改：

~~~text
src/portfolio/route-registry.js
vite.config.js
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js
tests/e2e/entries.spec.js
tests/e2e/works.spec.js
tests/visual/home.visual.spec.js-snapshots/
docs/learning/internal-route-inventory.md
CLAUDE.md
AGENTS.md
~~~

新增测试：

~~~text
tests/unit/dashboard-page.test.js
tests/unit/dashboard-state.test.js
tests/unit/dashboard-pages.test.js
tests/e2e/dashboards.spec.js
tests/visual/dashboards.visual.spec.js
tests/visual/dashboards.visual.spec.js-snapshots/
~~~

## 9. 共享页面合同

每页数据至少包含：

~~~text
routeId
eyebrow
title
summary
cover
initialState
~~~

通用规则：

- routeId 必须对应 dashboard route。
- cover 只允许 /assets/ 下的项目资产。
- 文本数据不包含 HTML、script、style、事件字段或 javascript URL。
- 页面 module 显式导出 page、reducer 和 renderContent。
- pages/index.js 显式 import 和注册三页。
- 未知 route 返回 null。
- 页面初始化失败时渲染 Dashboard unavailable、Back to Works 和可读错误摘要，不抛未处理异常。

## 10. 共享 Dashboard Shell

Shell 提供：

- skip link，目标为 main。
- Back to Works，href 固定为 /#works。
- breadcrumb／eyebrow。
- H1、summary 和项目自有 cover。
- main content mount。
- polite live region。
- 无效数据和初始化失败状态。

视觉系统：

- 暖白／cream 页面背景。
- 深蓝正文和边框。
- 黄色只用于焦点、活动状态和少量强调。
- Fraunces 用于主标题。
- Noto Sans SC 用于正文。
- Fira Code 用于标签、状态和控制说明。
- 禁止玻璃拟态、蓝紫渐变、大面积阴影和卡片嵌套卡片。

## 11. 共享控件合同

### Tabs

- 使用 role=tablist、role=tab 和 role=tabpanel。
- active tab 使用 aria-selected=true 和 tabindex=0。
- 其他 tab tabindex=-1。
- ArrowLeft／ArrowRight 循环移动焦点和激活。
- Home／End 激活首末 tab。
- click 与键盘产生同一状态结果。
- 不与普通按钮语义混用。

### Filters

- 使用 button group 和 aria-pressed。
- 本批使用单选 filter；再次点击 active filter 不取消到无筛选。
- All 始终可恢复完整数据。
- 更新结果数并通过 polite live region 通知。

### Accordion

- button 控制 panel。
- aria-expanded 与 aria-controls 同步。
- Local Tool Builder 同时只展开一个详情。
- 再次点击当前项可全部收起。
- 折叠不删除所选 tool。

### View Toggle

- 使用两个普通按钮和 aria-pressed。
- Personal Learning Dashboard 支持 grid 和 list。
- 切换不改变筛选、tab 或数据顺序。
- 移动端 grid 仍为单列，但视觉密度和字段排列与 list 不同。

## 12. Learning System

定位：以“捕捉—连接—实践—复盘”为核心的个人学习系统面板。

默认状态：

~~~text
activeView: today
activeWorkflowStep: capture
completedStepIds: []
~~~

视图：

- Today：今天的重点、待处理信号和下一次实践。
- Projects：三个通用学习项目及其当前阶段。
- Review：本周复盘问题和已完成学习循环。

引导流程：

~~~text
capture → connect → practice → reflect
~~~

行为：

- tabs 切换 Today／Projects／Review。
- workflow step button 可直接查看步骤。
- Continue 完成当前步骤并前进。
- Back 返回上一步但不撤销完成记录。
- 最后一步完成后显示 Cycle complete，Continue disabled。
- Restart 只重置 workflow，不改变 activeView。
- live region 宣布当前步骤和完成状态。

不实现任务编辑、日历同步、账号、云端数据或持久化。

## 13. Local Tool Builder

定位：浏览通用本地学习工具、查看结构、选择模式并生成确定性预览的轻量 workbench。

默认状态：

~~~text
activeTab: explore
activeCategory: all
expandedToolId: null
selectedToolId: brief-builder
mode: compact
~~~

tabs：

- Explore。
- Configure。
- Preview。

分类：

- All。
- Writing。
- Research。
- Planning。

Mock tools：

- Brief Builder。
- Reading Synthesizer。
- Decision Log。
- Practice Planner。

行为：

- category filter 只影响 Explore 列表。
- filter 后显示结果计数；当前四个批准分类都至少保留一个结果。
- tool row 展开显示 Inputs、Output 和 Best for。
- 同时只展开一个 row。
- Select tool 更新 selectedToolId 并进入 Configure。
- Configure 在 Compact／Guided 两种模式间切换。
- Preview 根据 selectedToolId 和 mode 显示固定、可预测的步骤列表。
- Back to Explore 保留 filter 和 selected tool。

不执行代码、不调用模型、不生成文件、不下载模板、不接受任意 HTML。

## 14. Personal Learning Dashboard

定位：以项目、笔记和复盘三个视角浏览通用学习数据。

默认状态：

~~~text
activeTab: projects
statusFilter: all
topicFilter: all
viewMode: grid
~~~

tabs：

- Projects。
- Notes。
- Review。

Projects 数据：

- 六个原创通用项目。
- status：active、paused、complete。
- topic：design、engineering、writing。
- 每项包含 title、summary、nextAction、progress 和 updatedLabel。

行为：

- status 和 topic 两组单选 filter 共同过滤 Projects。
- grid/list 切换保留 filter 和排序。
- 组合筛选无结果时显示 empty state 和 Clear filters。
- 切换 Notes／Review 保留 Projects 的 filter 和 viewMode。
- Notes 提供按 topic 分组的静态摘要。
- Review 提供与真实项目数据关联的完成项、阻塞项和下周问题，不添加无关统计数字。
- live region 宣布项目结果数、view mode 和清除筛选结果。

不实现项目 CRUD、拖动排序、图表库、同步或持久化。

## 15. 响应式合同

基准：

- 1440×900：主要桌面。
- 1280×720：小桌面。
- 390×844：移动可操作路径。

共享规则：

- document 和 body 横向溢出为 0。
- 可见主要触控目标至少约 44×44px。
- 页面 header、controls 和主要内容按顺序重排。
- 不隐藏功能或数据来适配手机。
- reduced-motion 关闭非必要位移；状态变化和内容可达性不变。

Learning System 移动：

- summary、tabs、workflow、内容顺序纵向排列。
- workflow steps 使用两列或单列按钮，不绘制被压缩的横向流程线。

Local Tool Builder 移动：

- Explore 列表、详情和 Configure／Preview 依次单列。
- filters 可换行，不依赖横向滚动。

Personal Learning Dashboard 移动：

- filters 分组纵向排列。
- grid 为单列摘要卡。
- list 为紧凑行，字段上下排列。

## 16. 可访问性

- 页面使用 header、nav、main、section 和语义标题层级。
- skip link 可见于 focus。
- tabs 完整支持 click、Arrow、Home 和 End。
- filter 和 view buttons 使用 aria-pressed。
- accordion button 使用 aria-expanded 与 aria-controls。
- panel 的 aria-labelledby 连接到控制按钮。
- 结果变化使用 polite live region。
- hover 状态有 focus-visible 等价。
- cover 和页面内图像拥有有效 alt。
- disabled button 仍有可理解的可见标签。
- empty state 包含恢复操作。
- reduced-motion 不改变状态流。

## 17. 导航与 Works

每页：

- Back to Works 固定进入 /#works。
- 浏览器 Back 保持真实多页行为。
- 入口可以直接打开和刷新。

三条 route 进入 implemented 后，Works 条目变为：

~~~text
learning-system → /dashboards/learning-system/
tool-builder → /tools/local-tool-builder/
learning-dashboard → /dashboards/personal-learning/
~~~

Works 只根据 route registry 的 implementationStatus 激活，不增加特殊判断。

## 18. Route 状态推进

每页状态：

~~~text
not-started / no-baseline
→ in-progress / no-baseline
→ in-progress / baseline-captured
→ implemented / matched
~~~

规则：

- 创建 data module、entry 和 route 注册后仍为 in-progress。
- Unit、E2E、桌面、移动和核心交互通过后才可 implemented。
- baseline 截图未经逐张审查只能 baseline-captured。
- 五张页面基线全部批准后才可 matched。
- 每次状态变化后重新生成 inventory 并运行 drift check。

## 19. HTML 与构建入口

每个入口：

- 使用独立 body[data-route-id]。
- 加载共享 /src/dashboards/main.js。
- 提供独立 title、description、OG title、OG description 和项目 favicon。
- 不重复页面正文 HTML。

S4-B3 完成后预计八入口，本批最终增加到十一入口：

~~~text
Home
Works
Infinite Canvas
五篇 Article
Learning System
Local Tool Builder
Personal Learning Dashboard
~~~

## 20. SEO 与项目资产

每页 title、description、OG title 和 OG description 使用通用 Learning Portfolio 内容。

本批新增三个项目自有 SVG：

- learning-system-map.svg：四步学习循环与三种视图。
- tool-builder-workbench.svg：Explore、Configure、Preview 工作台。
- personal-learning-board.svg：项目、笔记和复盘区域。

不得提交公开参考页截图、个人头像、Logo、原始插图或品牌资产。

## 21. Unit 合同

- dashboard page validator 接受合法 dashboard route。
- 未知 route、非 dashboard route、无效 cover 和不安全字段被拒绝。
- tabs 的循环、Home／End 和初始选择结果正确。
- 单选 filter 不产生无选择状态。
- accordion 同时最多一个展开项。
- view mode 只允许 grid／list。
- Learning System reducer 的视图、前进、后退、完成和重置正确。
- Local Tool Builder reducer 的 tab、filter、展开、选择、mode 和 preview 正确。
- Personal Learning Dashboard reducer 的 tab、双筛选、clear 和 view mode 正确。
- filterItems 保持原始顺序且不修改源数组。
- pages map 返回三页，未知 route 返回 null。
- started／implemented dashboard route 必须拥有合法 dataModule。
- Works 三个 Dashboard 条目在 implemented 后解析为真实同站内链。
- inventory 与 registry 同步。

## 22. E2E 合同

共享：

- 三个真实路径独立打开、刷新和返回 Works。
- 页面 H1、main 和默认状态正确。
- browser Back 正常。
- 1440×900、1280×720、390×844 无横向溢出。
- 触控目标达标。
- keyboard tabs 可操作。
- reduced-motion 可完成主要路径。
- console error 和 pageerror 为 0。

Learning System：

- 切换三种视图。
- Continue／Back／Restart 状态正确。
- 最后一步只完成一次。

Local Tool Builder：

- tabs、category filter 和结果数正确。
- accordion 单开和再点关闭。
- Select、mode 和 Preview 组合正确。
- filter 后不会丢失 selected tool。

Personal Learning Dashboard：

- tabs 切换。
- status + topic 组合筛选。
- grid/list 保留筛选。
- empty state 和 Clear filters。

Works：

- 三个 Dashboard 条目均为真实 href。
- 打开后显示对应 app。

## 23. 视觉矩阵

每页五张，共十五张：

~~~text
learning-system-default-1440x900.png
learning-system-workflow-1440x900.png
learning-system-default-1280x720.png
learning-system-default-390x844.png
learning-system-workflow-390x844.png

local-tool-builder-default-1440x900.png
local-tool-builder-filtered-1440x900.png
local-tool-builder-default-1280x720.png
local-tool-builder-default-390x844.png
local-tool-builder-preview-390x844.png

personal-learning-dashboard-default-1440x900.png
personal-learning-dashboard-list-filtered-1440x900.png
personal-learning-dashboard-default-1280x720.png
personal-learning-dashboard-default-390x844.png
personal-learning-dashboard-empty-390x844.png
~~~

额外重新批准四张 Works 基线，因为三个 placeholder 变为真实链接：

~~~text
works-1440x900.png
works-1280x720.png
works-390x844.png
works-item-focus-1440x900.png
~~~

视觉审查必须确认：

- 页面之间共享视觉语言但不共享相同版式。
- 控件活动状态清楚。
- 不存在卡片嵌套卡片。
- 1280×720 首屏仍保留主要任务。
- 390×844 控件、内容和恢复操作完整。

## 24. 失败与降级

- 未知 route 显示 Dashboard unavailable 和 Back to Works。
- 页面数据无效只影响当前入口。
- filter 无结果显示 empty state，不抛异常。
- 初始 selected tool 缺失时回退第一个合法 tool。
- 当前 accordion item 被 filter 隐藏时自动折叠。
- 不支持 matchMedia 时仍保留完整内容。
- 任一预期降级不得产生 console error 或 pageerror。

## 25. 明确不包含

- 知识网络及其 SVG 图谱。
- Design System、ReadMe Cards、Components Preview 和 Design Story。
- 历史版本和 Hero playground。
- 阶段五 Router、Pill Navigation、统一 iframe 整合和个人化。
- 登录、注册、权限、后台、数据库和网络 API。
- localStorage、sessionStorage、IndexedDB 或云同步。
- 任意代码执行、AI 调用、文件生成或下载。
- 项目 CRUD、拖动排序、复杂图表和数据导入。
- 修改 OS Home、Infinite Canvas、文章 renderer 或 reference loader。

## 26. 建议任务拆分

1. Freshness 与三页参考审计。
2. Dashboard 数据合同、共享状态纯函数和 pages map。
3. 共享 Shell、controls、keyboard 与错误外壳。
4. Learning System 静态结构、状态和 E2E。
5. Learning System 视觉 matched。
6. Local Tool Builder 静态结构、状态和 E2E。
7. Local Tool Builder 视觉 matched。
8. Personal Learning Dashboard 静态结构、状态和 E2E。
9. Personal Learning Dashboard 视觉 matched、Works 激活与旧基线重批。
10. 跨页面响应式、构建、全量回归和 Verification。

每个产品任务遵循失败测试、最小实现、相关验证、diff 审查和独立提交。

## 27. 完成门

只有以下条件全部满足，本批才完成：

- S4-B3 已 integrated 且 post-merge gate 通过。
- 三条 Dashboard route 全部 implemented + matched。
- 三个真实入口存在并进入 dist。
- tabs、filters、accordion、view switch 和 guided workflow 按批准合同工作。
- 三页桌面、小桌面、移动、键盘、reduced-motion、错误和 overflow 验收通过。
- 十五张新基线和四张 Works 基线经过逐张审查。
- Works 三个 Dashboard 条目为真实同站内链。
- inventory、Unit、E2E、Canvas 性能、视觉和十一入口 build 全部通过。
- 没有实现后续页面类型或阶段五功能。
- Verification 已提交。
- CLAUDE.md 与 AGENTS.md SHA-256 一致。
- implementation worktree 干净。

完成后由 Monitor 登记 verified，自动非快进合并到 feature/works-portfolio，执行 post-merge gate，再推进到 S4-B5A。不得自动合并 main。
