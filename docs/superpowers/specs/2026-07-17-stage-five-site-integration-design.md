# 阶段五：主站整合、响应式与个人化起点设计规格

## 1. 文档目的

本规格定义 HiEsther Learning Rebuild 的最后一个实施阶段：把已经完成的 OS Home、Works Portfolio 和 Infinite Canvas 整合为一个连贯的主站体验，同时保留 Stage 4 的全部独立静态入口。

Stage 5 完成“参考整合版”，并建立未来个人设计分支的清晰起点；本阶段不直接替换个人内容、图片、品牌资产或信息架构。

本规格对应权威总规划：

- `docs/superpowers/plans/2026-07-10-hiesther-learning-rebuild-master-plan.md`
- 重点覆盖 28.1 至 28.10。

本阶段采用一个完整 Design Spec 和一个大型可执行 Plan，不建立 Stage 5 Monitor。Plan 内部必须使用严格顺序、任务级提交和可独立验证的检查点。

## 2. 已完成基线

规划基线为 `main@49d69a1`：

```text
49d69a1 merge: integrate Stage 4 learning portfolio
```

Stage 4 已完成并合并到 `main`：

- 17 条 route 全部 `implemented + matched`。
- 19 个 Vite HTML entry 全部存在并通过构建。
- 19 个 source entry 全部满足 SEO／OG 合同。
- 38 项 Stage 4 核心视觉矩阵完整。
- 最终 Verification 记录 33 个 Unit 文件、218 个 Unit、280 个 E2E、1 个 Canvas Performance 和 112 个 Visual 全部通过。
- `/works.html` 和 `/infinite-canvas.html` 均为可独立访问入口。
- `/` 与 `/#works` 已通过最小 `hash-works-bridge.js` 共存。

上述数量是规划继承基线。实施启动时必须从最新 `main` 和真实命令刷新字面数量；如果架构、入口、测试命令或基线发生实质变化，先刷新本规格和 Plan，不得静默扩大范围。

## 3. 阶段目标

Stage 5 必须交付：

1. `/`、`/#works`、`/#system` 三个主站路由。
2. 按需首次挂载、之后保留的 Home、Works 和 System 页面容器。
3. 首次进入 System 才加载的持久 Infinite Canvas iframe。
4. 与 Home 状态协作的底部 Pill Navigation。
5. 明确、可测试的滚动锁和页面激活生命周期。
6. 主站、Home、Works 和 Canvas 的共享基础 Token。
7. 1440×900、1280×720、390×844 和 844×390 的整合态校正。
8. Reduced Motion、性能和最终视觉回归收口。
9. Stage 5 Verification 和个人化指南。
10. 等待用户 preview 和批准合并 `main` 的干净功能分支。

## 4. 已批准的设计决策

- 使用持久化 Site Shell Controller，而不是把所有逻辑塞入现有 Hash bridge。
- Home、Works 和 System 首次进入时挂载，之后不因路由切换销毁。
- 直接深链接只挂载当前需要的页面，不提前挂载另外两个系统。
- `/#system` 使用同源 iframe 加载 `/infinite-canvas.html?embed=site`。
- System iframe 只在首次进入时设置 `src`，之后保持 DOM 和状态。
- Canvas 嵌入模式通过受限同源 `postMessage` 请求父 Router 导航到 Works。
- Home 的规范 URL 是 `/`；Works 是 `/#works`；System 是 `/#system`。
- `/#home` 和未知 Hash 使用 `history.replaceState` 规范化回 `/`。
- Pill 在 Home `introTyping` 时隐藏，在 `introReady` 后解锁；直接进入 Works 或 System 时立即显示。
- Stage 4 的全部 19 个独立静态入口继续保留。
- 共享 Token 只覆盖 Site Shell、Home、Works、System 和 Canvas；Stage 4 内容页继续使用已验证的 scoped visual system。
- 参考整合版完成并经用户批准合并 `main` 后，才从最新 `main` 创建 `feature/personal-design`。
- Stage 5 实施分支使用 `feature/site-integration`，建议 worktree 为 `E:\Projects\design-website\.worktrees\site-integration`。

## 5. 明确不包含

