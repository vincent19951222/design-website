# 阶段四：作品集与静态内容页总设计规格

## 1. 阶段目标

阶段四实现完整的作品集模块，覆盖权威总规划第 22–26 节：

- 作品分类索引。
- 数据驱动的作品维度和条目。
- 可独立打开的详情页。
- 页面类型对应的核心前端交互。
- Works、详情页、OS 入口之间的导航。
- 完整内部路由盘点与逐页视觉验收。

阶段四完成后，用户可以从 OS 或主站进入 Works，按四个维度浏览作品，打开真实静态路径的详情页，使用页面核心交互，再通过统一导航返回 Works。

本阶段不是建设博客平台、CMS、用户系统或后端服务。

## 2. 已批准的产品决策

- 完整执行总规划，重新盘点当前所有内部入口。
- route inventory 中的页面最终全部达到 `implemented + matched`。
- Works 分类索引高保真还原目标站布局比例和视觉节奏。
- 详情页按原页面类型保留信息结构和核心交互。
- 详情页统一使用 Learning Portfolio 视觉系统。
- 仓库只提交原创通用 Mock 内容和通用资产。
- 开发环境可选择加载 Git 忽略目录中的本地 reference 覆盖。
- Dashboard、工具 Demo 和知识网络恢复核心前端交互，不实现后端、登录或复杂持久化。
- 阶段四提供一个仅处理 Works 的最小 Hash 桥接；完整主站 Router 留给阶段五。
- 多种页面类型保持独立模块，不建立万能页面渲染器，也不逐页复制公共外壳。

## 3. 范围

### 包含

- Works Hero。
- 三列工作流。
- 四个作品维度。
- 数据驱动的作品卡和条目。
- `/#works` 最小桥接。
- `/works.html` 独立调试入口。
- 真实静态详情路径。
- 长文教程模板和全部长文路线。
- App／Dashboard 类页面及核心交互。
- 知识网络页面及基础图谱交互。
- Design System 展示页。
- 网站历史和 Hero 实验页。
- Infinite Canvas 入口核对。
- route inventory、SEO 元信息、E2E 和视觉矩阵。

### 不包含

- 阶段五完整 Home／OS／Works Hash Router。
- 页面切换叙事动画和跨页面状态恢复。
- CMS、后台编辑器或数据库。
- 登录、账号、云同步或服务端 API。
- 评论、搜索服务、订阅或分析后台。
- 复制和提交 Esther 的完整个人文章、照片、Logo 或未授权品牌资产。
- 修改阶段三 OS 交互引擎。
- 修改 Infinite Canvas 功能。
- 个人化最终品牌版本。

## 4. 基线与实施前置条件

阶段四规划基线：

- `feature/os-home@02d39c6`。
- 阶段三五批已经完成并通过总验收。
- 规划分支：`feature/works-portfolio`。
- 规划 worktree：`E:\Projects\design-website\.worktrees\works-portfolio`。

阶段四实施前置：

1. 本总规格和阶段四路线图已经提交并批准。
2. 对应批次拥有独立规格和可执行计划。
3. 实施批次从最新阶段四集成分支创建新 worktree。
4. 第一批实施开始时重新采集目标站内部入口。
5. 根目录未跟踪的总规划文件保持原样，不纳入阶段四提交。
6. 不修改、重置、提交或清理其他 session 的 worktree。

## 5. 为什么必须分批

阶段四包含多个独立子系统：

- Works 分类索引。
- 静态内容基础设施。
- 长文教程页。
- Dashboard 和工具页。
- 知识网络。
- Design System 展示。
- 历史视觉实验。
- 全路由与视觉验收。

这些页面只共享 Token、导航和部分外壳，交互模型并不相同。使用一份大计划会把路由、内容模板、图谱和 Dashboard 混在一起，无法保持 TDD、短周期提交和清晰回归边界。

阶段四因此使用一个总规格、六个宏观批次以及第五批内部的三个独立短计划。

## 6. 总体架构

采用“页面类型模块 + route registry + 多静态入口”方案。

```text
site bridge
├─ Home mount
└─ Works mount

portfolio registry
├─ Works dimensions
├─ local routes
├─ page types
└─ implementation / visual status

page type modules
├─ content articles
├─ dashboards
├─ knowledge network
├─ design showcase
└─ history experiments
```

