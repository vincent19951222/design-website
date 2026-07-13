# OS 首页第三批设计规格

## 1. 目标与范围

阶段三第三批承接第二批已经稳定发出的：

```text
home:desktop-open-intent
```

在现有空 `[data-window-layer]` 中实现完整、可测试的最小窗口系统。本批覆盖权威总规划的：

- 18.9 实现窗口管理器。
- 18.10 实现文件夹内部窗口。

本批包含：

- 普通内容窗口。
- 文件夹窗口。
- iframe 窗口。
- 关闭、置顶、标题栏拖动和右下角 Resize。
- 标题栏移动超过 4px 后才真正开始拖动。
- 同一资源重复打开时复用并置顶。
- iframe 外部打开按钮。
- iframe 加载中状态与最小失败降级提示。
- 文件夹内部的子文件、子文件夹、外链和未来 Works navigation intent。
- 1440×900、1280×720 和 390×844 的窗口可操作路径。

本批不包含：

- 星星推开、点击生成和动态壁纸。
- 贴纸拖动。
- 滚动退出、`zoomingOut`、Goodbye、Back to Start 和循环。
- Works 页面、Hash Router 或真实站内导航。
- 窗口最小化、最大化、任务栏、Dock、多桌面或持久化布局。
- React、Vue、动画库或通用状态管理库。

所有窗口内容使用通用学习材料，不复制 Esther 的个人文字、图片或品牌资产。

## 2. 已核对的起点

- 基线：`feature/os-home@090999e`。
- 第三批分支：`feature/os-home-windows`。
- worktree：`E:\Projects\design-website\.worktrees\os-home-windows`。
- 首页已经稳定进入 `desktop` 状态。
- `desktop.js` 已渲染 menubar、surface、图标和空 window layer。
- `desktop-icons.js` 已统一发出 `home:desktop-open-intent`。
- intent detail 已包含 `id`、`label`、`kind`、`resourceUrl`、`windowTemplateId` 和 `inputType`。
- `canvas-lab` 已指向 `/infinite-canvas.html`。
- `learning-notes`、`project-library` 和 `reading-list` 已具有稳定 template id。

第三批不改变 intent 的语义，也不让图标控制器了解窗口 DOM。

## 3. 方案比较与选择

### 方案 A：资源注册表 + 单一窗口管理器 + 事件委托（采用）

- `window-resources.js` 定义允许打开的普通、文件夹和 iframe 资源。
- `window-manager.js` 统一管理窗口实例、几何、z-index、pointer 生命周期和去重。
- `desktop.js` 只负责把现有 open intent 交给窗口管理器。
- window layer 使用一次事件委托处理关闭、外部打开和文件夹内部动作。

优点：每种窗口共享同一套交互约束；资源白名单与窗口机制分离；第四、第五批不需要修改图标控制器。代价是新增两个职责明确的小模块和一个独立样式文件。

### 方案 B：每个图标单独创建并维护窗口（不采用）

初始代码更直接，但每个图标都会重复创建、监听、拖动、Resize 和关闭逻辑，无法可靠处理层级、去重与销毁。

### 方案 C：全局 Store 或窗口组件框架（不采用）

可以支持未来复杂桌面，但本批只有四个受控资源和最小窗口能力。引入全局 Store、组件生命周期或框架会扩大范围并增加测试成本。

采用方案 A。窗口状态只存在于 window manager 内，不进入首页状态机；首页仍保持 `desktop`，窗口是该状态下的局部 UI。

## 4. 模块边界

新增：

```text
src/home/window-resources.js
src/home/window-manager.js
src/home/window.css
tests/unit/window-manager.test.js
tests/unit/window-resources.test.js
tests/e2e/home-windows.spec.js
```

修改：

```text
CLAUDE.md
AGENTS.md
src/home/main.js
src/home/desktop.js
tests/e2e/home-desktop.spec.js
tests/visual/home.visual.spec.js
```

职责：

