# 阶段四第五批 5A：知识网络设计规格

## 1. 批次目标

阶段四第五批 5A 完成 route inventory 中唯一的 `network` 页面：

```text
/knowledge-library-network.html
```

本批把公开参考页中“通过概念关系探索资料”的核心体验，转化为原创、通用的 Learning Portfolio 知识网络。完成后：

- `knowledge-library-network` 路线达到 `implemented + matched`。
- 页面可以独立打开、刷新、构建，并返回 `/#works`。
- 桌面端提供确定性概念图谱、分类筛选、节点选择、基础平移和视图复位。
- 移动端提供真正可读、可筛选、可展开的语义列表，不压缩桌面图谱。
- 页面只使用原创通用学习内容和项目自有视觉资产。
- 1440×900、1280×720 和 390×844 均有可操作路径和经过审查的视觉基线。

本批不恢复参考站的个人书架、个人书单、心理学内容、头像、Logo、品牌文字或其他私人资产，也不把知识网络扩展为通用画布编辑器。

## 2. 队列与提前规划状态

- Monitor 单元：`S4-B5A`。
- 依赖：`S4-B4` 已经 `integrated`，且 post-merge gate 通过。
- 集成分支：`feature/works-portfolio`。
- 实施分支：`feature/portfolio-knowledge-network`。
- 实施 worktree：`E:\Projects\design-website\.worktrees\portfolio-knowledge-network`。
- Verification：`docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md`。

本 Spec 和后续 Plan 由用户授权提前规划并提交，但本规划 session：

- 不修改 Stage 4 Monitor 状态。
- 不创建正式实施分支或实施 worktree。
- 不修改产品代码、测试、route registry、Works、Vite inputs 或规则文件。
- 不把 `S4-B5A` 标记为 `spec-approved`、`plan-approved` 或 `in-progress`。

Monitor 游标到达 `S4-B5A` 后，必须从当时最新的 `feature/works-portfolio` 重新执行 freshness 检查并由用户联合 review。只有 `S4-B4` 已集成、文档仍然新鲜且 Monitor 完成注册后，才能开始实现。

预期基线：`S4-B4` 完成后已有十一项 Vite HTML 输入；本批增加一个入口后预期为十二项。实际数量必须以 `S4-B4` Verification 和 launch gate 的真实输出为准，不得把预期数字当作实施证据。

## 3. 规划假设

- route inventory 中仍只有一条 `network` 路线。
- `knowledge-library-network` 的本地路径保持 `/knowledge-library-network.html`。
- `S4-B4` 不会创建 `src/knowledge-network/**` 或修改本批交互合同。
- Dashboard 可以拥有自己的共享 shell，但知识网络不复用 Dashboard renderer、controls 或状态模块。
- 页面继续使用 Vanilla JavaScript、DOM rendering、SVG、CSS transforms、Vitest 和 Playwright。
- 页面不依赖 API、CMS、账户、网络请求、实时服务或持久化。
- 公开参考只用于结构和交互规模审计，不作为运行时依赖。

任一假设在 launch gate 时失效，都必须先刷新 Spec／Plan 或将单元标记为 `needs-refresh`，不得静默调整实现。

## 4. 产品方案比较

### 方案 A：确定性知识图谱 + 语义化移动列表（采用）

桌面使用固定坐标的 HTML 节点与 SVG 连线；移动端使用同一数据模型渲染筛选列表。节点可以选择，画布可以基础平移，但节点不能自由拖动，也不运行物理模拟。

优点：

- 保留“探索关系”的核心体验。
- 布局、测试和视觉基线完全确定。
- 数据、状态、几何和视图可以分别验证。
- 移动端和辅助技术拥有真正可读的替代结构。
- 不需要第三方图谱库或 Canvas 控制器。

代价：

- 固定布局需要人工设计坐标。
- 未来新增大量节点时需要重新审查布局；本批不解决无限扩展问题。