- 不删除、重定向或废弃任何 Stage 4 独立 HTML entry。
- 不把 Article、Dashboard、Knowledge Network、Design Showcase 或 History 页面改造成 Hash 页面。
- 不实现通用 SPA Router 库、嵌套路由、动态参数或客户端 404 页面。
- 不引入 React、Vue、动画库、Router 库或状态管理库。
- 不重写 Home 状态机、Canvas 编辑引擎或 Works 数据模型。
- 不新增 CMS、后台、认证、数据库、Analytics、Canonical、JSON-LD 或网络 API。
- 不实现 Theme Switcher、运行时品牌编辑器或 Token 配置面板。
- 不在参考版中替换个人内容、图片、贴纸、Logo、字体组合或页面信息架构。
- 不复制 Esther 的个人文字、图片或品牌资产。
- 不自动合并 `main`，不自动创建 `feature/personal-design`。

## 6. 主路由合同

主站只允许三个逻辑 route：

| Route ID | Canonical URL | Page | Mount behavior |
|---|---|---|---|
| `home` | `/` | OS Home | 首次进入挂载，之后保留 |
| `works` | `/#works` | Embedded Works | 首次进入挂载，之后保留 |
| `system` | `/#system` | Infinite Canvas iframe | 首次进入设置 iframe `src`，之后保留 |

解析规则：

- 空 Hash 映射到 `home`。
- `#works` 映射到 `works`。
- `#system` 映射到 `system`。
- `#home` 是兼容别名，但立即使用 `history.replaceState` 规范化到 `/`。
- 任何未知、空白变体或未批准 Hash 回退到 `home`，并规范化到 `/`。
- 未知 Hash 不抛异常，不添加新的浏览器历史记录。
- 相同 route 的重复 `hashchange` 不重新挂载、不重复更新 iframe `src`、不重复注册监听。

浏览器历史：

- Pill Navigation 使用真实链接，保留浏览器默认历史语义。
- Back／Forward 必须在 Home、Works 和 System 间正确切换。
- 规范化使用 `replaceState`，普通导航使用真实 Hash 更新。

## 7. Site 模块架构

新增或替换以下文件边界：

```text
src/site/router.js
src/site/site-shell.js
src/site/pill-navigation.js
src/site/system-page.js
src/site/iframe-bridge.js
src/site/scroll-policy.js
src/site/site.css
src/site/main.js
```

职责：

### `router.js`

- 保存三个 route 的不可变定义。
- 解析和规范化 Hash。
- 监听 `hashchange`。
- 提供当前 route snapshot。
- 只处理路由和 metadata，不操作页面内部 DOM。

### `site-shell.js`

- 渲染三个持久页面容器和 Site live region。
- 管理页面首次挂载。
- 切换 `hidden`、`inert`、`aria-hidden` 和 active class。
- 调用可选的 controller `setActive(active)`。
- 捕获局部 mount 异常并保留可导航 Shell。
- Shell 最终销毁时统一销毁已挂载 controller。

### `pill-navigation.js`

- 渲染 Home、Works 和 System 三个真实链接。
- 管理 active、`aria-current`、可见性和 dev snapshot。
- 不解析 route，不直接挂载页面。

### `system-page.js`

- 渲染 System iframe、Loading、Failure、Retry 和 Standalone link。
- 保存 `loaded`、`loading`、`failed` 和 `active` 状态。
- 确保同一个 controller 生命周期内只有一个 iframe。
- 只在第一次 `setActive(true)` 时把 `data-src` 复制到 `src`。

### `iframe-bridge.js`

- 验证 `message` 的 origin、source、结构、type 和 route。
- 只消费批准的 Canvas navigation intent。
- 不访问 iframe 内部 DOM。

### `scroll-policy.js`

- 使用纯函数把 route 和 Home state 映射为 `locked` 或 `scrollable`。
- 不直接读取 Home 内部 DOM。

### `main.js`

- 导入字体、Token 和 Site CSS。
- 组装 Router、Shell、Pill、Home、Works 和 System。
- 不承载路由规则或页面业务逻辑。

现有 `src/site/hash-works-bridge.js` 在新 Router 和 Shell 完整替代后删除，对应 Unit 测试迁移到新的 Stage 5 测试文件。

## 8. 页面挂载与激活生命周期

每个页面 slot 记录：

```text
mounted
active
controller
error
```

行为：

- 首次激活一个未挂载 slot 时调用其 mount factory。
- mount 成功后保存 controller。
- 后续激活只切换可见性和调用 `setActive(true)`。
- 失活调用可选的 `setActive(false)`，但不调用 `destroy()`。
- 非活动容器同时设置 `hidden`、`inert` 和 `aria-hidden="true"`。
- 活动容器移除上述限制并设置 route 标识。
- Shell `destroy()` 对每个已挂载 controller 只调用一次 `destroy()`。

