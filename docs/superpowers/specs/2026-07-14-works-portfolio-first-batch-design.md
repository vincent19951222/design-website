# 阶段四第一批：路由盘点与 Works 基础设计规格

## 1. 目标

阶段四第一批建立作品集模块的可运行基础：

- 重新采集目标站当前所有内部入口。
- 建立机器可读 route registry。
- 自动生成内部路由盘点文档。
- 建立四维度 Works Mock 数据。
- 实现高保真的 Works 分类索引。
- 提供 `/works.html` 独立入口。
- 在主站提供最小 `/#works` 桥接。
- 消费 OS 现有的 `home:navigation-intent`。

第一批交付后，Works 页面可以独立打开，也可以从 OS 进入；尚未实现的详情页清楚显示为“整理中”，不会伪装成有效链接。

## 2. 上位规格与基线

上位规格：

- `docs/superpowers/specs/2026-07-14-stage-four-portfolio-design.md`。
- 提交：`e62a0b9`。

第一批规划基线：

- `feature/os-home@02d39c6`。
- 规划分支：`feature/works-portfolio`。
- 规划 worktree：`E:\Projects\design-website\.worktrees\works-portfolio`。

实施分支建议：

- `feature/works-portfolio-foundation`。
- 独立实施 worktree：`E:\Projects\design-website\.worktrees\works-portfolio-foundation`。

## 3. 范围

### 包含

- 目标站入口重新采集。
- route registry 和校验器。
- inventory Markdown generator。
- `docs/learning/internal-route-inventory.md`。
- Works 四维度数据。
- Works Hero、三列 workflow、介绍和作品卡网格。
- internal、external、placeholder 三种条目语义。
- `/works.html`。
- `/#works` 最小桥接。
- OS `data-goto="works"` 导航。
- Works Unit、E2E、视觉、响应式、构建和 Home/Canvas 回归。

### 不包含

- 任何详情页模板。
- 任何详情页正文或特殊交互。
- `public/reference-local` loader。
- Dashboard、知识网络、Design System Demo 或历史实验实现。
- 阶段五完整 Router。
- Home／Works 页面切换动画。
- 跨 mount 状态恢复。
- CMS、后端、登录或持久化。
- 修改 Infinite Canvas。

## 4. 第一批文件边界

新增：

```text
works.html
src/site/main.js
src/site/hash-works-bridge.js
src/portfolio/route-registry.js
src/portfolio/registry-validation.js
src/works/works-data.js
src/works/works.js
src/works/works.css
src/works/main.js
scripts/write-route-inventory.mjs
docs/learning/internal-route-inventory.md
tests/unit/portfolio-registry.test.js
tests/unit/works-data.test.js
tests/unit/hash-works-bridge.test.js
tests/e2e/works.spec.js
```

修改：

```text
CLAUDE.md
AGENTS.md
index.html
src/home/main.js
src/home/window-resources.js
vite.config.js
package.json
tests/unit/window-resources.test.js
tests/e2e/entries.spec.js
tests/e2e/home-windows.spec.js
tests/visual/home.visual.spec.js
```

第一批不得创建 `src/content/**`、`src/dashboards/**`、`src/knowledge-network/**`、`src/design-showcase/**` 或 `src/history-pages/**`。

## 5. 入口重新采集

实施第一步必须重新观察公开目标站：

```text
https://hiesther.me/
```

采集来源：

- 主站首页所有内部链接。
- OS 桌面、文件夹和窗口中可达入口。
- Works 页面全部作品条目。

每个入口记录：

```text
sourceRoute
sourceEntry
pageType
viewportBehavior
primaryInteractions
requiredAssets
referenceScreenshots
localRoute
implementationStatus
visualStatus
```

采集约束：

- 只记录公开可见结构、路径、交互和视觉事实。
- 不下载或提交目标站个人文章、个人照片和品牌资产。
- reference screenshot 只记录本地对照文件名和状态；不将未授权截图部署为产品内容。
- 如果目标站无法访问，使用总规划中的已知路线作为 provisional inventory，并在文档顶部记录采集失败原因和日期。
- 重新采集发现新增或删除 route 时，以本次采集事实更新 registry。

## 6. Route Registry 数据结构

`src/portfolio/route-registry.js` 导出不可变元信息和数组：

```text
PORTFOLIO_INVENTORY_META = {
  capturedAt,
  sourceUrl,
  sourceStatus,
  notes
}
```

```text
PORTFOLIO_ROUTES = [
  {
    id,
    sourceRoute,
    sourceEntry,
    localRoute,
    pageType,
    title,
    summary,
    viewportBehavior,
    primaryInteractions,
    requiredAssets,
    referenceScreenshots,
    implementationStatus,
    visualStatus
  }
]
```