### 方案 B：力导向模拟 + 可拖动节点

运行时计算节点位置并允许每个节点自由拖动。

优点是动态感更强；缺点是引入碰撞、收敛、性能、持久状态和非确定性视觉问题。对于单页、固定 Mock 数据而言成本过高，因此拒绝。

### 方案 C：列表为主 + 装饰性静态图谱

页面主要是资源列表，图谱仅作为不可交互插图。

优点是实现简单；缺点是没有完成 route registry 批准的节点选择、分类筛选和基础平移，因此拒绝。

## 5. 已批准的产品决策

- 页面默认直接进入知识图谱，不实现“书架／观点网络”双视图切换。
- 图谱只展示学习概念节点；学习资源显示在节点详情和移动列表中，不作为第二类图谱节点。
- 使用固定、确定、归一化坐标；不使用随机数、力导向模拟或自动布局库。
- 支持空白区域拖动平移和 Reset view；不支持缩放、惯性、minimap 或节点自由拖动。
- 桌面节点选择打开常驻详情栏，不使用遮挡图谱主体的大型 modal。
- 默认详情栏显示“How to read this map”；选中后显示概念摘要、相关资源和相邻概念。
- 分类筛选真正隐藏不匹配节点以及两端不再同时可见的连线。
- 当前选择被筛选隐藏时自动清除，并通过 polite live region 通知。
- 移动端不挂载桌面图谱，改为同一数据驱动的可筛选、单项展开列表。
- 页面状态只存在于当前内存；刷新恢复默认 `all + no selection + origin pan`。
- 不使用 query、hash、localStorage、sessionStorage、IndexedDB、cookie 或网络同步保存状态。
- 内容使用 English-first 通用学习主题；必要的辅助说明可以使用简洁中文。

## 6. 范围

### 6.1 包含

- 一个真实静态 HTML 入口。
- 独立 `src/knowledge-network/**` 模块。
- 原创、冻结的知识网络 Mock 数据。
- 数据校验、状态 reducer、选择器和确定性几何纯函数。
- HTML button 节点与 SVG edge layer。
- 分类筛选、节点选择、详情栏、平移和 Reset view。
- 移动端筛选列表与单项展开详情。
- Back to Works、skip link、语义标题、错误状态和 live region。
- route registry、Works 解析、Vite inputs 和 inventory 更新。
- Unit、E2E、visual、build、inventory 和完整回归。
- 文本 reference audit、Verification、规则同步和提交证据。

### 6.2 不包含

- 参考站的书架视图、个人书籍数据、摘录、推荐语或个人品牌。
- 节点新增、编辑、删除、重命名或自由拖动。
- 边的创建、编辑或删除。
- zoom、pinch zoom、minimap、框选、多选、搜索或自动布局。
- D3、Cytoscape、Sigma、vis-network 或其他图谱／可视化依赖。
- Infinite Canvas 控制器、卡片、连接系统、持久化或性能模块复用。
- Dashboard、Article、Design Showcase 或 History renderer 复用。
- URL 状态、浏览器存储、导入、导出、下载或分享链接。
- API、CMS、登录、后台、数据库、分析或 AI 功能。
- Stage 5 Router、统一 Token 或跨页面状态恢复。
- B5B、B5C、B6 或其他页面的新能力。

## 7. Route 合同

| 字段 | 批准值 |
|---|---|
| route id | `knowledge-library-network` |
| local route | `/knowledge-library-network.html` |
| page type | `network` |
| data module | `knowledge-library-network` |
| source entry | Home desktop / Works |
| primary interactions | node selection、category filter、basic pan |
| final implementation status | `implemented` |
| final visual status | `matched` |

实施时 route registry 必须保持 `sourceRoute` 不变，只增加批准的数据模块和最终状态。Works 中现有 `knowledge-network` 条目继续引用 `knowledge-library-network`，不得创建第二个 route id。

## 8. 实施前 Reference Audit

实施 Task 1 必须重新打开：