直接进入规则：

- `/` 不创建 Works DOM 或 System iframe。
- `/#works` 不挂载 Home，也不创建 System iframe。
- `/#system` 不挂载 Home 或 Works，只创建 System page 和一个 Canvas iframe。

局部 mount 失败：

- 只在失败 slot 内显示简洁错误信息和 Reload 链接。
- Pill Navigation 保持可用。
- 其他 route 仍可进入。
- 不添加通用错误框架、遥测或远程上报。

## 9. Home 生命周期接口

`mountHome` 增加最小 options：

```js
mountHome(root, {
  onStateChange(state, previousState) {},
})
```

Home controller 增加：

```js
setActive(active)
```

`onStateChange`：

- 每次合法 Home state transition 后调用一次。
- 初始 mount 后提供当前 state。
- 重复或非法事件没有 state 改变时不重复调用。
- Site 使用它控制 Pill 解锁和滚动策略。
- 不替代既有 `home:launch-complete`、`home:zoom-complete` 或导航 intent。

`setActive(false)`：

- document `keydown` 不再消费 Home 快捷键。
- Desktop 设置为不可交互。
- 星星 rAF 停止。
- Exit Transition 暂停 window scroll／resize 响应并保留 progress。
- Home Loop 忽略 window wheel 和触摸输入。
- Home DOM、窗口、图标、贴纸和状态不销毁。
- 已经开始的有限 Launch／Zoom 允许完成到确定状态。

`setActive(true)`：

- 根据当前 Home state 恢复合法监听。
- 重新测量需要视口几何的转场。
- Desktop state 恢复桌面交互和星星。
- 不重复注册监听或重复启动已完成序列。

## 10. Pill Navigation

导航内容：

```text
01 Home
02 Works
03 System
```

语义：

- 使用 `<nav aria-label="Primary">`。
- 每项使用真实 `<a>`。
- 当前项设置 `aria-current="page"`。
- 路由切换后使用 `aria-live="polite"` 播报当前页面。
- 点击 Pill 后焦点保留在当前 active link。
- 直接深链接加载不主动抢夺页面焦点。

显示合同：

- Home `introTyping` 时隐藏、inert 且不可聚焦。
- Home 到达 `introReady` 后显示。
- 一旦本次 document 生命周期内解锁，Launch、Desktop、Exit、Goodbye 和 Loop 不再次隐藏它。
- 直接进入 Works 或 System 时立即显示。
- 直接 Works／System 不要求后台挂载 Home 来取得导航状态。

视觉：

- 桌面距底部约 24px，水平居中。
- 暖白半透明背景，约 16px blur，胶囊圆角。
- active 使用蓝底白字。
- 编号使用 Fira Code。
- 每个目标至少约 44px 高。
- 移动端使用 `bottom: max(16px, env(safe-area-inset-bottom))`。
- 移动端隐藏编号、收紧 padding，但保持触控面积。
- 390px 下不允许横向溢出。

## 11. 滚动策略

Home state 映射：

| Home state | Parent scroll |
|---|---|
| `introTyping` | locked |
| `introReady` | locked |
| `launching` | locked |
| `zoomingIn` | locked |
| `desktop` | scrollable |
| `exiting` | scrollable |
| `goodbye` | scrollable |
| `loopTyping` | scrollable |
| `loopReady` | scrollable |
| `loopingBack` | scrollable |

其他 route：

- Works 为 `scrollable`。
- System 父页面为 `locked`，高度使用 100dvh，Canvas iframe 内部管理交互。

每次 route change：

1. 先应用新 route 的 scroll mode。
2. 连续两个 `requestAnimationFrame` 执行无动画 `scrollTo({ top: 0, left: 0, behavior: 'auto' })`。
3. 避免浏览器滚动锚定和前一路由位置残留。
4. 返回 Home 顶部时，既有 Exit Transition 根据顶部位置自然回退；桌面窗口和图标状态保留。

锁定滚动时只修改批准的 Site class 和必要的 `overflow`／height，不永久写入不可清理的内联样式。

## 12. System iframe

System page 状态：

```js
{
  loaded: false,
  loading: false,
  failed: false,
  active: false,
}
```

iframe：

- `title="Infinite Canvas System"`。
- `data-src="/infinite-canvas.html?embed=site"`。
- 初始没有 `src`。
- 首次 `setActive(true)` 才赋值 `src`。
- load 后隐藏 Loading。
- 后续失活只隐藏父 slot，不移除 iframe。
- 后续重新激活不写入 `src`，不创建第二个 iframe。
- 不增加宽泛 sandbox 权限。

