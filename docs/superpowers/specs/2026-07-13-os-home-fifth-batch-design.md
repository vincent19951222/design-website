# OS 首页第五批设计规格

## 1. 目标与范围

阶段三第五批覆盖权威总规划：

- 18.13 实现滚动退出场景。
- 18.14 实现 Goodbye 和循环。

本批完成阶段三剩余叙事闭环：用户从可操作桌面向下滚动，将离开前的真实桌面缩回 MacBook；到达 Goodbye 后可点击 Back to Start 或继续滚动，观看循环终端并按 Enter 返回一个全新的默认桌面会话。

本批包含：

- 可逆的 sticky 滚动退出场景。
- 真实桌面 DOM、现有窗口、图标选择和贴纸位置一起缩回 MacBook。
- 退出开始后锁定旧桌面交互并暂停星星。
- MacBook 屏幕内的 Goodbye 内容。
- Back to Start、底部继续滚动和移动端继续上滑三种循环意图。
- 循环终端逐行播放、Enter/CTA 确认和蓝色遮罩交接。
- 销毁旧桌面并创建一个全新的默认桌面会话。
- 两次及以上连续退出与循环。
- reduced-motion、1440×900、1280×720 和 390×844 路径。
- 完整清理、稳定 inspection API、单元、E2E、视觉和性能回归。

本批明确不包含：

- Works 页面、Hash Router 或阶段五整合。
- 浏览器返回键路由语义。
- 桌面窗口、图标、贴纸或星星状态持久化。
- 音效。
- 新的窗口类型、图标、星星或贴纸能力。
- 修改 Infinite Canvas 行为。
- 合并到 `main`。

所有视觉与文字继续使用项目已有的原创通用学习内容，不复制 Esther 的个人文字、图片或品牌资产。

## 2. 基线与规划 worktree

第五批规划基线：

- `feature/os-home@bdf69f0`。
- 该提交已经包含第三批窗口系统和第四批星星、贴纸高级交互。
- 规划分支：`feature/os-home-exit-loop`。
- 规划 worktree：`E:\Projects\design-website\.worktrees\os-home-exit-loop`。

现有相关 worktree 在规划开始时均为干净状态。根目录 `E:\Projects\design-website` 中未跟踪的权威总规划文件保持原样，不纳入第五批提交。

第五批编码硬前置条件：

1. 本规格和对应执行计划已经提交。
2. 用户明确批准开始编码。
3. 实施 worktree 基于届时最新的 `feature/os-home` 创建。
4. 规划 worktree 不直接承担产品实现，除非用户明确批准沿用且基线仍一致。
5. 不修改、提交、重置或覆盖其他 session 的 worktree。

## 3. 已批准的产品决策

- 桌面顶部保持完全可操作；用户明确向下滚动后才进入退出场景。
- 桌面提供克制的 “Scroll to close session” 提示。
- 退出时保留用户离开前的窗口、图标选择和贴纸位置，整个真实桌面一起缩回。
- 退出进度开始后旧桌面变为 inert 并暂停星星；回滚到 0 后恢复。
- Goodbye 同时支持 Back to Start 和继续向下滚动／上滑。
- 循环完成后创建全新桌面会话，不保留旧窗口、选择或贴纸位置。
- 不重复首次访问的完整终端、十二格进度条和放大进入流程。
- reduced-motion 保留相同状态流，以快速淡入淡出代替连续大幅运动。
- 390×844 只有空白桌面或底部退出提示可以开始退出；窗口内容、图标和贴纸操作不得触发。

## 4. 方案与模块边界

采用两个独立控制器，由 `home.js` 负责状态编排。

新增：

```text
src/home/exit-transition.js
src/home/home-loop.js
src/home/exit-transition.css
tests/unit/exit-transition.test.js
tests/unit/home-loop.test.js
tests/e2e/home-exit-loop.spec.js
```

修改：

```text
CLAUDE.md
AGENTS.md
src/home/home.js
src/home/desktop.js
src/home/main.js
tests/unit/home-state.test.js
tests/e2e/home-desktop.spec.js
tests/e2e/home-windows.spec.js
tests/e2e/home-desktop-interactions.spec.js
tests/visual/home.visual.spec.js
```

职责：