```text
https://hiesther.me/tutorials/09-心理学书库知识网络.html
```

在 1440×900 和 390×844 下记录：

- HTTP 可达性、最终 URL 和页面标题。
- 默认视图和图谱视图的入口关系。
- 顶部导航、图谱容器、节点、连线和详情层级。
- 节点选择前后，节点、连线和详情面板的视觉变化。
- 是否存在筛选、平移、拖动、缩放或其他未登记交互。
- 桌面图谱尺寸、边距、节点密度、标签密度和详情面板位置。
- 移动端是否重排、压缩、溢出或隐藏信息。
- 字体、色彩、边框、留白、圆角和阴影之间的相对关系。
- 外部字体、图片、脚本和运行时服务依赖。

文字结论提交到：

```text
docs/learning/knowledge-network-reference-audit.md
```

临时截图只能存放在 Git 忽略目录：

```text
.superpowers/reference/stage-four-knowledge-network/
```

公开参考只决定结构关系和交互规模，不授权复制个人内容或资产。若重新审计发现必须依赖实时数据、复杂缩放、多选、编辑、动态布局或新页面类型才能恢复核心体验，停止实施并请求 `needs-refresh`。

## 9. 架构

```text
knowledge-library-network.html
  → src/knowledge-network/main.js
  → frozen network data + validation
  → pure reducer / selectors
  → responsive view resolver
       ├─ desktop graph renderer
       │    ├─ SVG edge layer
       │    ├─ DOM node buttons
       │    └─ detail inspector
       └─ mobile semantic list renderer
  → controller lifecycle + cleanup
```

职责边界：

- `main.js`：读取页面入口、挂载页面、捕获初始化失败并渲染可读 fallback。
- `network-data.js`：冻结分类、概念、资源和连线数据，并提供严格校验。
- `network-state.js`：默认状态、reducer、筛选结果、选中详情和可见连线选择器。
- `network-geometry.js`：归一化坐标映射、内容边界、平移 clamp 和 category focus offset。
- `network-graph.js`：桌面 SVG、节点按钮、详情栏和 pan controller。
- `network-list.js`：移动筛选列表和单项展开详情。
- `network-page.js`：共享页面外壳、筛选控件、responsive view resolver、live region 和生命周期。
- `knowledge-network.css`：页面级 scoped Token、布局、节点、连线、详情栏、移动列表和 focus／reduced-motion 规则。

模块不导入 `src/canvas/**`、`src/dashboards/**`、`src/content/**`、`src/design-showcase/**` 或 `src/history-pages/**`。

## 10. 文件结构

新增：

```text
knowledge-library-network.html

src/knowledge-network/
  main.js
  network-data.js
  network-state.js
  network-geometry.js
  network-graph.js
  network-list.js
  network-page.js
  knowledge-network.css

tests/unit/
  knowledge-network-data.test.js
  knowledge-network-state.test.js
  knowledge-network-geometry.test.js

tests/e2e/
  knowledge-network.spec.js

tests/visual/
  knowledge-network.visual.spec.js
  knowledge-network.visual.spec.js-snapshots/

docs/learning/
  knowledge-network-reference-audit.md

docs/superpowers/plans/
  2026-07-14-portfolio-knowledge-network-verification.md
```

修改：

```text
src/portfolio/route-registry.js
src/portfolio/registry-validation.js
src/works/works-data.js        # 仅当 freshness 审计证明当前映射不正确时
vite.config.js
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js  # 仅当 Works 数据需要修正时
tests/e2e/entries.spec.js
tests/e2e/works.spec.js
docs/learning/internal-route-inventory.md
CLAUDE.md
AGENTS.md                      # 只由同步脚本生成
```

禁止为了共享少量代码新增跨页面通用框架。

## 11. 数据合同

顶层数据：

```js
{
  id,
  eyebrow,
  title,
  summary,
  categories,
  concepts,
  resources,
  edges
}
```

