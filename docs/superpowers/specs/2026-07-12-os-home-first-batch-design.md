# OS 首页第一批设计规格

## 1. 目标与范围

阶段三第一批建立 OS 首页叙事体验的可测试起点，只包含：

- 主站入口拆分。
- 首页状态机基础。
- MacBook 静态骨架。
- 终端逐行开场。
- 首次访问与回访者差异。
- Enter 或按钮启动。
- 十二格进度条。
- 为下一批 Zoom 转场提供明确交接事件。

本批明确不包含：

- MacBook 放大转场。
- OS 菜单栏和桌面。
- 图标、贴纸、窗口和壁纸交互。
- 滚动退出、Goodbye 和循环。
- Works、Hash Router 或 Canvas iframe 整合。

实现继续使用 Vanilla JavaScript、Vite、Vitest 和 Playwright。所有文字与视觉材料使用通用学习内容，不复制 Esther 的个人文字、图片或品牌资产。

## 2. 方案选择

采用事件驱动的有限状态机：

- 首页控制器只处理状态和事件。
- Terminal 与进度条分别负责自己的渲染和计时。
- 异步模块完成后发送事件，不跨模块直接修改状态。
- 状态机统一拒绝非法事件和重复启动。

未采用单一异步时间线，因为跳过、回访自动启动和重复 Enter 容易形成竞态。未采用通用 Store 或命令队列，因为第一批不需要这种抽象。

## 3. 主站入口

入口结构：

```text
/                       → OS 首页
/infinite-canvas.html   → 已完成的 Infinite Canvas
```

实施原则：

- `index.html` 改为加载首页入口。
- 新建 `infinite-canvas.html`，继续加载现有 `src/main.js`。
- 现有 Canvas 模块、样式和功能行为不改。
- 首页使用独立的 `src/home/main.js`，避免首页状态污染 Canvas。
- 两个入口都必须纳入 Vite 构建与 Playwright 烟雾验证。

这是入口迁移，不是合并或重写 Infinite Canvas。

## 4. 首页状态机

阶段三完整状态命名遵循权威总规划：

```text
introTyping
introReady
launching
zoomingIn
desktop
zoomingOut
goodbye
looping
```

第一批只实现 `introTyping`、`introReady` 和 `launching`。进度完成时发出一次 `launchComplete` 交接事件；下一批接入后由该事件转换到 `zoomingIn`。第一批不伪造 Zoom 动画。

事件矩阵：

| 当前状态 | 事件 | 结果 |
|---|---|---|
| `introTyping` | `SKIP_INTRO` | 立即显示全部行，进入 `introReady` |
| `introTyping` | `INTRO_COMPLETE` | 进入 `introReady` |
| `introTyping` | Enter | 忽略 |
| `introReady` | Enter 或 CTA 点击 | 进入 `launching` |
| `introReady` | 回访自动启动 | 进入 `launching` |
| `launching` | Enter、CTA 点击或自动启动 | 忽略 |
| `launching` | `LAUNCH_COMPLETE` | 发出下一批交接事件，不重复发出 |
| 任意状态 | 非法事件 | 状态不变 |

所有状态变化集中在纯函数或单一控制器中，DOM 不直接决定状态。

## 5. MacBook 静态骨架

MacBook 只使用语义化 HTML、CSS、渐变和伪元素绘制，不使用复制来的图片资产。

桌面基准：

- 1440×900：708px 屏幕边框、680×440px 内屏，整体水平垂直居中。
- 1280×720：保持相同比例，并确保阴影和底座不被裁切。
- 包含金属边框、刘海、转轴、底座和阴影。
- 第一批不设置用于 Zoom 的最终 transform。

390×844 可操作路径：

- 整机最大宽度为 `calc(100vw - 16px)`。
- 底座不使用会产生横向溢出的 400px 固定宽度。
- 终端保持可读，不依赖水平滚动。
- CTA 触控高度至少约 44px。
- 页面不得出现横向滚动。

## 6. 终端数据与逐行开场

终端使用通用学习内容，例如本地学习环境、模块检查和启动提示。不得出现 Esther 的姓名、个人介绍、作品文字或品牌内容。

每行数据字段：

```text
type
prompt
prefix
text
showCursor
delayBefore
delayAfter
```

支持的行类型：

- `cmd`
- `output`
- `gold`
- `blank`

默认节奏：

- `blank` 前约 200ms。
- `cmd` 前约 400ms，显示后停留约 600ms。
- `output` 前约 150ms，显示后停留约 300ms。
- `gold` 前约 150ms，显示后停留约 400ms。
- 全部完成约 600ms 后显示 CTA。

跳过规则：

