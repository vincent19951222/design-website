# OS 首页第二批设计规格

## 1. 目标与范围

阶段三第二批承接第一批唯一的 `home:launch-complete` 交接点，完成一个可连续验收的体验切片：

```text
launching → zoomingIn → desktop
```

本批只包含：

- 扩展首页状态机到 `zoomingIn` 和 `desktop`。
- MacBook 内屏精确放大并由蓝色遮罩交接到桌面。
- OS 桌面的静态视觉骨架。
- 桌面图标的选择、取消、拖动和 open intent。
- 1440×900、1280×720 和 390×844 的可操作响应式路径。

本批明确不包含：

- 窗口管理器、普通窗口、iframe 窗口或文件夹窗口。
- 星星推开、点击生成或其他高级壁纸交互。
- 完整贴纸拖动。
- 滚动退出、Goodbye、Back to Start 或循环。
- Works、Hash Router 或阶段五整合。

所有内容使用通用学习主题。图标、贴纸和桌面文案均为本项目原创的中性内容，不复制 Esther 的个人文字、图片、商标或品牌资产。

## 2. 已核对的起点

- 基线分支：`feature/os-home@b1aa616`。
- 新分支：`feature/os-home-desktop`。
- 新 worktree：`E:\Projects\design-website\.worktrees\os-home-desktop`。
- 第一批已有 `introTyping`、`introReady`、`launching` 三个状态。
- 第一批进度模块完成后只发出一次 `home:launch-complete`。
- 第一批已有 `window.__homeApp` 开发检查入口、Playwright Clock 和 Windows Chromium 视觉基线。
- Infinite Canvas 保持在 `/infinite-canvas.html`，本批不修改 Canvas 实现。

`CLAUDE.md` 是规则权威来源，`AGENTS.md` 通过 `scripts/sync-agent-rules.ps1` 生成。两者必须持续保持相同 SHA-256。

## 3. 方案比较与选择

### 方案 A：纯几何模块 + DOM 转场控制器 + 独立桌面模块（采用）

- `zoom-transition.js` 负责纯几何、Zoom 生命周期、Resize 重算和测试 seek。
- `home.js` 是唯一允许推进首页状态的协调器。
- `desktop.js` 只负责桌面数据、静态 DOM、时钟和生命周期。
- `desktop-icons.js` 负责图标选择、pointer 拖动、约束和 open intent。

优点是边界清晰，Zoom 数学和拖动规则可在 Node 环境单测，DOM 行为由 E2E 验证；第三批可直接消费 open intent，而无需拆除临时窗口代码。代价是新增三个小模块，但每个模块只有单一职责。

### 方案 B：全部继续写入 `home.js`（不采用）

文件更少，但状态、动画计时、桌面渲染和 pointer 手势会形成一个难以隔离测试的大控制器，也会让第三批窗口管理器接入时继续膨胀。

### 方案 C：使用 Web Animations API 建立完整时间线（不采用）

暂停和定位动画时间点较直接，但本批仍需额外处理 Resize 后目标几何变化、测试环境时间控制和完成回调一致性。相较于本批需求，完整时间线抽象过重。

采用方案 A，并使用 CSS transition 表现实际动画、显式计时器控制状态交接、纯函数插值提供稳定的 50% 视觉检查。不会建立通用动画框架。

## 4. 状态机与事件

新增状态：

```text
zoomingIn
desktop
```

新增内部事件：

```text
LAUNCH_COMPLETE
ZOOM_COMPLETE
```

合法转换矩阵：

| 当前状态 | 事件 | 下一状态 | 副作用 |
|---|---|---|---|
| `introTyping` | `SKIP_INTRO` / `INTRO_COMPLETE` | `introReady` | 保持第一批行为 |
| `introReady` | `LAUNCH` | `launching` | 启动十二格进度 |
| `launching` | `LAUNCH_COMPLETE` | `zoomingIn` | 计算几何并只启动一次 Zoom |
| `zoomingIn` | `ZOOM_COMPLETE` | `desktop` | 在遮罩覆盖期间显示桌面 |
| 任意其他组合 | 任意事件 | 不变 | 不执行副作用 |

约束：

- 进度条未完成时不能进入 `zoomingIn`。
- `home:launch-complete` 仍作为外部可观察事件保留，但是否开始 Zoom 由状态机决定。
- 重复 `LAUNCH_COMPLETE`、重复 `home:launch-complete`、Enter、CTA 或回访计时均不能创建第二次 Zoom。
- `ZOOM_COMPLETE` 只在 `zoomingIn` 有效。
- 状态写入继续集中在 `home.js`；Zoom 和桌面模块通过回调请求事件，不直接修改首页状态。