分类：

```js
{
  id,
  label,
  shortLabel,
  description,
  tone
}
```

概念节点：

```js
{
  id,
  label,
  summary,
  categoryId,
  x,
  y,
  size,
  resourceIds
}
```

学习资源：

```js
{
  id,
  type,
  title,
  summary
}
```

连线：

```js
{
  id,
  sourceId,
  targetId,
  relationship
}
```

约束：

- 所有 id 使用唯一小写 kebab-case。
- 批准分类固定为 `foundations`、`practice`、`reflection`、`systems`。
- 初始数据固定为 16 个概念、12 个资源和 20 条无向连线。
- 每个分类恰好拥有 4 个概念。
- 每个概念引用 1–3 个存在的资源。
- 每条 edge 两端必须存在、不得自连接，不得出现反向重复边。
- `x`、`y` 必须是 0–1 范围内的有限数值。
- `size` 只能是 `small`、`medium`、`large`。
- `relationship` 只能是 `supports`、`reinforces`、`contrasts`。
- 关系标签显示在详情栏，不直接压在 SVG 连线上。
- 所有产品文字通过 DOM `textContent` 渲染，不接受 HTML 字符串。

数据导出前深度冻结。校验失败时不得部分渲染损坏图谱。

## 12. 原创内容方向

四个分类：

- Foundations：理解、提问、注意力和心智模型。
- Practice：练习、反馈、回忆和讲解。
- Reflection：观察、记录、元认知和综合。
- Systems：目标、习惯、知识捕获和复盘周期。

概念与资源标题必须是原创、通用、可独立理解的学习内容。允许使用“Field note”“Practice guide”“Reference card”“Case study”等通用资源类型，不得使用真实人物经历、参考站书名、摘录或改写后的个人推荐语。

## 13. 状态模型

```js
{
  categoryId: 'all',
  activeConceptId: null,
  pan: { x: 0, y: 0 },
  viewportMode: 'desktop'
}
```

批准 action：

```text
FILTER_CATEGORY
SELECT_CONCEPT
CLEAR_SELECTION
TOGGLE_CONCEPT
SET_PAN
RESET_VIEW
SET_VIEWPORT_MODE
```

规则：

- `FILTER_CATEGORY` 接受 `all` 或批准分类。
- 筛选后活动概念不可见时，清除 `activeConceptId`。
- `SELECT_CONCEPT` 只能选择当前可见概念。
- 桌面 inspector 和移动展开项共享同一个 `activeConceptId`，避免维护两份选择意图。
- `TOGGLE_CONCEPT` 只服务移动列表：选择新概念，或在重复触发当前概念时清除活动项。
- 从桌面切到移动或从移动切回桌面时保留 `activeConceptId`；进入移动模式时清除桌面 pan。
- `SET_PAN` 必须经过几何 clamp。
- `RESET_VIEW` 返回当前分类批准的 focus offset，而不总是盲目返回 `{0, 0}`。
- 未知 action 返回原状态，不抛异常。
- reducer 和 selectors 不读取 DOM、window、matchMedia 或时间。

## 14. 确定性几何

- 概念坐标存为 0–1 归一化值。
- 渲染时依据 graph content box 映射为像素。
- 节点尺寸只由批准 `size` 决定，不根据文字长度或运行时测量改变拓扑。
- edge 使用直线或单段轻微曲线；不得运行路径寻路或避障算法。
- 默认布局在 1440×900 和 1280×720 首屏内显示全部 16 个节点。
- 平移只作用于一个共享 transform layer；pan 过程中不得重建节点或 edge DOM。
- clamp 必须保留至少 35% 图谱内容在 stage 内，避免完全拖出视野。
- 每个分类拥有确定的 focus offset；选择分类后将其概念簇居中，但不改变缩放。
- ResizeObserver 或 resize 事件只重新计算像素映射和 clamp，不改变数据坐标。
- 不支持 ResizeObserver 时使用窗口 resize fallback；两者都不可用时仍显示默认静态布局。