第一批 `pageType` 可以使用上位规格批准的全部类型：

```text
article
dashboard
network
design-showcase
history
canvas
```

状态规则：

- 尚未进入后续批次的详情页为 `not-started / no-baseline`。
- Infinite Canvas 已完成，可标记 `implemented / matched`。
- Works 本身不作为详情 route 混入 registry。
- 第一批不得提前把空壳详情页标记为 implemented。

本地路径使用原创、可读、稳定的 slug。`sourceRoute` 保留参考路径，`localRoute` 不需要复制个人品牌名称。

## 7. Registry 校验

`validatePortfolioRoutes(routes)` 返回错误数组，不直接抛异常。校验：

- 数组非空。
- `id` 唯一且使用小写 kebab-case。
- `sourceRoute` 唯一。
- `localRoute` 唯一且以 `/` 开头。
- pageType 属于批准枚举。
- implementationStatus 与 visualStatus 属于批准枚举。
- `primaryInteractions`、`requiredAssets` 和 `referenceScreenshots` 为数组。
- canvas 类型只允许 `/infinite-canvas.html`。
- implemented route 必须拥有 `localRoute`。

Unit test 和 inventory generator 在发现错误时失败。浏览器 Works 渲染不得自行修复非法 registry。

## 8. Inventory Generator

`scripts/write-route-inventory.mjs`：

1. 导入 route registry。
2. 运行校验。
3. 按 pageType、sourceRoute 排序。
4. 使用 registry 中固定的 `capturedAt` 生成 `docs/learning/internal-route-inventory.md`。
5. 写入采集日期、来源、字段表格和页面类型摘要。

`package.json` 增加：

```text
portfolio:inventory
portfolio:inventory:check
```

- `portfolio:inventory` 写入 Markdown。
- `portfolio:inventory:check` 在内存生成并与磁盘内容比较；不一致时非零退出。

生成文档禁止手工编辑。文档顶部明确标注由脚本生成。

## 9. Works 四维度数据

`src/works/works-data.js` 导出：

```text
WORKFLOW_COLUMNS
WORKS_DIMENSIONS
```

workflow：

```text
OBSERVE
记录问题、约束与参考

BUILD
制作可运行的学习原型

REFLECT
通过测试与复盘形成方法
```

四个维度：

```text
01 Learning Systems
02 Interactive Tools
03 Visual Experiments
04 Notes & Tutorials
```

dimension：

```text
{
  id,
  number,
  title,
  description,
  status,
  items
}
```

item：

```text
{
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

数据规则：

- internal item 使用 routeId，不重复写 localRoute。
- external item 使用 href 和 target `_blank`。
- placeholder 不使用 routeId 或 href。
- 未 implemented 的 internal route 在渲染阶段自动降级为 placeholder。
- Canvas route 可以作为第一批唯一已启用的内部作品入口。
- 每个维度至少有两个条目，移动端不得隐藏。

## 10. Works 渲染职责

`createWorksPage(root, options)`：

- 清空并渲染 Works main。
- 使用传入或默认的 workflow、dimensions、routes。
- options 明确传入 `mode: 'embedded' | 'standalone'`。
- embedded masthead 返回 href 为 `#`，standalone 返回 href 为 `/`。
- 返回 `destroy()`、`getSnapshot()`。
- 不注册全局 router listener。
- 不直接读取 location.hash。
- 不维护详情页状态。

渲染结构：

```text
main.works-page
├─ skip link
├─ Works masthead / back to Learning OS
├─ workflow-screen
│  ├─ handwritten hero title
│  ├─ subtitle
│  └─ three workflow columns
├─ works-introduction
└─ works-dimensions
   └─ dimension cards
```

链接语义：

- implemented internal：普通同站 `<a>`。
- external：`<a target="_blank" rel="noopener noreferrer">`，包含可见外链提示。
- placeholder 或未完成 internal：非链接元素，显示“整理中”。

页面不使用 JS click handler 模拟普通链接。

## 11. Works Mock 文案

Hero 使用原创内容，建议：

```text
Make, observe, and learn in public.
```

辅助说明：

```text
A local portfolio of learning systems, interactive tools,
visual experiments, and practical notes.
```

Mock 条目主题可以包含：

- Personal Learning Dashboard。
- Knowledge Library Network。
- Local Tool Builder。
- Infinite Canvas Lab。
- Interface Archive。
- Hero Type Playground。
- Domain Basics。
- Deployment Notes。
- Architecture to AI。

不得使用 Esther 的姓名、个人经历、文章正文或 Logo。

## 12. Works 视觉结构