- `window-resources.js`：受信任资源注册表、普通内容和文件夹内容数据、descriptor 创建。
- `window-manager.js`：窗口实例 Map、去重、渲染外壳、层级、拖动、Resize、关闭、Resize 重约束和清理。
- `window.css`：窗口 chrome、内容、iframe、文件夹条目和三档响应式样式。
- `desktop.js`：创建并销毁 manager，把现有 window layer 和 desktop surface 传入。
- `home.js`：不管理窗口实例，不新增首页状态。
- `desktop-icons.js`：不修改 open intent 格式，不创建窗口。

不创建通用 Store，不把窗口代码写回 `home.js`。

## 5. 资源注册表

资源只由本地注册表决定。窗口管理器接收 intent 后使用 `detail.id` 查找资源，不直接信任事件中可伪造的 `resourceUrl` 或 `windowTemplateId`。

资源 descriptor：

```text
id
type            template | folder | iframe
title
dedupeKey
preferredSize   width, height
templateId      可选
resourceUrl     iframe 可选
externalUrl     iframe 外部打开可选
```

注册资源：

| Desktop id | type | title | dedupeKey |
|---|---|---|---|
| `learning-notes` | `template` | Learning Notes | `template:learning-notes` |
| `project-library` | `folder` | Project Library | `folder:project-library` |
| `canvas-lab` | `iframe` | Canvas Lab | 规范化后的 `iframe:<absolute-url>` |
| `reading-list` | `template` | Reading List | `template:reading-list` |

所有四种资源都使用单实例语义：重复打开不创建第二个窗口，只将已有窗口置顶并恢复焦点。权威总规划只强制 iframe 去重；本批将同样规则应用到桌面文件和文件夹，减少误触重复窗口，符合桌面 UX。

未知 id、缺失 descriptor 或未注册 URL 被忽略，不创建空窗口，也不抛出未处理错误。

## 6. 窗口实例模型

window manager 内部使用：

```text
id              运行时 window id
resourceId      注册资源 id
dedupeKey
type
title
x
y
width
height
zIndex
element
opener           打开窗口的元素
```

管理结构：

```text
instancesById: Map<windowId, instance>
windowIdByDedupeKey: Map<dedupeKey, windowId>
activeWindowId
nextZIndex
openSequence
```

本批不把实例序列化到 localStorage。页面刷新后重新从空桌面开始。

## 7. 窗口创建与去重

打开流程：

1. 收到 `home:desktop-open-intent`。
2. 使用 `detail.id` 查找注册 descriptor。
3. descriptor 不存在时安全忽略。
4. dedupe key 已存在时，将已有窗口置顶并聚焦，不创建 DOM。
5. 计算初始尺寸和位置。
6. 渲染统一 window chrome。
7. 按 type 渲染普通内容、文件夹内容或 iframe。
8. 写入两个 Map。
9. 置顶并聚焦标题栏或窗口根。

每个 open intent 最多产生一个明确结果：创建一个窗口、复用并置顶一个窗口，或安全忽略。window manager 只在首页进入 `desktop` 后随 desktop 挂载；intro、launching、zoomingIn 期间没有 manager，离开或销毁 desktop 后监听也必须移除，因此这些状态中的 intent 不得创建窗口。

运行时 id 使用稳定前缀和递增序号：

```text
home-window-1
home-window-2
```

不使用随机数，确保测试与调试稳定。

## 8. 初始几何与层叠

所有坐标相对 `[data-window-layer]`，该 layer 与 desktop surface 同尺寸，不包含 menubar。

桌面初始尺寸：

```text
width  = min(preferredWidth, 700px, surfaceWidth * 0.88)
height = min(preferredHeight, 520px, surfaceHeight * 0.75)
```

默认 preferred size：

| 类型 | width | height |
|---|---:|---:|
| 普通内容 | 560 | 400 |
| 文件夹 | 620 | 430 |
| iframe | 700 | 520 |

最小尺寸：

```text
desktop: 320 × 220
mobile:  280 × 200
```

初始位置位于 surface 中心附近。第 N 个新窗口使用 26px cascade offset；若偏移会越界，则从基础中心位置重新开始。窗口始终保留 8px 安全边距。