原则：

- route registry 是作品入口、构建入口、E2E 清单和 inventory 的共同来源。
- Works 只负责索引，不理解详情页内部结构。
- 共享内容模板只服务结构相近的长文页。
- Dashboard、图谱和历史实验使用独立模块。
- 页面外壳共享返回导航、元信息和基础 Token。
- 不建立运行时 CMS、通用 Store 或前端框架。

## 7. 目录建议

```text
src/site/
  hash-works-bridge.js

src/portfolio/
  route-registry.js
  registry-validation.js
  reference-loader.js
  portfolio-tokens.css

src/works/
  works.js
  works.css
  works-data.js
  main.js

src/content/
  content-shell.js
  content-blocks.js
  content-navigation.js
  content.css
  main.js
  pages/

src/dashboards/
src/knowledge-network/
src/design-showcase/
src/history-pages/

scripts/
  write-route-inventory.mjs

docs/learning/
  internal-route-inventory.md
  reference-content-example.json
```

详情页使用薄 HTML 入口加载对应类型的共享 `main.js`。历史实验页可以使用独立 JS/CSS，但必须保持样式 scope。

## 8. Route Registry

route registry 同时记录参考来源和本地实现：

```text
route = {
  id,
  sourceRoute,
  sourceEntry,
  localRoute,
  pageType,
  title,
  summary,
  dataModule,
  viewportBehavior,
  primaryInteractions,
  requiredAssets,
  referenceScreenshots,
  implementationStatus,
  visualStatus
}
```

枚举：

```text
pageType:
  article
  dashboard
  network
  design-showcase
  history
  canvas

implementationStatus:
  not-started
  in-progress
  implemented

visualStatus:
  no-baseline
  baseline-captured
  matched
```

校验规则：

- `id` 唯一。
- `sourceRoute` 与 `localRoute` 不重复。
- internal route 必须拥有真实 HTML 入口。
- Works 中引用的 route id 必须存在。
- `pageType` 和两个状态只能使用批准枚举。
- external item 必须是合法 URL。
- placeholder 不得包含可导航 href。
- Canvas route 必须指向 `/infinite-canvas.html`。

## 9. Route Inventory

第一批实施开始时必须重新采集：

- `https://hiesther.me/` 主站入口。
- OS 文件夹与窗口中可达入口。
- Works 页面全部 internal link。

当前总规划中的已知路线仅作为采集种子，不能直接当作最终结果：

```text
tutorials/域名教程/
tutorials/人生系统/
tutorials/部署教程/
tutorials/直播分享/
tutorials/cola+ob自媒体分享/
tutorials/09-心理学书库知识网络.html
tutorials/Build-Your-Own-Tool/
tutorials/personal-dashboard/
tutorials/arch-to-ai/
tutorials/esther-design-system/
tutorials/esther-design-system/demo-readme-cards.html
tutorials/esther-design-system/design-skill-story.html
tutorials/esther-design-system/components-preview.html
website-ver1.html
website-ver2.html
hero-playground.html
infinite-canvas.html
```

采集结果写入 registry，再由 `scripts/write-route-inventory.mjs` 生成 `docs/learning/internal-route-inventory.md`。生成文档不得手工维护重复数据。

每次状态更新后重新生成 Markdown，并由测试确认无未提交漂移。

## 10. Works 数据模型

```text
dimension = {
  id,
  number,
  title,
  description,
  status,
  items
}

item = {
  id,
  icon,
  title,
  routeId,
  href,
  kind,
  target,
  statusLabel
}
```

`kind`：

- `internal`：通过 routeId 解析真实本地路径。
- `external`：新窗口打开并有外链提示。
- `placeholder`：显示“整理中”，不可点击。

Works 使用四个原创维度：

```text
01 Learning Systems
02 Interactive Tools
03 Visual Experiments
04 Notes & Tutorials
```

维度名称和 Mock 条目可在数据文件集中替换，不硬编码在 renderer 中。

## 11. Works 信息结构

```text
Workflow Hero
├─ 手写体主标题
├─ 高字距辅助说明
└─ 三列工作流

Works Introduction
├─ Section label
├─ 作品集标题
└─ 简短说明

Four Dimensions
└─ 作品卡网格
```