- `introTyping` 时点击 MacBook 或终端区域，立即显示全部行。
- `introTyping` 时按非 Enter 键，立即显示全部行。
- `finishIntro()` 必须幂等。
- Enter 在打字期间不直接启动，避免一次输入跨越两个状态。

## 7. 回访者行为

存储键使用中性、带版本号的名称：

```text
learning-rebuild.home.visited.v1
```

行为：

- 首访逐行显示终端内容。
- 回访时全部行立即显示，CTA 立即可用，并在约 700ms 后自动启动。
- 回访者在自动启动前按 Enter 或点击 CTA 时，取消待执行计时并立即启动一次。
- `localStorage` 不可用、读取抛错或写入失败时，降级为首访流程且页面不得崩溃。
- 访问标志在终端成功进入 `introReady` 后写入。

## 8. Enter 启动和进度条

启动入口：

- 键盘 Enter。
- 可聚焦的真实 `<button>`。
- 触摸设备直接点击按钮。

启动流程：

1. 原子地从 `introReady` 转换为 `launching`。
2. 取消回访者自动启动计时器。
3. 隐藏或禁用 CTA。
4. 移除主光标。
5. 添加通用 launching 输出。
6. 显示十二格进度条。
7. 每约 80ms 填充一格。
8. 完成后只发出一次 `launchComplete`。

无障碍要求：

- 进度条使用 `role="progressbar"`。
- 更新 `aria-valuemin`、`aria-valuemax` 和 `aria-valuenow`。
- CTA 提供清晰的 `focus-visible` 状态。
- `prefers-reduced-motion: reduce` 下立即显示终端行并缩短进度演示，但保持相同状态流和可达性。

## 9. 模块边界

第一批预计文件：

```text
index.html
infinite-canvas.html
src/home/main.js
src/home/home.js
src/home/terminal.js
src/home/launch-transition.js
src/home/home.css
tests/unit/home-state.test.js
tests/unit/terminal.test.js
tests/unit/launch-transition.test.js
tests/e2e/home-intro.spec.js
tests/visual/home.visual.spec.js
```

职责：

- `src/home/main.js`：首页装配和清理。
- `src/home/home.js`：状态、事件和模块协调。
- `src/home/terminal.js`：终端数据、逐行 Reveal、跳过和计时器清理。
- `src/home/launch-transition.js`：十二格进度和完成事件。
- `src/home/home.css`：MacBook、终端、CTA 和响应式样式。

不建立通用 Store、动画框架或组件系统。

## 10. 测试设计

### 单元测试

- 只允许事件矩阵定义的状态转换。
- 非法事件保持当前状态。
- 重复启动被忽略。
- `finishIntro()` 重复调用只完成一次。
- 终端行按数据顺序显示。
- 回访自动启动只能执行一次。
- 手动启动会取消回访计时器。
- `localStorage` 读取或写入异常时安全降级。
- 进度条严格填充十二格。
- `launchComplete` 只发出一次。

### E2E

- `/` 显示 OS 首页。
- `/infinite-canvas.html` 仍显示 Infinite Canvas。
- 首访逐行显示并进入 Ready。
- 点击和非 Enter 键可以跳过开场。
- Enter 和 CTA 都能启动。
- 打字期间 Enter 不启动。
- 回访者立即 Ready 并自动启动。
- 重复 Enter 不创建第二个进度条。
- 390×844 下 CTA 可见、可点击且没有横向溢出。

### 视觉回归

- MacBook 静态外观：1440×900、1280×720、390×844。
- Terminal Ready：1440×900。
- 进度条中点：1440×900。

测试需要提供明确的状态或时钟控制接口，避免依赖任意 `waitForTimeout` 截取动画中点。

## 11. 验收标准

- 两个入口能够独立访问和构建。
- Infinite Canvas 既有测试保持通过。
- 首访、跳过、回访和存储异常路径均可重复验证。
- 任意快速输入都不会触发重复启动。
- 1440×900 和 1280×720 的 MacBook 构图稳定。
- 390×844 没有横向溢出，且用户可以完成启动。
- reduced-motion 不会阻断任何功能。
- 控制台没有未处理错误。
- `npm run test`、相关 E2E、视觉测试及 `npm run build` 通过。

## 12. 提交与审查策略

每个任务遵循：

```text
失败测试 → 验证失败 → 最小实现 → 相关测试通过
→ 回归测试 → diff 审查 → 任务级提交
```

建议任务级提交：

```text
feat: add standalone home and canvas entries
feat: add home intro state machine
feat: add static macbook home shell
feat: add terminal intro sequence
feat: add returning visitor launch behavior
feat: add enter launch progress sequence
test: verify first home experience slice
```

每个任务完成后进行行为审查；每个视觉任务在 1440×900、1280×720 和 390×844 逐级检查；第一批结束前运行完整 Canvas 回归和构建。