整体：

- 暖白背景。
- 深蓝文字。
- 黄色强调。
- 大量留白和清晰排版节奏。

Hero：

- 约一屏高度，但 720px 高度下不得裁掉三列 workflow。
- Caveat 手写标题使用 fluid size。
- subtitle 使用大字距和窄行宽。
- workflow 三列同一基线开始。
- 列标题大写、高字距、带黄色短横线。

作品区域：

- 最大宽度约 1100px。
- section label 使用 Fira Code。
- 标题使用 Fraunces／Noto Sans SC。
- 卡片网格 `repeat(auto-fit, minmax(280px, 1fr))`。
- 白色卡片、约 14px 圆角、约 28px 内边距和轻阴影。
- 维度编号使用 Fira Code。
- 条目使用 cream 背景。
- Hover／focus 只做轻微背景、边框和 1–2px 位移。

禁止玻璃拟态、蓝紫渐变、嵌套卡片和虚构统计数字。

## 13. 响应式

### 1440×900

- Hero、三列 workflow 和 Works introduction 有完整节奏。
- 内容最大宽度约 1100px。
- 作品卡至少两列，具体列数由数据和 minmax 决定。

### 1280×720

- 减少 Hero 上下留白。
- 三列 workflow 保持可见且不挤压正文。
- 主标题不遮挡三列内容。

### 390×844

- workflow 三列改为单列。
- 缩小 gap，但保留黄色短横线和层级。
- 作品卡单列。
- 不隐藏任何维度或条目。
- 可点击条目触控高度至少约 44px。
- 无横向溢出。

## 14. Home Mount 重构

当前 `src/home/main.js` 在模块加载时立即创建 Home。为了由最小桥接控制 mount，第一批将其改为导出：

```text
mountHome(root, options)
```

职责：

- 保留现有字体和 Home CSS imports。
- 调用 `createHomeApp`。
- 返回 app controller。
- 不自行读取 hash。
- 不在模块加载时自动 mount。

Home 产品实现、状态机和测试 inspection API 不变。

## 15. 最小 Hash Works Bridge

`createHashWorksBridge(options)` 注入：

```text
root
windowRef
documentRef
mountHome
mountWorks
```

路由解析：

```text
location.hash === '#works' -> works
其他 hash 或空 hash          -> home
```

行为：

1. `start()` 根据初始 hash mount。
2. 同一路由重复 hashchange 不 remount。
3. 路由变化先调用当前 controller.destroy()。
4. Home mount 时更新 title/description，并在 DEV 暴露 `window.__homeApp`。
5. Works mount 时更新 title/description，并在 DEV 暴露 `window.__worksApp`。
6. 切换时清除已离开页面的 inspection 引用。
7. `home:navigation-intent` detail.target 为 `works` 时设置 `location.hash = 'works'`。
8. 其他 navigation intent 不处理。
9. `destroy()` 移除 hashchange 和 navigation listener，并销毁当前页面。

第一批不保存 Home mount 状态。返回 Home 时由已有 localStorage visited 行为进入回访路径。

## 16. Site Entry 与 Works Entry

`index.html` 改为加载：

```text
/src/site/main.js
```

`src/site/main.js`：

- 导入 Home mount、Works renderer 和必要 CSS。
- 创建并启动 hash bridge。
- DEV 暴露 `window.__siteBridge`。

`works.html` 加载：

```text
/src/works/main.js
```

`src/works/main.js`：

- 导入 Works 字体和 CSS。
- 直接 mount Works。
- 不监听 hashchange。
- DEV 暴露 `window.__worksApp`。

## 17. OS 导航

保留第三批窗口管理器现有事件：

```text
home:navigation-intent
detail: { target: 'works' }
```

第一批只修改可见内容：

- `Future Works` 改为 `Works Portfolio` 或同等通用文案。
- 事件名称和 detail contract 不改变。
- hash bridge 在 document 层消费事件。
- 导航发生后旧 Home controller 必须销毁，不能留下时钟、星星、scroll、wheel、pointer、terminal 或 keydown listener。

## 18. Vite 多入口

`vite.config.js` 构建入口增加：

```text
home               index.html
works              works.html
infiniteCanvas     infinite-canvas.html
```

第一批不把未实现详情 route 加入 Rollup input。详情入口从第二批开始逐批增加。

生产构建至少输出：

```text
dist/index.html
dist/works.html
dist/infinite-canvas.html
```

## 19. 可访问性