## 5. Zoom 几何

### 5.1 输入

每次开始 Zoom，以及 `zoomingIn` 期间发生 Resize 时，读取：

- `screen.getBoundingClientRect()`。
- `wrapper.getBoundingClientRect()`。
- `window.innerWidth`。
- `window.innerHeight`。

不缓存第一批静态布局的 rect，也不从 CSS 参考尺寸反推真实位置。

### 5.2 Scale

让内屏完整覆盖视口所需的最小比例：

```text
scale = max(viewportWidth / screenWidth, viewportHeight / screenHeight)
```

视觉遮罩负责消除边缘舍入产生的接缝，因此不额外引入不可测试的魔法 overscan 值。

### 5.3 Translate

wrapper 使用 `transform-origin: 50% 50%`。定义：

```text
screenCenter  = screen rect 的中心
wrapperCenter = wrapper rect 的中心
viewportCenter = 视口中心

scaledScreenCenter = wrapperCenter
  + (screenCenter - wrapperCenter) * scale

translate = viewportCenter - scaledScreenCenter
```

最终变换：

```css
transform: translate(var(--zoom-x), var(--zoom-y)) scale(var(--zoom-scale));
```

这个公式同时处理内屏中心与整个 MacBook wrapper 中心不重合的情况，避免简单居中 scale 导致屏幕偏移。

### 5.4 插值和稳定中点

测试检查接口使用线性几何插值：

```text
translate(progress) = targetTranslate * progress
scale(progress) = 1 + (targetScale - 1) * progress
```

`seek(0.5)` 会：

- 停止自动完成计时器。
- 关闭 transition。
- 应用精确 50% 的 translate 和 scale。
- 应用对应的终端淡出、模糊和蓝色遮罩进度。
- 保持首页状态为 `zoomingIn`，不提前切桌面。

该入口只通过开发检查 API 暴露给 Playwright，不成为产品 UI。

## 6. Zoom 时间线与清理

正常动效采用约 1.8 秒的协调时间线：

| 时间 | 行为 |
|---:|---|
| 0ms | 状态进入 `zoomingIn`，读取 rect，写入目标 CSS 变量 |
| 0–1500ms | wrapper 执行 translate + scale |
| 0–1050ms | 终端内容轻微放大、降低透明度并增加少量 blur |
| 1200ms | 蓝色遮罩开始出现 |
| 1500ms | 遮罩达到不透明，切换 Hero 与桌面 DOM |
| 1500–1800ms | 遮罩在桌面上方淡出 |
| 1800ms | 发送 `ZOOM_COMPLETE`，状态进入 `desktop` 并清理临时样式 |

“切换桌面”发生在遮罩不透明期间，用户不会看到 Hero 被移除或桌面初次布局的闪烁。

清理内容：

- 清除 Zoom、遮罩和 inspection class。
- 清除 wrapper 的临时 CSS 自定义属性和 inline transform。
- 移除 `zoomingIn` 期间的 Resize 监听。
- 取消未完成计时器。
- Hero 设为隐藏但不销毁整个首页根节点，桌面继续由同一 app 生命周期管理。

若 app 在转场中销毁，所有计时器、Resize 监听和临时样式必须立即清理，且不得进入桌面。

## 7. Resize 行为

- `zoomingIn` 期间使用单个 `requestAnimationFrame` 合并连续 Resize。
- 每次重算都重新调用两个 `getBoundingClientRect()`，并更新目标 CSS 变量。
- 正常动画继续朝新目标过渡。
- inspection 模式保持原 progress，用新几何重新插值，因此 Resize 后仍稳定停在 50%。
- 进入 `desktop` 后不再计算 Zoom 几何。
- 已拖动图标在 Resize 后单独重新约束到新的 desktop surface 内；未拖动、仍以 `right/top` 定位的图标继续使用响应式初始布局。

## 8. Reduced Motion

`prefers-reduced-motion: reduce` 不改变状态图：

```text
launching → zoomingIn → desktop
```

差异只在时间和视觉：

- Zoom 缩短为快速淡出、蓝色遮罩交接和桌面淡入，总时长约 120ms。
- 不执行大幅 scale 运动。
- 仍调用相同的 `LAUNCH_COMPLETE` 和 `ZOOM_COMPLETE` 路径。
- E2E 不允许通过直接设置 desktop 状态绕过 `zoomingIn`。

## 9. OS 桌面骨架

### 9.1 DOM 结构

`desktop.js` 渲染：

```text
desktop-shell
├─ desktop-menubar
│  ├─ product label
│  ├─ workspace label
│  └─ dynamic clock
└─ desktop-surface
   ├─ static star field
   ├─ static sticker placeholders
   ├─ desktop icon layer
   └─ empty window container
```