工作流使用原创学习主题：

```text
OBSERVE
记录问题、约束与参考

BUILD
制作可运行的学习原型

REFLECT
通过测试与复盘形成方法
```

## 12. Works 视觉合同

- 暖白纸张感背景。
- 深蓝主文字。
- 黄色短横线和小面积强调。
- Caveat 用于手写 Hero。
- Fraunces／Noto Sans SC 用于标题和中文。
- Fira Code 用于编号、状态和标签。
- 主内容最大宽度约 1100px。
- 作品卡 `minmax` 参考值约 280px。
- 卡片约 14px 圆角、28px 内边距和克制阴影。
- 条目使用 cream 背景。
- Hover 只做轻微背景变化与位移。

禁止：

- 玻璃拟态。
- 蓝紫渐变。
- 大面积阴影。
- 卡片嵌套卡片。
- 与作品无关的统计数字和 Dashboard 装饰。

桌面三列工作流起始线必须对齐。移动端改为单列，不隐藏条目，390×844 不得横向溢出。

## 13. 最小 Works Hash 桥接

阶段四提供：

- `/#works`：主站中的 Works mount。
- `/works.html`：独立调试和视觉入口。

最小桥接只负责：

- 初始 hash 为 `#works` 时渲染 Works。
- 其他 hash 或无 hash 时保持 Home。
- 监听 `hashchange` 在 Home 与 Works 之间切换。
- 消费 OS 已有的 `home:navigate-intent`，将 target `works` 映射到 `location.hash = 'works'`。
- 保证浏览器后退回到先前页面。

不实现：

- 阶段五完整 router abstraction。
- Home／OS／Works 的复杂过渡。
- route history store。
- 多 Hash 页面预加载。
- 页面状态跨 mount 恢复。

## 14. 内容系统

仓库内容使用结构化 block，不使用包含任意 HTML 的正文字符串。

```text
paragraph
heading
image
code
quote
callout
steps
gallery
link-list
demo
```

页面数据：

```text
page = {
  routeId,
  title,
  eyebrow,
  summary,
  cover,
  sections,
  previousRoute,
  nextRoute
}
```

renderer 使用安全 DOM API 和 `textContent`。受信任的代码示例以文本节点显示，不执行页面数据中的脚本。

Mock 内容保持接近参考页的标题层级、段落长度、内容密度和图片比例，但主题改为通用学习、设计、工具制作和知识整理。

## 15. 本地 Reference 覆盖

可选目录：

```text
public/reference-local/
├─ portfolio.json
└─ assets/
```

规则：

- 整个目录写入 `.gitignore`。
- 默认页面、测试、Preview 和 production build 不读取该目录。
- 仅开发环境显式使用 `?reference=1` 时尝试加载。
- 文件缺失或解析失败时静默回退 Mock，不输出 console error。
- 覆盖只允许文字、图片路径、链接和已注册 route 内容。
- 覆盖不得改变 pageType、注册新脚本或注入 HTML。
- 仓库提供字段示例和本地替换说明，不提供原始个人素材。

## 16. 详情页共享导航

所有详情页至少包含：

- Back to Works。
- 页面类型标签。
- 标题与摘要。
- 页面主体。
- 上一篇／下一篇。

导航规则：

- Back to Works 指向 `/#works`。
- internal link 使用同站真实路径。
- external link 使用 `target="_blank"` 与 `rel="noopener noreferrer"`。
- 浏览器后退保持正常。
- 详情页加载失败仍显示返回 Works。
- 当前页面在前后篇导航中有明确 disabled 边界。

## 17. 页面类型 A：长文教程

共享：

- Article Header。
- 桌面 sticky 目录。
- 移动可展开目录。
- 正文排版。
- 图片、代码、Tip、引用和步骤。
- 前后篇导航。

核心交互：

- 目录跳转。
- 当前 Section 指示。
- 代码复制。
- 图片查看。
- 前后篇导航。

先完成一篇基准页。基准页桌面和手机达到 matched 后，才复用模板实施同类型其他路线。

## 18. 页面类型 B：App／Dashboard

- 每页独立组织 Mock 数据和页面状态。
- 共享 Token、基础按钮和导航，不建立虚构业务框架。
- 先完成静态骨架，再恢复核心交互。