- `exit-transition.js`：纯数学、scroll progress、MacBook screen 几何、单一 scroll rAF、Resize、可逆渲染、reduced-motion 和 inspection。
- `home-loop.js`：Goodbye 循环意图、wheel/touch 阈值、防重复锁、循环终端、CTA、遮罩交接和清理。
- `exit-transition.css`：sticky 场景、退出 MacBook、Goodbye、循环终端、遮罩、响应式和 reduced-motion。
- `home.js`：扩展合法状态转换，创建和连接两个控制器，销毁旧 desktop，创建新 desktop。
- `desktop.js`：只补充统一的交互暂停／恢复和焦点恢复入口，不改写图标、贴纸或窗口控制器。
- `terminal.js`：复用既有 `createTerminalSequence`；除非测试证明必要，不建立新的终端计时抽象。

不创建通用动画框架、全局 Store、路由器或页面生命周期框架。

## 5. 首页状态机

扩展后的状态：

```text
introTyping
introReady
launching
zoomingIn
desktop
exiting
goodbye
loopTyping
loopReady
loopingBack
```

新增事件：

```text
EXIT_START
EXIT_REWIND
EXIT_COMPLETE
LOOP_REQUEST
LOOP_TERMINAL_COMPLETE
LOOP_CONFIRM
LOOP_COMPLETE
```

合法转换：

| 当前状态 | 事件 | 下一状态 |
|---|---|---|
| desktop | EXIT_START | exiting |
| exiting | EXIT_REWIND 且 progress = 0 | desktop |
| exiting | EXIT_COMPLETE | goodbye |
| goodbye | EXIT_REWIND 且 progress < 1 | exiting |
| goodbye | LOOP_REQUEST | loopTyping |
| loopTyping | LOOP_TERMINAL_COMPLETE | loopReady |
| loopReady | LOOP_CONFIRM | loopingBack |
| loopingBack | LOOP_COMPLETE | desktop |

其他组合返回原状态。重复 `EXIT_COMPLETE`、`LOOP_REQUEST`、终端完成、Enter、CTA 或 `LOOP_COMPLETE` 均被忽略。

一旦进入 `loopTyping`，退出场景不再可逆。旧桌面只销毁一次，新桌面只创建一次。

## 6. 首页 DOM 结构

`renderHomeShell` 在现有 hero、zoom overlay 和 desktop host 之外增加：

```text
exit-scene
└─ exit-sticky
   ├─ exit-macbook
   │  └─ exit-macbook__screen
   │     ├─ exit-screen-blue
   │     ├─ goodbye-content
   │     └─ loop-terminal-host
   ├─ exit-copy
   └─ Back to Start

exit-cue
loop-overlay
loop-live-region
```

- `exit-scene` 初始不参与页面滚动，进入 desktop 后启用。
- `exit-sticky` 固定占据一个视口高度。
- `desktop-host` 继续保存真实桌面 DOM，不克隆、不截图、不转 Canvas。
- `exit-macbook__screen` 是几何计算的目标矩形。
- Goodbye 与循环终端使用同一个退出 MacBook screen，不创建第二台视觉机器。
- `loop-overlay` 是全视口不透明蓝色交接层。

## 7. 滚动场景与进度

标准桌面退出场景高度约为 320–360svh；最终值由视觉测试确定，但必须保持：

- 1440×900 有足够滚动距离观察完整缩回。
- 1280×720 的 MacBook、Goodbye 和 CTA 不被裁切。
- 390×844 不产生横向溢出。

进度：

```text
progress = clamp(
  -sectionRect.top / (sectionHeight - viewportHeight),
  0,
  1
)
```

scroll listener 必须 passive，只缓存需要更新的事实；DOM 读取与写入放入单一 `requestAnimationFrame`。同一帧只测量一次 scene 和目标 screen。

状态阈值：

- progress = 0：`desktop`，桌面可操作。
- 0 < progress < 1：`exiting`，桌面 inert。
- progress = 1：`goodbye`。
- goodbye 时 progress 降到 1 以下：回到 `exiting`。
- exiting 时 progress 回到 0：回到 `desktop`。

使用小 epsilon 消除浮点和浏览器滚动取整抖动。状态事件只在跨越边界时发出一次。

## 8. MacBook 缩回几何

每次激活与 Resize 后读取：

- 视口宽高。
- `exit-macbook__screen.getBoundingClientRect()`。
- scene 可滚动距离。

桌面以视口中心为 transform origin。目标缩放使用 fit，不拉伸：

