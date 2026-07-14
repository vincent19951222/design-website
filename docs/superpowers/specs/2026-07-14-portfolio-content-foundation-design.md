# 阶段四第二批：静态详情页基础设施设计规格

## 1. 批次目标

阶段四第二批建立可供后续文章路线复用的静态详情页基础，并完成一篇达到正式验收标准的长文基准页。

本批完成后：

- `/tutorials/domain-basics/` 可以作为真实静态路径独立打开。
- Works 中的 `Domain Basics` 从“整理中”变为可访问内链。
- 页面拥有统一的返回导航、文章 Header、桌面目录、移动目录、正文 blocks、代码复制、图片查看和前后篇导航。
- 开发环境可以通过显式查询参数加载 Git 忽略目录中的本地 reference 覆盖；默认、测试和生产构建继续使用仓库内的原创 Mock 内容。
- route registry、生成 inventory、E2E、视觉基线和 Vite 多入口保持同步。

本批只建立文章类型的基础设施和一篇基准页，不批量实现其余文章，也不建设其他页面类型。

## 2. 实施基线与依赖

规划基线：

- 阶段四第一批完成提交：`feature/works-portfolio@284d77a`。
- 第一批已完成 route inventory、route registry、Works 索引、`/works.html`、`/#works` 最小桥接和 OS navigation intent。
- 当前 route inventory 共 17 条：article 5、dashboard 3、network 1、design-showcase 4、history 3、canvas 1。
- `Infinite Canvas` 为 `implemented + matched`，其余详情路线尚未开始。
- `CLAUDE.md` 与 `AGENTS.md` 当前 SHA-256 一致。

第二批实施分支建议：

```text
feature/portfolio-content-foundation
```

第二批 worktree 建议：

```text
E:\Projects\design-website\.worktrees\portfolio-content-foundation
```

实施时从当时最新的阶段四集成分支创建，不修改、重置或清理其他 worktree。未经明确批准，不合并到 `main`。

## 3. 已确认假设

- 第一批的 route registry 和 Works 数据契约继续作为权威入口数据源。
- 基准文章选择 `domain-basics`，本地路径保持 `/tutorials/domain-basics/`。
- 基准文章使用原创的通用学习内容，不复制 Esther 的个人文章、图片、经历或品牌资产。
- 本批实现文章类型需要的全部基础交互，使第三批只需添加文章数据、薄 HTML 入口和逐页视觉校准。
- SEO 总收口仍在第六批；本批只为新增基准入口提供正确的基础 title、description、OG title 和 OG description，不提前建设全站 SEO 系统。
- 用户已经选择文本规划流程，不需要视觉浏览器辅助。

## 4. 方案比较与选择

### 方案 A：共享文章模块 + 薄静态入口 + 结构化 blocks（采用）

每个文章路径使用一个薄 `index.html`，通过 `data-route-id` 指向共享 `src/content/main.js`。文章内容是结构化对象，renderer 使用 DOM API 和 `textContent` 创建节点。

优点：

- 保留真实静态路径和独立构建能力。
- 第三批新增文章时只增加数据与入口，不复制整个页面外壳。
- 安全边界明确，不执行内容数据中的 HTML 或脚本。
- 长文页面可以共享视觉、可访问性和交互修复。

代价：

- 需要在本批一次性定义稳定的数据合同和 block 集合。
- Vite build input 仍需显式登记每个真实 HTML 入口。

### 方案 B：每篇文章手写完整 HTML（不采用）

实现直观，但目录、返回导航、代码复制、图片查看和响应式修复会逐页重复，第三批会产生明显漂移。

### 方案 C：建立覆盖所有页面类型的万能 renderer（不采用）

可以统一文章、Dashboard、图谱和历史页面，但这些页面的交互模型不同，会提前引入总规格明确反对的过度抽象。

## 5. 本批范围

### 包含