批准交互：

- 标签切换。
- 筛选。
- 展开／折叠。
- 局部视图切换。

不实现登录、后台、实时服务或复杂持久化。

## 19. 页面类型 C：知识网络

- 独立规格和计划。
- DOM + SVG 节点与连线。
- 节点选择。
- 分类筛选。
- 基础平移或节点拖动。
- 响应式替代布局。

不复用 Infinite Canvas 控制器，不将图谱塞入文章模板。如果重新采集发现其交互规模扩大，先调整独立规格。

## 20. 页面类型 D：Design System 展示

页面组：

- ReadMe Cards。
- Components Preview。
- Design Story。

共享展示外壳和 Token。批准交互：

- 组件分类切换。
- 状态预览。
- 主题或尺寸切换。

每个 Demo 保存独立视觉基线。不得直接复制第三方组件实现或品牌资产。

## 21. 页面类型 E：历史与实验

页面组：

- website-ver1。
- website-ver2。
- hero-playground。

每个入口拥有独立 CSS scope，重点展示视觉版本差异。旧版样式不得污染当前 Works、Home 或详情页。

Hero playground 只恢复当前采集到的核心切换交互，不扩展为通用设计工具。

## 22. 页面类型 F：Infinite Canvas

- 继续使用 `/infinite-canvas.html`。
- Works、OS 和 inventory 中的入口必须统一指向本地 Canvas。
- 阶段四只验证路径、返回和外部打开语义。
- 不修改 Canvas 状态、视觉或交互实现。

## 23. 响应式合同

基准：

- Works 桌面：1440×900。
- Works 小桌面：1280×720。
- Works 移动：390×844。
- 详情页桌面：1440×900。
- 详情页移动：390×844。

规则：

- Works 三列 workflow 在移动改为单列。
- 作品卡网格移动为单列。
- 不隐藏条目。
- 长文 sticky TOC 移动改为普通可展开目录。
- Dashboard 重新排列，不等比缩小桌面布局。
- 知识网络移动端提供列表或简化视图，不要求把整个图谱压入手机。
- 触控目标至少约 44×44px。
- 页面和组件不得横向溢出。

## 24. 可访问性

- 使用语义标题层级和 landmarks。
- Works 卡和条目有明确名称与链接类型。
- 外链有可识别提示，不只依赖图标。
- placeholder 不进入错误的 tab 顺序。
- Skip link 进入主要内容。
- 当前目录 Section 使用 `aria-current`。
- 复制代码结果通过 polite live region 通知。
- Dashboard tabs 使用正确 tab 语义或普通按钮语义，不混用。
- SVG 图谱提供可访问标题和替代列表。
- Hover 状态有键盘 focus 等价状态。
- reduced-motion 关闭非必要位移和视差。

## 25. SEO 与元信息

每个入口至少拥有：

- `title`。
- `description`。
- favicon。
- Open Graph title。
- Open Graph description。
- Open Graph image。

OG image 使用项目自有通用图或生成的 Mock 图。不得误用个人头像或未授权公开资产。

## 26. 失败与降级策略

- Mock 图片缺失时显示项目自有占位图。
- reference 覆盖缺失或无效时回退 Mock。
- 未注册 route 显示本地 404 内容和 Back to Works。
- 特殊页面初始化失败仍保留共享导航外壳。
- 外部链接无效时构建校验失败。
- route registry 与生成 inventory 不一致时 CI／本地测试失败。
- 单个详情页失败不得破坏 Works 和其他静态入口。
- 所有预期降级不得产生 console error。

## 27. 测试策略

### Unit

- route id 和路径唯一。
- pageType 与状态枚举。
- Works 四维度与条目引用。
- internal、external、placeholder 语义。
- content blocks 安全渲染。
- 前后篇导航。
- reference 覆盖白名单与 fallback。
- 页面类型核心状态机和纯函数。

### E2E

- `/#works` 正确显示。
- `/works.html` 与 Hash mount 使用同一个模块。
- OS navigation intent 进入 Works。
- 浏览器后退正常。
- 三列内容完整，移动改为单列。
- 每个 internal route 可以独立打开。
- 每页返回 `/#works`。
- 每页主要交互通过。
- external target/rel 正确。
- placeholder 不可误导航。
- console error 与 pageerror 为 0。
- 横向溢出为 0。