失败状态：

- iframe `error` 时显示局部失败说明。
- Retry 只对同一个 iframe 重设同一个批准 URL。
- Retry 不创建第二个 iframe。
- 提供真实 `/infinite-canvas.html` Standalone 链接。
- System 失败不影响 Home 或 Works。

状态保留验收：

- 在 System 改变 Canvas pan／zoom 或卡片状态。
- 导航到 Works。
- 再返回 System。
- iframe element identity、加载次数和 Canvas 状态保持。

## 13. Canvas Embed Bridge

嵌入模式只在 URL search 参数 `embed=site` 时启用。

Canvas 内现有 `data-back-to-works` 链接保持：

- 原有文字。
- 原有可访问名称。
- 原有焦点样式。
- 独立入口普通 `/#works` 导航。

嵌入模式点击时阻止 iframe 自身导航，并发送：

```js
{
  type: 'site:navigate',
  route: 'works',
}
```

父页面必须同时验证：

- `event.origin === window.location.origin`。
- `event.source === iframe.contentWindow`。
- `event.data` 是非空普通对象。
- `type` 完全等于 `site:navigate`。
- `route` 完全等于 `works`。

任何其他 origin、source、type、route 或 malformed data 静默忽略。

Bridge 不访问父页面 DOM，不暴露 Canvas state，不实现通用 RPC，不接收任意 URL。

## 14. Metadata 合同

Route 切换同步更新：

- `document.title`
- `meta[name="description"]`
- `meta[property="og:title"]`
- `meta[property="og:description"]`

Home 和 Works 沿用 Stage 4 manifest 的字面值。System 使用原创通用 Learning Portfolio 文案。

favicon 和 `og:image` 继续使用 Stage 4 项目资产：

```text
/assets/learning-placeholders/stage-four-mark.svg
/assets/learning-placeholders/stage-four-og.svg
```

Stage 5 不增加 canonical、JSON-LD、Analytics 或新的社交 SDK。

`/#system` 不是新的 HTML input；Stage 4 19-entry source／Vite／dist 合同保持不变。

## 15. 共享 Token

新增：

```text
src/styles/tokens.css
src/styles/tokens.personal.css
```

共享基础 Token 至少包含：

```text
--site-navy
--site-blue
--site-yellow
--site-red
--site-paper
--site-cream
--site-ink
--site-muted
--site-line
--site-font-display
--site-font-body
--site-font-mono
--site-radius-pill
--site-shadow-floating
--site-focus-ring
```

迁移规则：

- Site Shell 和 Pill 全部使用共享 Token。
- Home、Works 和 Canvas 将可安全共享的品牌基础值映射到 Token。
- Home window chrome、Canvas card types 等必须保留的局部语义值继续留在 scoped CSS。
- 不要求消灭所有颜色 literal。
- Token 迁移不得造成未批准的字体、颜色、间距或组件漂移。
- Article、Dashboard 和特殊页面不做全量 Token 重写。

`tokens.personal.css`：

- 由 Site 和独立 Canvas 在基础 Token 后导入。
- 参考版中不覆盖任何值，不改变视觉。
- 未来个人分支首先只在此文件覆盖基础 Token。
- 不提供运行时切换。

## 16. 响应式合同

主要验收视口：

| Viewport | Purpose |
|---|---|
| 1440×900 | 主桌面 |
| 1280×720 | 小桌面 |
| 390×844 | 主移动端 |
| 844×390 | 移动横屏健壮性 |

断点：

- 900px：复杂区域和 Shell 重新排列。
- 768px：Pill、System 和主移动布局。
- 600px：字号、间距和触控目标微调。

规则：

- 优先复用现有页面断点，不创建密集的相邻媒体查询。
- Home 保留已验证的 MacBook、Desktop、Window 和 Sticker 行为。
- Pill 不遮挡 Exit Cue、Window 控件、Goodbye 或 Loop 操作。
- Works 保留移动单列，并为固定 Pill 提供末尾安全空间。
- System iframe 填满可用视口。
- 嵌入 Canvas toolbar、layers panel、zoom dock 和 Back to Works 不被 Pill 遮挡。
- 所有主要操作目标至少约 44px。
- 所有 route 的 document 和 body 横向溢出不大于 0。
- 移动端不得使用桌面整体等比缩小替代真实布局。