- 页面顶部有 Skip to portfolio content。
- Works masthead 包含返回 Learning OS 的普通链接或按钮；在 `/#works` 中使用 hash 返回，在 `/works.html` 中指向 `/`。
- 标题层级为一个 h1，维度标题使用 h2。
- internal、external、placeholder 有不同可读语义。
- 外链包含文字提示。
- Hover 有 focus-visible 等价样式。
- placeholder 不使用 `tabindex="0"`。
- 颜色对比满足常规正文和交互可读性。
- reduced-motion 关闭非必要 hover 位移和平滑滚动。

## 20. Unit 测试

### Registry

- 已知 seed route 被采集。
- id、sourceRoute、localRoute 唯一。
- 枚举正确。
- Canvas route 正确。
- 非法数据返回明确错误。
- generator 输出稳定排序和字段。
- `portfolio:inventory:check` 能识别漂移。

### Works Data

- 恰好四个维度。
- 编号和 id 唯一。
- internal routeId 全部存在。
- external target 正确。
- placeholder 无 href。
- 未 implemented internal 自动降级为 placeholder。
- Canvas 作为 implemented internal 正常链接。

### Hash Bridge

- 空 hash mount Home。
- `#works` mount Works。
- 未知 hash 保持 Home。
- 同 route 不重复 mount。
- 切换先 destroy 旧 controller。
- navigation intent 只消费 target works。
- destroy 清理 listener 和当前 controller。

## 21. E2E

- `/works.html` 独立显示完整 Works。
- `/#works` 显示同一 Works 模块。
- `/` 默认仍进入 Home。
- OS Project Library 的 Works 入口进入 `/#works`。
- 浏览器后退重新进入 Home 回访路径。
- Works masthead 可以回到 Home。
- 三列 workflow 内容完整。
- 四个维度和全部 Mock 条目显示。
- 未实现 internal 显示“整理中”且不可点击。
- Canvas 条目指向 `/infinite-canvas.html`。
- external target/rel 正确。
- 390×844 workflow 单列、卡片单列、条目不丢失。
- 1440×900、1280×720、390×844 无横向溢出。
- hash 重复变化不重复 mount。
- Home 切走后无旧 listener 导致的重复响应。
- pageerror 和 console error 为 0。

## 22. 视觉回归

新增 Windows Chromium 基线：

- Works 默认：1440×900。
- Works 默认：1280×720。
- Works 默认：390×844。
- 一个 implemented 作品条目 Hover／focus：1440×900。

独立 `/works.html` 作为稳定视觉入口。`/#works` 由 E2E 验证模块一致性，不重复保存相同默认视觉基线。

检查：

- 手写标题比例和行距。
- subtitle 字距。
- 三列起始线。
- 黄色短横线。
- 作品标题和说明基线。
- 卡片网格、内边距和阴影。
- Hover／focus 克制程度。
- 移动单列节奏。
- 无横向溢出。

## 23. 性能与清理

- Works 默认无持续 rAF、scroll animation 或 polling。
- Hash bridge 只有一个 hashchange 和一个 navigation-intent listener。
- 页面切换时 controller destroy 幂等。
- Home 离开后必须清理阶段三所有 listener、timer 和 rAF。
- Works renderer 不为每个条目注册 click handler。
- registry 和 Works data 只解析一次。
- Infinite Canvas 独立 performance gate 保持通过。

## 24. 测试和构建门

第一批完成时必须运行：

- 全量 Unit。
- 全量 Home、Works 和 Canvas E2E。
- Canvas performance。
- 全量视觉回归。
- 三入口 production build。
- `portfolio:inventory:check`。
- `git diff --check`。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 对比。

## 25. 验收标准

- 当前公开 internal route 已重新采集并写入 registry。
- inventory Markdown 由脚本稳定生成。
- Works 四维度完全由数据渲染。
- `/works.html` 与 `/#works` 均可使用。
- OS Works intent 已接通。
- Home 返回路径和浏览器后退可用。
- internal、external、placeholder 语义正确。
- 1440×900、1280×720、390×844 可操作且无横向溢出。
- 四个新增视觉状态逐张检查通过。
- Home、退出循环和 Infinite Canvas 无回归。
- 构建输出三个入口。
- 未创建任何详情页模板或实现。
- 未实现阶段五完整 Router。
- worktree 干净。

## 26. 任务级提交建议

```text
docs: define works portfolio first batch
docs: inventory portfolio routes
test: specify portfolio registry
feat: add portfolio registry and inventory generator
test: specify works data and rendering
feat: add responsive works index
test: specify works hash bridge
feat: connect works entries and os navigation
test: verify works portfolio foundation
test: approve works portfolio visuals
docs: mark works portfolio first batch complete
```

本规格和对应执行计划获用户确认前，只允许修改阶段四规划文档与规则镜像，不得开始产品或测试实现。