z-index 从 100 开始递增。打开、点击窗口或 pointerdown 标题栏都会调用 `focusWindow(id)`。不实现 z-index 压缩；本批窗口数量有限。

## 9. 统一窗口 DOM

窗口结构：

```text
article.desktop-window[role=dialog][aria-modal=false]
├─ header.desktop-window__titlebar
│  ├─ button.desktop-window__close
│  ├─ strong.desktop-window__title
│  └─ iframe only: a/button desktop-window__external
├─ section.desktop-window__content
│  └─ template | folder | iframe
└─ button.desktop-window__resize-handle
```

每个窗口用 `aria-labelledby` 指向唯一 title id。窗口是非模态 dialog，不锁住页面其余区域。

关闭按钮使用真实 `<button>` 和明确 accessible name。iframe 外部打开使用真实 `<a target="_blank" rel="noopener noreferrer">`，不依赖 JavaScript popup。

## 10. 普通内容窗口

普通窗口使用原创学习内容：

### Learning Notes

- 标题和日期标签。
- 三个简短学习观察。
- 一个中性 next-step 提示。

### Reading List

- 三条通用学习主题。
- 状态标签：queued / reading / reviewed。
- 不链接到 Esther 或复制第三方文章文字。

内容由注册表中的固定数据渲染，不允许 intent 注入 HTML。

## 11. 文件夹内部窗口

Project Library 是 folder window，包含：

- 子文件：Learning Notes，使用 `data-win="learning-notes"`。
- 子文件：Reading List，使用 `data-win="reading-list"`。
- 子文件夹：Practice Archive，使用 `data-win="practice-archive"`。
- 外链：Learning Reference，使用 `data-href="https://example.com/learning-reference"`。
- 未来 Works：使用 `data-goto="works"`。

`practice-archive` 是仅由文件夹内部打开的注册 folder descriptor，包含三个静态练习条目；它不是新的桌面图标。

window layer 只注册一次 click 事件委托：

- `[data-win]`：查找注册 descriptor 并打开/置顶窗口。
- `[data-href]`：通过受控 external opener 打开新标签；测试注入替代函数，不访问网络。
- `[data-goto]`：发出冒泡的 `home:navigation-intent`，detail 为 `{ target: 'works' }`。

第三批不实现 Works 页面、Router 或真实导航。navigation intent 是阶段四/五的稳定交接点。

## 12. iframe 窗口

Canvas Lab 使用：

```text
/infinite-canvas.html
```

iframe 规则：

- `title="Canvas Lab"`。
- `loading="lazy"`。
- `sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"`。
- 只允许注册表中的 URL。
- 标题栏提供外部打开链接。
- 同一规范化 URL 只存在一个窗口。
- iframe 加载不阻塞窗口 chrome 显示。
- iframe 创建时在 content 区显示简短的 `Loading Canvas Lab…` 状态；收到 `load` 后移除。
- 收到 `error`，或 8 秒内没有收到 `load` 时，显示非阻塞的最小提示 `Canvas preview unavailable. Open it in a new tab.`，保留标题栏外部打开链接和窗口关闭能力。
- 失败提示不伪造 Canvas 页面，不自动重试，也不建立跨域消息协议；迟到的成功 `load` 可以清除提示。
- 每个 iframe 的 watchdog 在成功、关闭窗口或 manager `destroy()` 时清理。

## 13. 关闭与焦点恢复

关闭流程：

1. 从两个 Map 删除实例。
2. 移除窗口 DOM。
3. 若关闭的是 active window，将当前最大 z-index 的剩余窗口设为 active。
4. 优先将焦点返回原始 opener；若 opener 已不在 DOM，则聚焦新的 active window；无窗口时聚焦 desktop surface。

重复关闭、关闭未知 id 或 destroy 后关闭均安全忽略。

本批不添加关闭动画，避免视觉过渡与 pointer 清理竞争；只提供轻微 CSS opacity/transform 入场，并在 reduced-motion 下关闭。

## 14. 标题栏拖动