## 15. 页面与桌面布局

页面顺序：

1. Skip link。
2. Back to Works。
3. Eyebrow、H1 和简短说明。
4. 分类筛选 fieldset。
5. 图谱 stage 与详情 inspector。
6. 非交互语义替代列表。
7. 页面说明／内容来源声明。

1440×900：

- 页面使用宽但受控的内容容器，不铺满浏览器边缘。
- 主体使用 `minmax(0, 1fr) + 320–360px` 两列。
- 图谱 stage 是主视觉，不嵌入多层卡片。
- inspector 与 stage 同高或在其内部右侧对齐，不遮挡核心节点簇。

1280×720：

- header 和筛选区压缩垂直间距。
- inspector 缩至约 300px。
- 图谱仍保留主要任务和 Reset view，不要求先滚动才能看到交互。

## 16. 视觉方向

- 延续 Learning Portfolio 的纸张感、中性色、深色文字和克制强调色。
- 使用四种低饱和分类色，但文字对比不得依赖节点填充色猜测。
- 节点是清晰的圆形或柔和圆角形 button，不使用霓虹、玻璃拟态或发光效果。
- edge 使用细线和低对比，不与节点标签争夺视觉注意力。
- 节点大小表达数据中批准的编辑层级；该层级可以参考连接密度，但不得在运行时重新计算。
- 选中节点使用边框、尺寸或实色强调；相邻节点次级强调；无关节点降低强调但保持可识别。
- 筛选状态使用明确 label 和 count，不只依赖颜色变化。
- inspector 使用连续内容区和分隔线，不使用卡片嵌套卡片。
- Fira Code 只用于 eyebrow、分类短标签和关系元信息；正文使用现有 Learning Portfolio 正文字体。
- 所有动效短且服务于状态变化；`prefers-reduced-motion` 下立即完成。

## 17. 分类筛选合同

- 使用带 `<legend>` 的 fieldset 和原生 radio inputs。
- 筛选项固定为 All、Foundations、Practice、Reflection、Systems。
- 每项显示当前概念数量。
- 默认 All。
- 选择分类后：
  - 隐藏其他分类节点。
  - 只显示两端都可见的 edge。
  - 将批准分类簇平移到 stage 中心。
  - 如果当前选择被隐藏，关闭 inspector 选中态并发送 live region 通知。
- 从单分类返回 All 时恢复默认 origin，而不是保留分类 focus offset。
- 筛选不修改原始数据数组。

## 18. 节点选择与详情合同

节点使用真实 `<button type="button">`：

- 可通过 Tab 到达。
- `Enter` 和 `Space` 选择。
- `aria-pressed` 表达当前选择。
- 可访问名称包含概念 label 和分类。

选择后：

- inspector 标题、摘要、分类、资源列表和相邻概念更新。
- 相邻 edge 变为强调状态。
- 相邻节点保持正常强调，无关节点降低强调。
- 再次选择当前节点保持选中，不使用不可发现的 toggle-off；清除通过 inspector Close 或 Escape 完成。
- Escape 清除选择并把焦点返回原节点。
- 点击另一个节点直接切换详情。
- inspector Close 是真实 button，至少约 44×44px。
- 更新通过 polite live region 宣布概念名称和资源数量。

资源条目是静态信息，不创建无目标的 `href="#"`。本批没有真实资源详情路线，因此使用语义文本而不是伪链接。

## 19. 平移与 Reset view 合同

- pointer drag 只从 graph stage 空白区域开始。
- 节点、筛选器、inspector 或 Reset button 上的 pointerdown 不启动 pan。
- 使用 Pointer Events 和 pointer capture，支持鼠标、触控和笔。
- pan 没有惯性、弹性或吸附。
- 每个 animation frame 最多写入一次共享 transform。
- pointerup、pointercancel、blur 和 cleanup 都终止拖动。
- 页面滚动在移动替代视图中保持原生；桌面 stage 只在主动拖动时阻止相应 pointer 默认行为。
- Reset view 是可见 button，并通过 live region 宣布完成。
- reduced-motion 下取消 transform transition。