```text
targetScale = min(
  screenWidth / viewportWidth,
  screenHeight / viewportHeight
)
```

目标中心偏移：

```text
translateX = screenCenterX - viewportCenterX
translateY = screenCenterY - viewportCenterY
```

0–0.5 阶段的局部进度使用 `easeInOutCubic`：

```text
scale = lerp(1, targetScale, easedProgress)
x = lerp(0, translateX, easedProgress)
y = lerp(0, translateY, easedProgress)
```

应用：

```text
translate3d(x, y, 0) scale(scale)
```

当桌面比例与 MacBook screen 不一致时，由 screen 的蓝色底层填充留边；不得裁掉桌面关键区域，也不得非等比拉伸。

Resize 后保持当前 progress，以新 rect 立即重算。临时 inline style 在控制器 reset 或 destroy 时全部清除。

## 9. 视觉阶段

### 0 到 0.5：桌面缩回

- 当前真实桌面一起缩回，包括已打开窗口、图标选择和贴纸位置。
- MacBook 外壳从透明逐步显现。
- Exit cue 淡出。
- progress 大于 0 时暂停星星并锁定旧桌面。

### 0.3 到 0.6：Goodbye 显示

- screen 内蓝色遮罩渐显。
- 旧桌面逐步淡出。
- Goodbye 标题和说明渐显。

建议通用文案：

```text
SESSION COMPLETE
Pause, reset, and begin another learning loop.
```

### 0.6 到 1：稳定构图

- MacBook 的尺寸和位置保持稳定。
- Goodbye 内容、Back to Start 和继续滚动提示达到最终状态。
- 不增加无意义的二次缩放或弹跳。

所有阶段在循环请求前都可通过向上滚动反向恢复。

## 10. 桌面交互锁定

`desktop.js` 提供一个最小的统一入口：

```text
setInteractive(active)
focusSurface()
```

`setInteractive(false)`：

- 将 desktop shell 或 host 设为 `inert`。
- 设置明确的 suspended class/data attribute。
- 调用既有星星 active 入口暂停 rAF。
- 不销毁窗口、图标、贴纸或其状态。

`setInteractive(true)`：

- 移除 inert 与 suspended 状态。
- 恢复星星运行条件。
- 不重置窗口、图标或贴纸。

退出开始前不会强制关闭窗口或清除选择。进入循环后旧 desktop 才在蓝色完全覆盖时销毁。

## 11. Exit cue 与输入来源

桌面底部显示克制的 “Scroll to close session” 提示。

- cue 为可聚焦控件，点击或键盘激活时滚动同一个 exit scene 到 Goodbye；不建立第二套退出状态。
- cue 必须排除在临时星星空白点击之外。
- cue 层级不遮挡窗口；窗口位于 cue 之上时保持可操作。

桌面端：

- 空白桌面滚轮向下使用原生页面滚动进入 scene。
- 窗口内容保持自己的滚动。
- 图标、贴纸、窗口标题栏、Resize、按钮和 iframe 上的操作不得意外启动退出。

移动端：

- 空白 desktop surface 或 exit cue 发起的向上滚动可以退出。
- 图标、贴纸和窗口拖动使用既有 touch-action 合同，不滚动页面。
- 窗口内容使用滚动隔离，滚动到边界也不链到退出页面。
- menubar、窗口 chrome 和其他非空白交互区域不得成为退出手势起点。

## 12. Goodbye 与循环意图

Goodbye 支持三个入口：

1. 点击 Back to Start。
2. 桌面端在底部继续向下滚轮。
3. 触摸端在 Goodbye 空白区域继续向上滑。

阈值：

- wheel 正向累计约 96px。
- touch 向上位移约 48px。
- 累计窗口约 600ms，超时清零。
- 反方向输入清零或抵消正向累计。

浏览器没有统一 overscroll 事件，因此由 `home-loop.js` 在 `goodbye` 状态维护有限累计值。三个入口最终只调用一次 `requestLoop()`。

进入 `loopTyping` 后立即：

- 禁用 Back to Start。
- 清空 wheel/touch 累计。
- 移除或忽略重复循环输入。
- Goodbye 淡出，screen 恢复纯蓝。

## 13. 循环终端

循环终端复用现有 `createTerminalSequence`，使用独立的固定通用行：

```text
$ learning-os restart --fresh
closing previous workspace — done
clearing transient desktop state — done
mounting a new learning session — done
ready — press Enter to return
```