- 文章路由的数据模块合同。
- route registry 的 `dataModule` 支持。
- 文章共享外壳。
- 十种批准的结构化 content block。
- 桌面 sticky 目录。
- 移动可展开目录。
- 当前 Section 指示。
- 代码复制和 polite live region 通知。
- 图片查看对话框及 Escape／关闭按钮行为。
- Back to Works。
- 上一篇／下一篇导航及 disabled 边界。
- 开发环境本地 reference 覆盖与安全白名单。
- `Domain Basics` 原创 Mock 基准页。
- `/tutorials/domain-basics/` Vite 静态入口。
- Works 对 `Domain Basics` 的真实内链。
- route inventory 状态更新。
- Unit、E2E、视觉、构建和既有功能回归。

### 明确不包含

- 其余四篇文章的实现和视觉精修。
- Dashboard、工具 Demo、知识网络、Design System、历史页或 Hero playground。
- 全站 Hash Router。
- CMS、Markdown 编译器、MDX、富文本编辑器或数据库。
- 登录、服务端 API、搜索、评论、分析或复杂持久化。
- reference 文件上传界面或运行时编辑能力。
- 修改 OS Home、窗口系统、Infinite Canvas 或阶段三状态机。
- 第六批的完整 SEO／OG image 总收口。

## 6. 文件与职责

建议新增：

```text
tutorials/domain-basics/index.html

src/content/
  main.js                     # 读取入口 route id，加载 Mock／reference，挂载页面
  content-page.js             # 校验文章数据、Section id 和前后篇引用
  content-shell.js            # 创建共享页面外壳和错误降级外壳
  content-blocks.js           # 校验并安全渲染结构化 blocks
  content-navigation.js       # 文章序列、前后篇、目录和当前 Section
  content-interactions.js     # 代码复制与图片查看器生命周期
  content.css                 # 仅作用于 content 页面
  pages/
    index.js                  # route id 到已实现文章数据的显式映射
    domain-basics.js          # 基准页原创 Mock 内容

src/portfolio/
  reference-loader.js         # 开发模式 reference 获取、白名单过滤和 fallback

public/assets/learning-placeholders/
  domain-map.svg              # 项目自有通用文章插图
  domain-checklist.svg        # 项目自有通用验证插图

docs/learning/
  reference-content-example.json

tests/unit/
  content-blocks.test.js
  content-navigation.test.js
  reference-loader.test.js
  content-pages.test.js

tests/e2e/
  content-article.spec.js

tests/visual/
  content.visual.spec.js
  content.visual.spec.js-snapshots/
```

建议修改：

```text
.gitignore
vite.config.js
scripts/write-route-inventory.mjs
src/portfolio/route-registry.js
src/portfolio/registry-validation.js
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js
tests/e2e/works.spec.js
docs/learning/internal-route-inventory.md
CLAUDE.md
AGENTS.md                         # 只由同步脚本生成
```

不修改 `src/canvas/**`、`src/home/**` 或现有 Canvas CSS。

## 7. 路由与构建合同

`domain-basics` route 保持：

```js
{
  id: 'domain-basics',
  localRoute: '/tutorials/domain-basics/',
  pageType: 'article',
  dataModule: 'domain-basics',
  implementationStatus: 'implemented',
  visualStatus: 'matched'
}
```

状态推进：

1. 建立入口和数据合同后设为 `in-progress / no-baseline`。
2. 静态结构、桌面、移动、交互和 E2E 全部通过后仍保持 `in-progress`。
3. 视觉基线生成但未审查时设为 `in-progress / baseline-captured`。
4. 桌面、移动、关键 Section 和交互视觉审查通过后设为 `implemented / matched`。

`dataModule` 规则：

- 未开始的路线可以为 `null`。
- `article` route 进入 `in-progress` 或 `implemented` 后必须拥有小写 kebab-case `dataModule`。
- 本批不为其他尚未实施的页面类型虚构 data module。