本批不创建任何窗口 DOM。window container 只是第三批的稳定挂载点。

### 9.2 视觉方向

- menubar 使用浅色半透明表面、细边界和紧凑信息密度。
- desktop surface 使用清晰的学习蓝主色，不复刻第三方壁纸或品牌图形。
- 星星由固定坐标数据渲染，视觉稳定，不响应鼠标，也不允许点击生成。
- 贴纸是静态原创占位，例如 “build / test / learn” 和简化网格便笺；不绑定 pointer 拖动。
- 图标位于右侧，使用本项目的通用学习内容和 CSS/文本图形，不使用 macOS 或 Esther 的资产。

### 9.3 动态时钟

- 使用 `Intl.DateTimeFormat` 输出本地星期、小时和分钟。
- 初次渲染立即更新。
- 定时器只更新到分钟精度，不做每秒刷新。
- `createDesktop` 接受可注入的 `now` 和计时函数，视觉测试使用固定时间。
- desktop 销毁时清理时钟计时器。

### 9.4 初始图标数据

使用四个中性条目：

| id | label | kind | 本批 open intent 数据 |
|---|---|---|---|
| `learning-notes` | Learning Notes | `file` | `windowTemplateId: learning-notes` |
| `project-library` | Project Library | `folder` | `windowTemplateId: project-library` |
| `canvas-lab` | Canvas Lab | `app` | `resourceUrl: /infinite-canvas.html` |
| `reading-list` | Reading List | `file` | `windowTemplateId: reading-list` |

数据可包含桌面和移动的初始 `right/top`，但本批不保存用户拖动位置。

## 10. 图标选择和取消

- 图标使用可聚焦的真实 `<button>`，触控区域桌面端不小于约 56×64px，移动端不小于约 64×72px。
- 鼠标单击只选择图标，并设置 `.is-selected` 与 `aria-pressed="true"`。
- 单击另一个图标会切换选择。
- 点击 desktop surface 空白区域取消选择。
- 拖动开始时图标保持选中。
- 不通过单击直接创建任何窗口。

## 11. Pointer 拖动

### 11.1 阈值

记录 `pointerdown` 的 client 坐标。只有位移平方满足以下条件才进入拖动态：

```text
dx² + dy² >= 4²
```

阈值前的细小移动仍按点击处理。

### 11.2 首次从 right 转 left/top

图标初始使用 `right/top`。首次真正越过拖动阈值时：

1. 读取图标和 desktop surface 的 rect。
2. 计算图标相对 surface 的 `left/top`。
3. 写入明确的 `left/top`。
4. 清除 inline `right`。
5. 后续移动只更新 `left/top`。

转换不在 `pointerdown` 发生，避免普通点击造成不必要的布局固化。

### 11.3 约束

图标位置限制在 desktop surface 的可操作区域：

```text
x ∈ [padding, surfaceWidth - iconWidth - padding]
y ∈ [padding, surfaceHeight - iconHeight - padding]
```

默认 padding 为 8px。约束使用纯函数并覆盖图标接近或超过可用空间的边界情况。

### 11.4 拖动结束

- 使用 Pointer Capture 保持跨元素拖动连续。
- `pointercancel` 和 lost capture 与正常结束共用清理路径。
- 发生真实拖动后，紧随其后的 click/dblclick/tap open 必须被抑制。
- 本批不做吸附网格、碰撞、持久化或图标自动重排。

## 12. 打开语义

统一发出：

```text
home:desktop-open-intent
```

事件冒泡，`detail` 包含：

```text
id
label
kind
resourceUrl
windowTemplateId
inputType
```

本批只发事件，不创建假窗口，也不导航到资源。

桌面端：

- 第一次 click 选择。
- `dblclick` 发出一次 open intent。
- drag 后产生的 click/dblclick 不得发出 intent。

触摸端采用明确的“两次点击”策略：

- 第一次 tap 选择。
- 同一已选图标的下一次 tap 发出一次 open intent。
- 点击空白处或选择其他图标会重置该序列。
- 拖动后的 pointerup 不计为 tap，也不发出 intent。

键盘保持基本可达性：图标获得焦点后，Enter 发出一次 open intent；Space 只保持按钮的选择语义，不引入第三批行为。

## 13. 响应式设计

### 1440×900

- menubar 高约 32px。
- desktop surface 占据剩余视口高度。
- 四个图标形成右侧单列。
- 两个静态贴纸分散在不遮挡主要图标的区域。

### 1280×720

- 保持右侧单列和完整 menubar。
- 缩小贴纸并收紧图标垂直间距。
- 所有图标仍完整处于 desktop surface 内。

### 390×844