- 终端在退出 MacBook screen 内创建。
- 不复用首次开场 DOM，不再次显示十二格进度条。
- 不使用 `setInterval`；沿用可取消的 timeout 序列。
- 正常 motion 使用可读的短间隔。
- reduced-motion 使用更短间隔，但顺序不变。
- 序列完成只发出一次 `LOOP_TERMINAL_COMPLETE`。

进入 `loopReady` 后显示 “Press Enter to return” CTA，并把焦点移到 CTA。首次开场使用的全局 keydown listener 按当前状态处理 Enter，不注册第二个 document listener。

## 14. 蓝色遮罩与新桌面会话

`LOOP_CONFIRM` 后进入 `loopingBack`：

1. 全视口蓝色 overlay 渐变为完全不透明。
2. overlay 完全覆盖后，幂等销毁旧 desktop。
3. 清空旧 desktop host 内容并创建新的 `createDesktop` 实例。
4. reset exit transition、Goodbye、循环终端、累计输入和临时 class/style。
5. 临时将滚动行为设为 auto。
6. 将页面滚动回 scene 顶部。
7. 等待布局稳定一帧。
8. 激活新 desktop，并恢复页面滚动配置。
9. overlay 淡出。
10. 发出一次 `LOOP_COMPLETE`，状态回到 `desktop`。

新桌面为默认会话：

- 没有打开窗口。
- 没有图标选择。
- 图标和贴纸回到默认位置。
- 临时星星为空。
- 基础星星重新运行。
- 时钟使用当前时间。

不重复 intro、launching、十二格进度或 zoomingIn。

## 15. Reduced Motion

reduced-motion 保持完整状态流和两个循环入口。

- exit scene 缩短到约 160svh。
- 不连续插值大幅 scale、translate 或视差。
- 达到较短滚动阈值后，用约 120ms 交叉淡入淡出从 desktop 切换到静态 MacBook + Goodbye。
- 阈值前向上滚动仍可恢复 desktop。
- 循环终端使用更短逐行间隔。
- loop overlay 快速淡入淡出。
- 不使用平滑滚动。
- 返回的新桌面仍正常可操作；第四批动态星星继续遵守 reduced-motion 而保持静态。

## 16. 响应式与滚动安全

### 1440×900

- 完整 sticky 叙事和舒展的 MacBook 最终构图。
- Goodbye 与 Back CTA 在首屏内完整可见。

### 1280×720

- 减少外围留白。
- MacBook screen、标题和 CTA 不裁切。

### 390×844

- 使用 `100svh` 与 `env(safe-area-inset-*)`。
- MacBook 横向缩小且不超过视口宽度。
- Goodbye 辅助文案和 CTA 必要时位于 MacBook 下方，不强塞进过小 screen。
- Back 与 loop terminal CTA 的触控目标至少约 44×44px。
- 两种移动循环入口可操作。
- 页面与任意内部元素无横向溢出。

窗口内部滚动必须与 page exit scroll 隔离。页面回到顶部时不保留水平 scroll 或错误 overscroll 状态。

## 17. 可访问性

- Exit cue、Back to Start 和 loop return CTA 使用原生 button。
- Exit cue 的可访问名称明确表达会开始关闭学习会话。
- Goodbye 使用可读标题结构。
- 到达 Goodbye 时通过 polite live region 宣布会话可以重新开始。
- 普通滚动不强制抢走焦点。
- loop terminal 完成后焦点移动到 return CTA。
- 新桌面揭示后焦点移动到带 `tabindex="-1"` 和明确 label 的 desktop surface。
- inert 只作用于退出中的旧桌面，不隐藏 Goodbye 或 loop terminal。
- reduced-motion 与键盘路径可以完成完整循环。

## 18. Inspection API

Exit transition 提供：

```text
seek(progress)
remeasure()
getSnapshot()
reset()
destroy()
```

snapshot 至少返回：

```text
active
progress
phase
framePending
geometry
```

Home app 转发：

```text
seekExit(progress)
finishExit()
finishLoopTyping()
confirmLoop()
getExitSnapshot()
getLoopSnapshot()
```

inspection 仅服务测试，不渲染产品控制，不改变正常输入合同。视觉测试使用固定 progress 和显式终端完成，不使用任意 timeout 捕捉中点。

## 19. 单元测试

退出数学：