Vite 新增一个明确 input，构建结果必须包含：

```text
dist/tutorials/domain-basics/index.html
```

不引入运行时路径匹配器或 catch-all router。

## 8. 文章数据合同

```js
page = {
  routeId,
  eyebrow,
  title,
  summary,
  cover,
  sections,
  previousRoute,
  nextRoute
}

cover = {
  src,
  alt,
  caption
}

section = {
  id,
  title,
  blocks
}
```

规则：

- `routeId` 必须存在于 registry，且 pageType 为 `article`。
- Section id 必须在页面内唯一，并使用 kebab-case。
- 标题层级由 renderer 控制，内容数据不能选择任意 HTML tag。
- `previousRoute` 和 `nextRoute` 必须是 article route id 或 `null`。
- 基准页是 article 序列第一篇，因此 `previousRoute` 为 `null`，`nextRoute` 指向下一条 article route；下一条未实现时显示 disabled 预告，不生成失效 href。
- 第三批可以更新文章顺序，但不得改变共享接口。

## 9. Content Blocks 合同

本批实现总规格批准的十种 block：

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

最小字段：

```js
{ type: 'paragraph', text }
{ type: 'heading', text, level }
{ type: 'image', src, alt, caption }
{ type: 'code', language, code, label }
{ type: 'quote', text, cite }
{ type: 'callout', tone, title, text }
{ type: 'steps', items: [{ title, text }] }
{ type: 'gallery', items: [{ src, alt, caption }] }
{ type: 'link-list', items: [{ title, description, href, kind }] }
{ type: 'demo', title, description, href }
```

安全规则：

- renderer 只使用 `createElement`、属性设置和 `textContent`。
- 内容数据不接受 `html`、`innerHTML`、事件处理器、script 或 style 字符串。
- 未知 block type 不执行；页面显示一个克制的“内容块不可用”降级项。
- 内链只允许以 `/` 或 `#` 开头。
- 外链只允许 `https:`，并强制 `target="_blank"` 和 `rel="noopener noreferrer"`。
- 图片 src 只允许项目内 `/assets/` 或开发 reference 的 `/reference-local/assets/`。
- 代码内容始终作为文本显示。

基准页必须实际覆盖 paragraph、heading、image、code、quote、callout、steps、gallery、link-list 和 demo，保证第三批不会首次触发未验收 block。

## 10. Reference 覆盖合同

可选本地路径：

```text
public/reference-local/portfolio.json
public/reference-local/assets/
```

`.gitignore` 必须忽略整个 `public/reference-local/`。

加载条件同时满足才允许发起请求：

- `import.meta.env.DEV` 为真。
- URL 明确包含 `?reference=1`。

行为：

- 请求 `/reference-local/portfolio.json`。
- 文件缺失、HTTP 非 2xx、JSON 错误、route 不存在或字段无效时返回 Mock。
- 预期 fallback 不调用 `console.error`。
- production build 即使带 `?reference=1` 也不读取 reference。
- 覆盖对象只能替换 `eyebrow`、`title`、`summary`、`cover` 和 `sections`。
- `routeId`、`pageType`、`localRoute`、`dataModule`、前后篇关系和可执行脚本不能被覆盖。
- blocks 仍通过与 Mock 相同的白名单和安全 renderer。

仓库提交 `docs/learning/reference-content-example.json` 说明允许字段，但不提交个人 reference 内容。

## 11. 共享文章外壳

页面结构：

```text
skip link
article masthead
├─ Back to Works
└─ page type / local marker
article header
├─ eyebrow
├─ title
├─ summary
└─ cover
article layout
├─ table of contents
└─ article sections
article footer
├─ previous
└─ next
image viewer dialog
polite live region
```

导航规则：