### Visual

- Works 1440×900。
- Works 390×844。
- 一个作品条目 Hover／focus。
- 每个详情页桌面首屏。
- 每个详情页移动首屏。
- 每个长页面底部和关键 Section。
- Dashboard、知识网络和 Design System 的核心交互状态。

### Build 与回归

- 所有真实静态入口进入 `dist`。
- Home 全量 Unit、E2E 和视觉通过。
- Infinite Canvas 全量 Unit、E2E、视觉与性能通过。
- 多入口总构建通过。

## 28. Route 状态推进规则

`implementationStatus`：

- 创建入口和空壳后仍为 `in-progress`。
- 桌面、移动、核心交互和 E2E 通过后才能设为 `implemented`。

`visualStatus`：

- 生成未审查截图后为 `baseline-captured`。
- 桌面、移动和必要 Section 逐张审查通过后才能设为 `matched`。

同类型基准页未达到 matched 前，不开始下一页的视觉精修。

## 29. 六个宏观批次

### 第一批：路由盘点与 Works 基础

- 重新采集内部入口。
- route registry 与 inventory generator。
- 四维度 Mock 数据。
- Works Hero、workflow、作品卡。
- `/works.html`。
- `/#works` 最小桥接。
- OS navigation intent。

明确不包含详情页模板和详情页实现。

### 第二批：静态详情页基础设施

- 多静态路径。
- 内容导航外壳。
- content blocks。
- reference 覆盖。
- 一篇长文基准页。

### 第三批：全部长文教程页

- 按 inventory 完成长文路线。
- 每页实现、E2E 和视觉 matched。

### 第四批：App／Dashboard

- 按 inventory 完成 Dashboard 和工具 Demo。
- 静态结构、核心交互、移动重排和视觉 matched。

### 第五批：特殊页面组

- 5A 知识网络：独立规格和计划。
- 5B Design System 展示：独立规格和计划。
- 5C 历史与 Hero 实验：独立规格和计划。
- Infinite Canvas 入口回归。

### 第六批：收口与总验收

- 补齐遗漏 route。
- 所有 route 状态达到 implemented + matched。
- SEO 和 OG。
- 全 E2E、视觉、构建、性能和回归。

## 30. 第一批规格边界

阶段四总规格批准后，下一份独立规格只覆盖：

```text
route inventory
route registry
Works data
Works page
/works.html
/#works minimal bridge
OS navigation intent
```

第一批明确不创建文章模板、详情页内容、Dashboard、图谱、Design System Demo 或历史实验页。

## 31. 阶段四验收门

- Works 视觉达到批准基准。
- 所有作品维度由数据渲染。
- 内链、外链和 placeholder 语义明确。
- 所有 inventory route 可独立打开并返回 Works。
- 所有 implementationStatus 为 `implemented`。
- 所有 visualStatus 为 `matched`。
- 每页桌面、手机、核心交互、返回、错误和 overflow 验收通过。
- Home 和 Infinite Canvas 无回归。
- 多入口 build 通过。
- 未引入 CMS、前端框架、后端或阶段五完整 Router。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- 最终集成 worktree 干净。

## 32. 建议的规划与实施分支

```text
阶段四总规划：feature/works-portfolio
第一批实施：feature/works-portfolio-foundation
第二批实施：feature/portfolio-content-foundation
第三批实施：feature/portfolio-articles
第四批实施：feature/portfolio-dashboards
第五批 5A：feature/portfolio-knowledge-network
第五批 5B：feature/portfolio-design-showcase
第五批 5C：feature/portfolio-history
第六批：feature/portfolio-finalization
```

每个实施分支从当时最新的阶段四集成分支创建，并在独立 worktree 中运行。未经明确批准，不合并到 `main`。

## 33. 总规格验收标准

- 总规划 22–26 的每项要求有对应批次。
- 页面类型和模块边界清晰。
- 路由、内容、Reference、测试和视觉状态合同无歧义。
- 第一批范围足够小，可继续拆出短周期 Spec 和 Plan。
- 没有提前实现阶段五或未批准功能。

本规格获用户确认前，只允许修改阶段四规划文档与规则镜像，不得开始产品或测试实现。