- menubar 高约 44px，隐藏非必要的中部 workspace 文案，保留产品标签和时钟。
- desktop 不是桌面画面的等比缩小。
- 图标初始排成右上方 2×2 可触控区域，每项至少约 64×72px。
- 贴纸减少为一个静态占位并移至不阻挡图标的位置。
- 图标仍可在整个 surface 内拖动并受边界约束。
- 页面和任何子层不得产生横向滚动。

## 14. 模块边界

预计新增：

```text
src/home/zoom-transition.js
src/home/desktop.js
src/home/desktop-icons.js
tests/unit/zoom-transition.test.js
tests/unit/desktop-icons.test.js
tests/e2e/home-desktop.spec.js
```

预计修改：

```text
CLAUDE.md
AGENTS.md
src/home/home.js
src/home/home.css
tests/unit/home-state.test.js
tests/e2e/home-intro.spec.js
tests/visual/home.visual.spec.js
```

职责：

- `home.js`：状态机、第一批流程延续、模块装配和唯一状态协调。
- `zoom-transition.js`：Zoom 纯几何、插值、DOM 动效、Resize 和清理。
- `desktop.js`：桌面数据、静态 DOM、星星、贴纸、时钟和生命周期。
- `desktop-icons.js`：选择、取消、拖动、约束和 open intent。
- `home.css`：MacBook 转场、遮罩、桌面、图标和三档响应式视觉。

不创建 `window-manager.js`，不建立通用 Store，不修改 Canvas 模块。

## 15. 测试设计

### 单元测试

- `scale` 选择能够同时覆盖视口的最大比例。
- wrapper 中心与 screen 中心不重合时，translate 仍把 screen 中心送到视口中心。
- 50% 插值结果稳定且 progress 被限制在 0 到 1。
- Resize 使用新 rect 重新计算，不复用旧结果。
- 状态机只允许 `launching → zoomingIn → desktop` 的新增转换。
- `launching` 之前的 `LAUNCH_COMPLETE` 和 `zoomingIn` 之外的 `ZOOM_COMPLETE` 被忽略。
- 重复 `LAUNCH_COMPLETE` 不会重复启动 Zoom。
- 4px 拖动阈值边界正确。
- 图标位置约束覆盖左上、右下和 surface 小于图标的情况。

### E2E

- 十二格进度完成前保持 `launching`。
- 进度完成后只启动一次 Zoom。
- Zoom 遮罩交接后进入 `desktop`。
- desktop menubar、surface、clock、四个图标、贴纸和空 window container 可见。
- 图标可以选择、切换选择和点击空白取消。
- 图标拖动后位置变化且保持在 surface 内。
- 拖动不触发 open intent。
- 鼠标双击只发出一次 open intent。
- 触摸端第一次 tap 选择、第二次 tap 只发出一次 open intent。
- reduced-motion 仍依次经过 `zoomingIn` 并进入 `desktop`。
- 390×844 能进入桌面、选择、取消、拖动和打开 intent。
- 1440×900、1280×720、390×844 均无横向溢出。
- 捕获 `pageerror` 和 console error，数量为 0。

### 视觉回归

- Zoom 50%：1440×900。
- Desktop 默认：1440×900。
- Desktop 默认：1280×720。
- Desktop 默认：390×844。
- 一个图标选中：1440×900。
- 一个图标拖动后：1440×900。

视觉测试固定系统时间、字体加载、动画进度和初始存储状态。Zoom 中点必须调用显式 seek，不使用任意 `waitForTimeout`。

## 16. 验收与工程门

- TDD：每个行为先出现目标失败，再写最小实现。
- 每个任务完成后运行相关测试、`git diff --check` 和范围审查，再任务级提交。
- 最终运行全部 Vitest、全部 E2E、全部视觉回归和 Vite 双入口构建。
- Infinite Canvas 的单元、E2E、视觉和性能门保持通过。
- `CLAUDE.md` 与 `AGENTS.md` hash 相同。
- 未修改与第二批无关的 Canvas 实现或第三批文件。
- 未创建任何窗口、路由、滚动退出或高级壁纸交互。
- 390×844 无横向溢出，menubar、图标和触控策略可实际操作。
- 控制台未处理错误为 0。

## 17. 任务级提交建议

```text
docs: define os home desktop second batch
test: specify home zoom geometry and states
feat: add guarded macbook zoom transition
feat: add responsive os desktop shell
feat: add desktop icon selection and dragging
test: verify os desktop interaction slice
test: approve os desktop visual states
docs: mark os home desktop batch complete
```

实施前必须由用户确认本规格和对应计划。确认前只允许修改规划文档与项目规则镜像，不得修改产品实现或测试。