- Back to Works 固定指向 `/#works`。
- 真实 internal 前后篇只有在目标 route 为 `implemented` 时生成 href。
- 未实现目标显示 disabled 文案，不可聚焦，不使用伪链接。
- 当前页面处于序列边界时明确显示 `Start of series` 或 `End of series`。
- 浏览器 Back 使用原生历史，不劫持。
- 页面初始化失败仍渲染 masthead、错误说明和 Back to Works。

## 12. 文章交互

### 12.1 目录

- 桌面宽度大于 900px 时目录 sticky。
- 移动端使用原生 `<details>`，默认折叠。
- 点击目录项使用锚点导航。
- 当前 Section 对应链接设置 `aria-current="location"`。
- current section 由 `IntersectionObserver` 更新；不支持时保留可点击目录，不报错。
- reduced-motion 时取消平滑滚动。

### 12.2 代码复制

- 每个 code block 拥有明确的 Copy 按钮。
- 点击后调用 Clipboard API。
- 成功时按钮短暂显示 `Copied`，并通过 `aria-live="polite"` 通知。
- Clipboard API 缺失或拒绝时显示 `Copy unavailable`，不抛出未捕获错误。
- 不引入第三方语法高亮库；本批只做可读的纯文本代码样式。

### 12.3 图片查看

- article image 和 gallery image 使用 button 包裹，保持键盘可达。
- 点击或键盘激活后打开原生 `<dialog>`。
- 对话框显示同一项目内图片、alt 和 caption。
- Escape、关闭按钮和 backdrop 点击可以关闭。
- 关闭后焦点返回触发按钮。
- 浏览器不支持 `showModal` 时直接保持原图可见，不产生错误。

## 13. 基准页内容

`Domain Basics` 使用通用学习主题，建议章节：

1. Map the moving parts。
2. Choose a naming path。
3. Connect the records。
4. Verify before launch。

页面需要包含：

- 一个项目自有的域名流程 SVG cover。
- 至少四个 Section。
- 一个 DNS 示例代码块。
- 一个注意事项 callout。
- 一个引用。
- 一个四步步骤列表。
- 一个两图 gallery，可复用同一通用 SVG 的不同视图参数或两个项目自有 SVG。
- 一组可信的学习链接。
- 一个指向本地 Canvas 的 demo link，用于说明“把结构画出来”的学习方法。

内容长度必须足以验证首屏、中段、底部、sticky TOC 和移动长页，不用无意义重复文字填充。

## 14. 视觉合同

视觉延续 Learning Portfolio，但文章不是 Works 卡片页面的缩小版本。

- 暖白纸张背景。
- 深蓝正文和黄色小面积强调。
- Header 更克制，正文阅读宽度约 680–740px。
- 桌面总布局最大宽度约 1120px，左侧目录约 220px。
- Fraunces 用于文章标题和 Section 标题。
- Noto Sans SC 用于正文。
- Fira Code 用于 eyebrow、标签、代码和导航状态。
- Cover 和正文图片使用清晰边界、克制圆角，不使用玻璃拟态或大面积阴影。
- 代码块为深色平面区域，保证对比度和横向滚动只发生在代码容器内。
- 正文节奏由行宽、段间距、标题间距和图片比例建立，不使用卡片嵌套卡片。

## 15. 响应式与可访问性

基准视口：

- 桌面：1440×900。
- 小桌面回归：1280×720。
- 移动：390×844。

规则：

- 900px 以下移除双列布局，目录变为普通流中的 `<details>`。
- 移动正文使用约 20px 页面边距，不等比缩小桌面布局。
- 所有可操作目标至少约 44×44px。
- 页面、gallery 和代码块不得造成 document 横向溢出。
- 使用 `main`、`article`、`nav`、`header`、`footer` 和正确标题层级。
- Skip link 进入文章主体。
- 图片必须有有效 alt；纯装饰图使用空 alt。
- focus-visible 与 hover 具有等价反馈。
- reduced-motion 取消平滑滚动、位移和非必要 transition，但不改变交互状态流。

## 16. 失败与降级