- progress 在顶部、区间中点、底部及越界时正确限制到 0–1。
- `easeInOutCubic` 在 0、0.5、1 返回 0、0.5、1。
- 目标 fit scale、中心 translate 和插值结果正确。
- 宽屏与移动比例都不拉伸。
- Resize 后使用新 screen rect 并保持当前 progress。

状态机：

- 新增状态只接受合法事件。
- exiting 与 goodbye 可逆。
- loopTyping 后不可回滚。
- 重复完成、循环请求、Enter 和 loop complete 被忽略。

控制器：

- inactive 不处理 scroll 状态转换，也不调度帧。
- scroll 事件合并为单一 rAF。
- 跨越 0 和 1 只发出一次事件。
- reset/destroy 清除 class、style、listener 和 rAF。
- wheel 96px、touch 48px 和 600ms 累计窗口正确。
- 三个循环入口共享一次锁。
- terminal complete、confirm 和桌面重建各发生一次。
- reduced-motion 使用离散淡入淡出路径。

## 20. E2E

- desktop 顶部的窗口、图标、星星和贴纸仍可操作。
- Exit cue 可见、可聚焦并进入同一个滚动场景。
- 空白滚动开始退出，交互区域操作不启动退出。
- 打开的窗口、选中图标和拖动贴纸随真实桌面一起缩回。
- progress 大于 0 后旧桌面 inert，回到 0 后恢复。
- Goodbye 前后可反向滚动。
- Back to Start 只触发一次循环。
- 底部继续 wheel 只触发一次循环。
- 移动端继续上滑只触发一次循环。
- loopTyping 完成前 Enter 无效，完成后 Enter/CTA 只确认一次。
- 蓝色遮罩期间没有错误帧。
- 返回后是全新默认桌面。
- 连续完成两次完整退出和循环。
- reduced-motion 完成相同状态流。
- 390×844 的退出、Goodbye、CTA、touch loop 和返回桌面可操作。
- 1440×900、1280×720、390×844 无横向溢出。
- pageerror 与 console error 为 0。
- 第三批窗口、第四批高级交互和 Infinite Canvas 不回归。

## 21. 视觉回归

新增六个 Windows Chromium 基线：

- Exit 25%：1440×900。
- Exit 50%：1440×900。
- Goodbye：1440×900。
- Loop Terminal Ready：1440×900。
- Goodbye：1280×720。
- Goodbye：390×844。

截图固定系统时间、字体、窗口状态、贴纸位置、exit progress 和 loop terminal 状态。逐张检查桌面缩回是否保持真实状态、MacBook 比例、Goodbye 层级、CTA 可见性、移动安全区和无横向溢出。

## 22. 性能与资源约束

- 一个 passive scroll listener。
- 一个合并的 exit rAF。
- scroll handler 不进行循环布局读取与同步写入。
- Resize 合并并仅测量 scene、screen 和 viewport。
- exiting 时暂停第四批星星 rAF。
- loopTyping 只有一个可取消 terminal sequence。
- wheel/touch 累计值有固定上限和超时。
- destroy 后不保留 scroll、wheel、pointer、keydown、Resize、timer、rAF 或 terminal callback。
- 独立 Infinite Canvas performance gate 继续通过。

## 23. 验收标准

- 总规划 18.13 与 18.14 全部有实现和测试映射。
- 桌面退出可逆，并保留退出前真实视觉状态。
- 退出中的旧桌面不可误操作，回滚后可恢复。
- Goodbye 的按钮、wheel 和 touch 入口防重复。
- 循环终端、Enter 和新桌面创建均只发生一次。
- 新桌面是默认会话，完整流程可连续运行两次。
- reduced-motion、1440×900、1280×720 和 390×844 全部可操作。
- Unit、E2E、visual、performance 和双入口 build 全部通过。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- 未修改 Infinite Canvas，未实现 Works、routing 或阶段五。
- 最终 worktree 干净。

## 24. 任务级提交建议

```text
docs: define os home fifth batch
test: specify exit transition math
feat: add reversible desktop exit scene
test: specify home loop lifecycle
feat: add goodbye and restart loop
test: verify complete home narrative loop
test: approve exit and loop visuals
docs: mark os home fifth batch complete
```

本规格和对应计划完成并获用户明确编码批准前，只允许修改第五批规划文档与项目规则镜像，不得开始产品或测试实现。