键盘用户不依赖 pan 才能访问概念：全部节点按稳定 DOM 顺序存在，获得焦点时页面确保节点处于 stage 可见区域；不新增复杂二维 arrow-key 导航。

## 20. 移动替代视图

390×844 下：

- 不挂载 SVG edge layer、DOM node cloud 或 pan controller。
- header、说明和分类 fieldset 保持完整。
- 概念按当前分类和稳定数据顺序显示为单列。
- 每行显示概念名称、分类、简短摘要和资源数量。
- 点击行内 button 展开资源和相邻概念；同时最多展开一项。
- 展开另一项自动折叠前一项。
- 展开内容位于触发 button 之后，不使用 modal 或横向抽屉。
- 触控目标至少约 44×44px。
- 列表没有横向滚动，不截断必要文字。

桌面／移动阈值由 CSS 和 `matchMedia` 共用一个常量合同，建议 `720px`。切换模式时保留当前 filter 和概念意图，但不保留桌面 pan。

## 21. 可访问性

- 使用 `header`、`nav`、`main`、`section`、`aside` 和语义标题层级。
- Skip link 直接进入主要交互区域。
- Back to Works 是清晰的同站链接。
- SVG edge layer 提供 `<title>` 和 `<desc>`，并明确它表达概念关系。
- DOM node buttons 承担交互；SVG edge 不进入 tab 顺序。
- 桌面提供屏幕阅读器可读的非交互替代列表，列出每个概念及相邻概念。
- 移动端可见列表就是主要可访问替代视图。
- fieldset／radio 使用原生语义，不伪造 tablist。
- focus ring 在所有背景上清楚可见。
- Hover 状态有 focus 等价状态。
- live region 只宣布筛选、选择清除、概念选择和 reset，不重复朗读全部详情。
- reduced-motion 关闭非必要位移和淡入。
- 颜色不作为分类、选择或连接关系的唯一表达方式。

## 22. Responsive View Resolver

- `matchMedia('(max-width: 720px)')` 决定 desktop graph 或 mobile list renderer。
- 任一时刻只挂载一个交互 renderer，避免重复 id、重复 tab stop 和隐藏控件事件泄漏。
- 模式切换前调用当前 renderer cleanup。
- 不支持 matchMedia 时默认 desktop renderer；CSS 仍保证内容可读。
- 模式切换不得重建或修改冻结数据。
- resize 过程中不得产生未处理异常、重复 listener 或多个 pan controller。

## 23. 错误与降级

- 未知 route id、缺失 mount、数据校验失败或 renderer 初始化失败时，保留页面 shell、H1、Back to Works 和“Knowledge network unavailable”说明。
- 预期 fallback 不产生未处理异常、console error 或 pageerror。
- SVG 不可用时显示可见的语义概念列表。
- Pointer Events 不可用时保留筛选和节点选择，只关闭 pan 并显示 Reset button 的静态状态。
- ResizeObserver 不可用时使用 window resize；全部尺寸监听不可用时显示默认布局。
- 单个资源数组为空时显示“No linked resources yet”，不渲染空列表结构。
- 无可见 edge 时图谱仍显示节点和可读筛选结果。
- 任一失败不得破坏 Works、其他静态路线、Home 或 Infinite Canvas。

## 24. Route、Works、Inventory 与 Build

实施完成时：