- route id 缺失、未注册或没有文章数据时，渲染本地错误外壳和 Back to Works。
- 单个未知 block 显示降级项，其余文章继续渲染。
- Mock 图片失败时在原位置显示项目自有文字占位，不造成布局坍塌。
- reference 获取或解析失败时静默使用 Mock。
- Clipboard、IntersectionObserver 或 dialog API 不可用时保留基本可读和可导航能力。
- 所有批准的降级路径不得产生 console error 或 pageerror。

## 17. 测试策略

### Unit

- `dataModule` 与 article route 状态校验。
- page route id、Section id、前后篇引用校验。
- 十种 block 的白名单和字段归一化。
- HTML／script／事件字段不会进入渲染描述。
- internal／external link 协议规则。
- article sequence 与边界导航。
- reference 只在 development + `?reference=1` 时加载。
- reference 白名单覆盖和无效数据 fallback。

### E2E

- `/tutorials/domain-basics/` 可独立打开。
- Works `Domain Basics` 变为真实内链并可进入详情页。
- Back to Works 返回 `/#works`。
- 桌面 sticky TOC 与移动 `<details>` 可用。
- 目录跳转和当前 Section 指示工作。
- Copy 只触发一次并通知结果。
- 图片查看器可打开、Escape 关闭并恢复焦点。
- 前后篇边界与未实现目标不产生失效链接。
- reference 成功覆盖、缺失和无效时回退 Mock。
- 1440×900、1280×720、390×844 无横向溢出。
- 默认、reference fallback 和移动路径 console error／pageerror 为 0。

### Visual

- `domain-basics-top-1440x900.png`。
- `domain-basics-section-1440x900.png`。
- `domain-basics-bottom-1440x900.png`。
- `domain-basics-top-390x844.png`。
- `domain-basics-toc-open-390x844.png`。
- `domain-basics-image-viewer-1440x900.png`。

视觉测试使用固定视口、已加载字体、禁用非必要动画和稳定滚动位置。所有基线必须人工审查后才能把 route 设为 `matched`。

### Build 与回归

- `npm.cmd run portfolio:inventory:check`。
- 全量 Unit。
- 全量 E2E 与独立 Canvas performance。
- 全量视觉回归。
- Vite 四类入口构建：Home、Works、Infinite Canvas、Domain Basics。
- Home 阶段三全量回归通过。
- Infinite Canvas Unit、E2E、视觉和性能通过。

## 18. 实施任务边界

建议按以下短周期提交：

1. Article route 和 page data 合同。
2. 安全 content blocks。
3. 内容导航和前后篇逻辑。
4. Reference 覆盖与示例文档。
5. Domain Basics 静态外壳、入口、Mock 数据和基础视觉。
6. TOC、代码复制和图片查看交互。
7. 响应式、E2E、视觉基线、route 状态和 inventory。
8. 全量回归、验证记录和规则同步。

每个任务遵循：失败测试 → 最小实现 → 相关测试 → diff 审查 → 独立提交。

## 19. 完成门

第二批只有在以下条件全部满足时完成：

- `Domain Basics` 在 registry 中为 `implemented + matched`。
- `/tutorials/domain-basics/` 真实入口存在于源码和 `dist`。
- Works 条目使用真实内链，不再显示 placeholder。
- 十种批准 blocks 使用安全 DOM renderer。
- 默认和 reference fallback 都使用原创 Mock 内容且无 console error。
- desktop TOC、mobile TOC、current section、copy、image viewer 和导航通过。
- 六张视觉基线经过审查。
- 1440×900、1280×720、390×844 无横向溢出。
- route inventory 与 registry 无漂移。
- Home 和 Infinite Canvas 全量回归通过。
- 未创建第三批其余文章、Dashboard、图谱、Design System 或历史页面实现。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- 实施 worktree 干净。

完成后停止，等待明确批准再合并或开始阶段四第三批。