- 只有 `.desktop-window__titlebar` 的非交互空白区域可开始拖动。
- close、external link 和其他 button/anchor 不启动拖动。
- pointerdown 时记录窗口初始 x/y 与 client 坐标，并设置 Pointer Capture。
- 位移平方达到 `4²` 前只保留候选手势，不改变窗口位置；达到阈值后才进入 `.is-moving`。
- pointermove 使用纯函数约束位置。
- pointerup、pointercancel 和 lostpointercapture 使用同一清理路径。
- 拖动时窗口置顶，并添加 `.is-moving`。
- iframe 在 `.is-moving` 期间 `pointer-events: none`，防止嵌入内容抢占手势。
- 拖动后窗口不得越过 8px surface 安全边距，标题栏和关闭按钮始终可见。

不实现磁吸、网格吸附、窗口间碰撞或惯性。

## 15. Resize

- 右下角使用真实可聚焦 resize button，pointer 触控区域桌面至少 24×24px、移动至少 44×44px。
- pointerdown 时记录初始宽高与坐标并置顶。
- pointermove 计算 width/height，并限制在最小尺寸与 surface 可用空间之间。
- 窗口 x/y 不因右下角 Resize 改变。
- pointerup、pointercancel 和 lostpointercapture 统一清理。
- `.is-resizing` 期间 iframe 禁用 pointer events。
- Resize 后关闭按钮、标题栏和 handle 必须仍可操作。

键盘 Resize 不在本批范围；button 保留 focus-visible 反馈和 accessible label，pointer 是本批明确交互。

## 16. Viewport Resize

浏览器 Resize 时：

- 使用单个 requestAnimationFrame 合并事件。
- 每个窗口重新约束 x/y/width/height。
- 若新 surface 小于当前窗口，先缩小到允许最大尺寸，再约束位置。
- active z-index 和窗口内容不改变。
- iframe 不 reload。
- destroy 后不再响应 Resize。

单元测试覆盖纯几何；E2E 验证窗口在 1440×900 缩到 390×844 后仍可关闭和操作。

## 17. 移动端策略

390×844 不是桌面窗口等比缩小：

- menubar 保持第二批 44px。
- 初始窗口使用 surface 宽度减 16px，最大高度为 surface 高度减 16px。
- 第一窗口距 surface 顶部和左右各约 8px。
- 多窗口只使用 10px 小 cascade，避免标题栏离屏。
- titlebar 高度至少 44px。
- close、external 和 resize 控件触控区域至少约 44px。
- 普通与文件夹内容允许内部纵向滚动。
- iframe 填满 content 区域。
- 窗口层本身不得产生横向页面溢出。

移动端仍支持拖动、置顶、关闭和 Resize，但不要求同时舒适展示四个窗口；核心标准是所有控件可达且不越界。

## 18. Reduced Motion

- 窗口打开的轻微淡入/上移缩短为近乎即时。
- 拖动、置顶、Resize、关闭和 iframe 功能不改变。
- 不引入依赖动画完成事件的状态逻辑。

## 19. 销毁与错误处理

`destroy()` 必须：

- 移除 open intent、click delegation、pointer 和 Resize 监听。
- 结束活动中的 drag/resize gesture。
- 移除所有窗口 DOM。
- 清空两个 Map。
- 取消待执行 Resize rAF。
- 清理所有 iframe load/error 监听和加载 watchdog。

安全降级：

- 未知资源：忽略并返回 `null`。
- 无效/零尺寸 surface：使用安全最小值，下一次 Resize 再重约束。
- external opener 抛错：捕获并保持窗口可用。
- iframe URL 构造失败：不创建窗口。
- 任意重复输入不得产生未处理异常。

## 20. 单元测试

### Window geometry

- 初始 width/height 遵守 700、88%、520、75% 上限。
- desktop 和 mobile 最小尺寸正确。
- cascade offset 正确并在越界时回绕。
- drag 位置约束保留 8px 安全边距。
- 4px 拖动阈值边界正确，阈值前不改变位置。
- Resize 遵守最小尺寸和右下边界。
- viewport 缩小时先缩尺寸再约束位置。

### Registry and dedupe