- `knowledge-library-network` 增加 `dataModule: 'knowledge-library-network'`。
- registry validator 要求 started／implemented 的 `network` route 拥有 dataModule。
- route 状态只在桌面、移动、核心交互、E2E 和视觉审查完成后改为 `implemented + matched`。
- Works 条目解析为真实 `/knowledge-library-network.html` 同站链接。
- 若 `works-data.js` 当前 routeId 已正确，不进行无意义修改。
- `knowledge-library-network.html` 注册为 Vite 独立输入。
- inventory generator 重新生成并通过 `portfolio:inventory:check`。
- 构建输出包含 `dist/knowledge-library-network.html`。
- 页面拥有独立 title、description、OG title、OG description、项目 favicon 和通用项目 OG image。

## 25. Unit 测试合同

### 数据

- 批准数据通过校验并被冻结。
- 分类、概念、资源和 edge id 唯一。
- 非法 id、分类、坐标、size、relationship 和引用返回明确错误。
- 自连接和反向重复 edge 被拒绝。
- 不允许 HTML／可执行字段进入规范化数据。

### 状态

- 默认状态正确。
- 分类筛选计算正确节点和 edge。
- 筛选隐藏选中概念时清除选择。
- 节点选择、切换、清除和未知 action 行为确定。
- desktop／mobile 意图迁移正确。
- 原始数据和原状态不被 mutation。

### 几何

- 归一化坐标准确映射到 content box。
- pan clamp 保留批准可见比例。
- category focus offset 和 Reset view 确定。
- resize 后 clamp 正确。
- 非法尺寸输入返回安全默认结果。

### Registry

- implemented network route 必须有 dataModule。
- 路径、pageType、状态和 Works routeId 保持唯一一致。

## 26. E2E 合同

桌面：

- 路径可以直接打开和刷新。
- H1、Back to Works、默认 All、16 个节点和默认 inspector 正确。
- 分类筛选改变节点和 edge 数量。
- 选择节点更新 inspector、强调相邻关系并通过 live region 通知。
- Close 和 Escape 清除选择并恢复焦点。
- 从空白 stage 拖动改变唯一 transform，节点 DOM 数量不变。
- 节点 pointerdown 不启动 pan。
- Reset view 恢复批准 offset。
- Tab、Enter 和 Space 可以完成核心选择流程。
- 1280×720 首屏保留筛选、图谱和 inspector 主要任务。

移动：

- 390×844 不存在可见 graph stage 和 pan controller。
- 显示完整概念列表和筛选器。
- 筛选改变列表项。
- 单项展开、切换和折叠正确。
- 桌面 resize 到移动时保留 filter 和概念意图，不留下重复 listener。
- 页面和主要组件横向溢出为 0。

共享：

- Works 条目进入真实 route。
- Back to Works 返回 `/#works`。
- console error 和 pageerror 为 0。
- 数据或 SVG 失败时 fallback 可读且仍能返回 Works。
- reduced-motion 下无非必要 transform transition。
- favicon、title 和 description 正确。

## 27. 视觉基线

必须生成并逐张审查：

```text
knowledge-network-default-1440x900
knowledge-network-default-1280x720
knowledge-network-selected-1440x900
knowledge-network-filtered-1440x900
knowledge-network-list-390x844
knowledge-network-list-expanded-390x844
```

审查重点：

- 图谱是页面主视觉，但节点标签不拥挤、不相互覆盖。
- 16 个节点与 edge 层级清楚。
- inspector 不遮挡关键节点。
- 选中、相邻、无关和筛选状态可以不依赖颜色区分。
- 1280×720 没有为了容纳 inspector 把图谱压得不可读。
- 移动端是真正的单列信息结构，不是桌面截图缩放。
- focus、触控目标、长文本换行和页面 overflow 正确。
- 页面与 Works／Article／Dashboard 共享视觉语言，但不是相同版式。

未逐张人工审查前不得把 `visualStatus` 设置为 `matched`。

## 28. 性能与生命周期

- 数据集固定且小型，不使用虚拟化或 worker。
- pan 每个 animation frame 最多更新一个 transform。
- pan 期间不得重建节点、edge 或 inspector。
- 每次挂载返回 cleanup，移除 pointer、keyboard、matchMedia 和 resize listener。
- 模式切换后旧 renderer 不得继续响应事件。
- 页面离开、刷新和测试 teardown 不留下 observer 或 animation frame。
- 不新增专用性能基准；现有 Canvas performance gate 必须继续通过。