## 17. Reduced Motion

在 `prefers-reduced-motion: reduce` 下：

- 继续使用 Home 已通过的终端、Zoom、Stars、Window 和 Exit 快速路径。
- Router 切换不依赖动画完成。
- Pill 出现立即完成，不等待 transform transition。
- System Loading 不使用循环装饰动画。
- Retry、Standalone link、iframe navigation 和 route activation 全部可达。
- Canvas 编辑能力不因嵌入模式或 reduce 失效。

## 18. 性能合同

- `/` 首次加载不创建 Works DOM，不创建或请求 System iframe。
- `/#works` 首次加载不挂载 Home，不创建或请求 System iframe。
- `/#system` 只创建并请求一个 Canvas iframe。
- 返回 System 不重新请求 iframe。
- Home 隐藏时 Stars rAF 停止。
- Home 隐藏时全局 keydown、scroll、wheel 和 touch 不改变 Home 状态。
- 重复 route sync 不重新挂载页面。
- route change、scroll 和 pointermove 不反复查询整页 DOM。
- 保留现有 Canvas performance gate。
- 页面首次加载字体请求数量不因重复 import 产生重复网络资源。
- Site Shell 不新增持续运行的 rAF；双 rAF scroll reset 只在 route change 执行。

## 19. Unit 测试合同

新增或迁移 Unit 覆盖：

- route parsing 和 canonical URL。
- `#home` 与未知 Hash 的 replace normalization。
- 重复 route sync 被忽略。
- Back／Forward route callback。
- Site Shell slot 首次 mount、重复 activate 和 destroy once。
- 非活动页面 `hidden`、`inert`、`aria-hidden`。
- mount failure 局部隔离。
- Pill active、`aria-current` 和显示解锁策略。
- Home state 到 scroll policy 的完整映射。
- Home `onStateChange` 只在合法 transition 后触发。
- Home `setActive(false)` 暂停全局输入和星星。
- System 首次激活设置 `src`，后续激活不重复设置。
- System load、error 和 retry state。
- iframe message origin、source、shape 和 allowlist。
- Canvas embed query 判断和 navigation intent。
- 共享 Token 必需字段存在，personal override 不改变参考值。

所有功能测试遵循先失败测试、再最小实现。

## 20. E2E 合同

至少覆盖：

- `/` 只挂载 Home，Pill 在 Intro Ready 前隐藏。
- Home Ready 后 Pill 显示且 Home active。
- `/#works` 直接进入 Works，Home 未挂载，System 未请求。
- `/#system` 直接进入 System，只请求一个 iframe。
- Home → Works → Home 保留 Home Desktop、Window 和图标状态。
- System → Works → System 保留 iframe identity 和 Canvas 状态。
- Browser Back／Forward 在三 route 间工作。
- `/#home` 和未知 Hash 规范化为 `/`。
- 三个 route metadata 正确。
- Pill active、真实 href、键盘焦点和移动触控面积正确。
- Home Intro／Launch scroll lock。
- Home Desktop／Exit 和 Works scrollable。
- System parent scroll locked。
- Canvas embed Back to Works 通过父 Router 导航一次。
- 非法 postMessage 不导航。
- System iframe error 显示 Retry 和 Standalone link。
- Retry 不创建第二个 iframe。
- Reduced Motion 可到达三个 route。
- 1440×900、1280×720、390×844 和 844×390 无横向溢出。
- 全流程 console error 和 pageerror 为 0。
- `/works.html`、`/infinite-canvas.html` 和其他 17 route 独立入口继续通过 Stage 4 E2E。

## 21. Visual 合同

Stage 4 的 112 个 Visual 测试必须全部保留在 suite 中，不删除或降低阈值。

批准内的既有 baseline 变化：

- Home `introTyping` 的 MacBook baseline 中 Pill 仍隐藏，应保持原视觉。
- Home `introReady` 及之后的现有截图会出现批准的 Pill Navigation；这些受影响 baseline 可以逐张审查后更新。
- Standalone Works 和 Standalone Canvas baseline 不应因 Site Shell 改变。
- Token 迁移本身不得造成 Pill 之外的未批准漂移。

新增整合态 Visual 测试 7 项：

| State | Viewport |
|---|---|
| Embedded Works + active Pill | 1440×900 |
| Embedded Works + active Pill | 1280×720 |
| Embedded Works + active Pill | 390×844 |
| System Loading + active Pill | 1440×900 |
| System Canvas Loaded + active Pill | 1440×900 |
| System Canvas Loaded + active Pill | 1280×720 |
| System Canvas Loaded + active Pill | 390×844 |