- 四个 desktop id 映射到正确 descriptor。
- Canvas URL 被规范化为稳定 dedupe key。
- 未知 id 返回 null。
- 文件夹内部 `practice-archive` 可以注册并打开。
- intent 中伪造的 URL 不覆盖注册表 URL。

### Manager state

- 重复 dedupe key 返回已有实例并只提升 z-index。
- 一个 intent 只返回 created、reused 或 ignored 其中一种结果。
- focusWindow 单调提升层级。
- close 清除两个 Map 并选择下一个 active window。
- destroy 幂等。
- manager `destroy()` 后，fake surface 再派发 open intent、Resize 或 pointer 事件都不改变 state，也不调用 renderer。

manager state 测试使用可注入 renderer 或最小 fake element，不引入 jsdom 依赖。

## 21. E2E

- 双击 Learning Notes 创建一个普通窗口。
- 触摸端第一次点击选中、第二次点击打开普通窗口。
- 双击 Project Library 创建文件夹窗口。
- 双击 Canvas Lab 创建 iframe 窗口。
- 相同图标或文件夹条目重复打开只保留一个窗口并置顶。
- 打开多个窗口后点击较低窗口会置顶。
- close 不启动标题栏拖动，并恢复焦点。
- 标题栏可以拖动，窗口保持在 surface 内。
- pointercancel 后下一次拖动仍正常。
- resize handle 可以放大、缩小并遵守最小尺寸。
- Resize 后 close 和 handle 仍可操作。
- iframe 标题、sandbox、src 和 external link 正确。
- iframe 成功 load 清除 loading 状态；error 或 watchdog 超时显示最小降级提示且外部链接仍可用。
- iframe 内部 pointer 不拖动父窗口。
- 文件夹 `data-win` 打开子窗口。
- `data-href` 调用一次注入的 external opener。
- `data-goto` 发出一次 `home:navigation-intent`，不改变 URL。
- 390×844 可以打开、置顶、拖动、Resize 和关闭窗口。
- 页面无横向溢出。
- intro、launching、zoomingIn 期间派发 open intent 不创建窗口；desktop 销毁后再次派发也不响应。
- pageerror 和 console error 为 0。

## 22. 视觉回归

新增七个 Windows Chromium 基线：

- 普通窗口打开：440×900。
- iframe 窗口打开：440×900。
- 文件夹窗口打开：440×900。
- 两个窗口同时打开、active window 明确：1440×900。
- 一个窗口拖动后的状态：1440×900。
- 一个窗口 Resize 后的状态：1440×900。
- 移动窗口状态：390×844。

视觉测试固定时间、窗口打开顺序、初始几何、iframe 加载状态和字体。440×900 验证窄而高的窗口构图，390×844 单独验证明确的移动操作路径。iframe 视觉基线等待已知 Canvas shell；若仍存在非窗口 chrome 的稳定性噪声，只允许遮罩 iframe 内部动态画布，不得遮罩 loading/error 状态、标题栏或窗口边界。

## 23. 验收与工程门

- Vanilla JavaScript + Vite，不引入框架或窗口库。
- 每个任务遵循失败测试、最小实现、相关回归、diff 审查和任务级提交。
- `home:desktop-open-intent` 保持第二批兼容。
- Infinite Canvas 独立入口和完整回归保持通过。
- window layer 只包含本批真实窗口，不出现假窗口占位。
- 四个受控资源都可打开、复用、置顶和关闭。
- drag/resize 不泄漏全局监听。
- 390×844 所有窗口控制可达且无横向溢出。
- reduced-motion 不阻断功能。
- 控制台错误为 0。
- 全量 unit、E2E、视觉、性能和双入口 build 通过。
- `CLAUDE.md` 与 `AGENTS.md` hash 一致。

## 24. 任务级提交建议

```text
docs: define os home window third batch
test: specify window resources and geometry
feat: add window manager shell and focus
feat: add window drag resize and close
feat: add normal and folder window content
feat: add deduplicated canvas iframe window
test: verify responsive home window system
test: approve home window visual states
docs: mark os home window batch complete
```

实施前必须由用户确认本规格和对应计划。确认前只允许修改规划文档和规则镜像，不得修改产品实现或测试。