## 29. 安全与内容边界

- 不使用 `innerHTML`、`insertAdjacentHTML`、`eval` 或 `new Function`。
- 不加载远程 JSON、远程脚本或用户可编辑数据。
- 不提交公开参考截图、个人内容、第三方 Logo、头像、书封或品牌图形。
- 产品文件不得包含 `hiesther.me`；该域名只允许出现在 committed reference audit 的来源字段。
- 所有链接使用批准静态路径；无目标资源不渲染伪链接。
- 项目自有装饰优先使用 CSS 和简单原创 SVG。

## 30. 规则与跨模块边界

实施完成时只在 `CLAUDE.md` 更新阶段四项目状态，把 B5A 标记为完成，并运行：

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sync-agent-rules.ps1
```

不得直接编辑 `AGENTS.md`。规则同步后 SHA-256 必须一致。

禁止修改产品实现：

```text
src/home/**
src/canvas/**
src/content/**
src/dashboards/**
src/design-showcase/**
src/history-pages/**
src/styles/canvas.css
```

共享 route registry、Works、Vite、inventory、tests 和规则文件只允许发生本批必要的外科式修改。

## 31. 建议实施顺序

1. Launch freshness 与公开 reference audit。
2. 数据合同、校验、状态 reducer、selectors 和几何纯函数。
3. 页面 shell、筛选控件、responsive resolver 和错误 fallback。
4. 桌面 graph、节点选择、inspector、pan 和 Reset view。
5. 移动语义列表和模式切换 cleanup。
6. Route、Works、Vite、inventory 和 build activation。
7. E2E、可访问性、reduced-motion、错误和 overflow。
8. 六张视觉基线与人工审查。
9. 全量 gate、规则同步、Verification 和 clean handoff。

每个实施任务必须遵守：失败测试 → 最小实现 → 相关测试通过 → `git diff --check` → scope review → task-level commit。

## 32. Freshness Gate

Monitor 正式启动 `S4-B5A` 前必须重新确认：

- `S4-B4` 已 `integrated` 且 post-merge gate 为 passed。
- 当前分支来自 Monitor 记录的最新 `feature/works-portfolio` baseCommit。
- route inventory 仍只有一条 `network` 路线。
- route id、本地路径、Works routeId 和 pageType 未变化。
- `src/knowledge-network/**` 尚未由其他批次创建。
- Vite inputs、package scripts、测试结构和规则镜像与本规格兼容。
- B4 没有引入本批必须复用的新跨页面 shell 合同。
- 公开参考页的核心交互规模没有扩大。
- 本 Spec 和 Plan 的文件清单没有覆盖已集成模块的新职责。

若有实质差异，更新文档并重新取得用户批准；不得直接实现过期 Plan。

## 33. 批次验收

- `/knowledge-library-network.html` 可以独立打开、刷新、构建并返回 Works。
- route registry、Works、inventory 和 Vite inputs 一致。
- 16 个原创概念、12 个原创资源、20 条有效 edge 通过数据校验。
- 桌面筛选、选择、详情、pan、Reset、键盘和错误降级通过。
- 移动筛选列表、单项展开、模式切换和 overflow 通过。
- 六张批准视觉基线逐张审查并达到 matched。
- 1440×900、1280×720 和 390×844 均可操作。
- Unit、E2E、visual、inventory、build、Home 回归和 Canvas 回归全部通过。
- Canvas performance gate 继续通过。
- 没有新增框架、图谱库、网络请求、持久化或 Stage 5 能力。
- 产品内容和资产全部原创、通用且属于项目。
- `CLAUDE.md` 与 `AGENTS.md` 同源一致。
- Verification 已提交，实施 worktree 干净，Monitor 保持唯一集成所有者。