如果实施启动基线仍为 112，Stage 5 预期 Visual 测试总数为 119。真实数量以 launch audit 为准，但 7 项新增整合态合同不变。

所有新增或更新 baseline 必须：

- 使用 bundled Chromium on Windows。
- 固定时钟、字体和 Home／Canvas 状态。
- 在原尺寸逐张审查。
- 不使用测试专属定位 CSS。
- 不使用更高阈值掩盖字体、布局或颜色错误。

## 22. Build 与回归合同

最终必须运行：

```text
npm.cmd run portfolio:inventory:check
npm.cmd run portfolio:stage-four:report
npm.cmd run portfolio:stage-four:check
npm.cmd test
npx.cmd playwright test tests/e2e --grep-invert @performance --workers=4
npx.cmd playwright test tests/e2e/performance.spec.js --workers=1
npm.cmd run test:visual
npm.cmd run build
node scripts/check-stage-four-entries.mjs --dist
```

Build 必须继续满足：

- 19 个 Vite HTML input。
- 19 个 source HTML。
- 19 个 dist HTML。
- 17 条 registry route `implemented + matched`。
- `/#system` 不增加第二个 Canvas HTML entry。
- 静态服务器可直接访问全部独立入口，并可刷新三个主 Hash route。

## 23. Git 与执行边界

建议实施：

```text
branch: feature/site-integration
worktree: E:\Projects\design-website\.worktrees\site-integration
```

执行前：

- 从用户批准时最新的 `main` 创建。
- 记录 literal base commit。
- 验证 `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- 运行并记录继承 gate。

执行中：

- 使用单一大型 Plan，严格按任务顺序。
- 可以按任务使用新鲜独立执行上下文，但不得并行。
- 每个任务失败测试 → 最小实现 → 相关验证 → diff 审查 → 独立提交。
- 不覆盖其他 worktree 或并发 session。

完成后：

- 创建 Stage 5 Verification。
- 更新 `CLAUDE.md` 并通过同步脚本生成 `AGENTS.md`。
- 工作区干净。
- 停止并交给用户 preview。
- 不自动合并 `main`。
- 用户批准并完成 main merge 后，才创建 `feature/personal-design`。

## 24. 建议任务拆分

一个可执行 Plan 内按以下顺序：

1. Stage 5 freshness 和继承基线审计。
2. 共享 Token 与无视觉变化迁移。
3. Hash Router 和 metadata。
4. 持久 Site Shell 与 Home 生命周期。
5. Pill Navigation 和 Scroll Policy。
6. System iframe 和 Canvas Embed Bridge。
7. 响应式、Reduced Motion 和性能收口。
8. Stage 5 E2E 和 Visual Matrix。
9. 全量 Gate、Verification、规则同步和个人化指南。

## 25. 完成门

只有以下条件全部满足，Stage 5 才能标记完成：

- Home、Works、System 三个主 route 正确。
- `#home` 和未知 Hash 正确规范化。
- 三个页面按需首次挂载，之后保持状态。
- Home 隐藏时全局输入和持续动画暂停。
- System 首次进入才加载一个 iframe。
- 返回 System 保留 iframe identity 和 Canvas 状态。
- Canvas embed Back to Works 通过受限同源消息工作。
- Pill 显示时机、active、键盘和移动触控正确。
- Scroll Policy 与全部 Home state 一致。
- 19-entry 和 17-route Stage 4 合同保持。
- 共享 Token 完成且没有 Pill 之外的意外视觉漂移。
- 1440×900、1280×720、390×844 和 844×390 可操作且无横向溢出。
- Reduced Motion 完整可达。
- 现有 Visual tests 全部保留，7 项整合态 Visual 新增并审查。
- 全量 Unit、E2E、Performance、Visual、Inventory 和 Build 通过。
- Stage 5 Verification 使用真实数量和提交证据。
- `docs/learning/personalization-start.md` 完成。
- `CLAUDE.md` 与 `AGENTS.md` 同源。
- 功能 worktree 干净。
- 未合并 `main`，未创建个人设计分支。

完成后，用户可在 `feature/site-integration` preview。用户批准合并 `main` 后，Stage 5 参考整合版成为学习复刻的最终完成基线，并可从最新 `main` 创建 `feature/personal-design` 开始个人化。
