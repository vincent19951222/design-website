# OS 首页第四批设计规格

## 1. 目标与范围

阶段三第四批覆盖权威总规划：

- 18.11 实现星星壁纸。
- 18.12 实现可拖动贴纸。

本批把第二批已有的静态星星和静态贴纸升级为桌面高级交互，同时保持第三批窗口系统、第二批图标行为和首页状态机边界不变。

本批包含：

- 星星缓慢闪烁与轻微摆动。
- 鼠标靠近时星星被平滑推开。
- 点击空白 desktop surface 生成短暂星星。
- 星星只在 `desktop` 状态且页面可见时运行。
- reduced-motion 下完全关闭动态星星和临时星星。
- 两个既有贴纸支持 pointer 拖动。
- 贴纸超过约 4px 后才真正开始拖动。
- 首次拖动时把 `right/bottom` 或混合定位转换为 `left/top`。
- 贴纸始终限制在 desktop surface 的可操作区域内。
- 390×844 下使用较小但仍可拖动的贴纸尺寸。
- 与图标、窗口、空白点击和生命周期清理的完整协作。

本批明确不包含：

- 滚动退出、`zoomingOut`、Goodbye、Back to Start 或循环。
- Works 页面、Hash Router 或阶段五整合。
- Canvas/WebGL 星星渲染、粒子引擎或碰撞系统。
- 星星或贴纸位置持久化、吸附、惯性或网格对齐。
- 新贴纸创建、删除、Resize 或文字编辑。
- 修改窗口管理器、图标 open intent 或 Infinite Canvas 实现。

所有视觉与文字继续使用项目已有的原创通用学习内容，不复制 Esther 的个人文字、图片或品牌资产。

## 2. 基线与实施前置条件

第四批规划基线：

- `feature/os-home@090999e`。
- 规划分支：`feature/os-home-desktop-interactions`。
- 规划 worktree：`E:\Projects\design-website\.worktrees\os-home-desktop-interactions`。

第三批窗口规划位于：

- `feature/os-home-windows@7c62474`。
- `docs/superpowers/specs/2026-07-12-os-home-third-batch-design.md`。
- `docs/superpowers/plans/2026-07-12-os-home-third-batch.md`。

第四批编码硬前置条件：

1. 第三批窗口系统已经实现、验收并完整合入 `feature/os-home`。
2. 第四批实施分支从届时最新的 `feature/os-home` 创建或重建。
3. 不得直接基于当前纯规划分支的 `090999e` 编码。
4. 若第三批最终 API、DOM class 或层级与其规格不同，先更新本规格和计划。

第三批最终实现核对结果：

- `feature/os-home@bfd3e37` 已包含第三批完成提交 `12e0967` 与第四批两个规划提交。
- 最终窗口 selectors 与公开边界保持兼容：`[data-window-layer]`、`[data-desktop-window]`、`[data-window-titlebar]`、`[data-window-close]`、`[data-window-resize]` 和 `[data-window-external]` 均与本规格一致。
- 最终窗口管理器内部 API 未暴露到 `window.__homeApp`，第四批只扩展 desktop 自身的星星 inspection 转发，不依赖窗口管理器内部状态。
- 第三批最终 CSS 中普通图标为 `z-index: 10`、拖动图标为 `z-index: 30`、window layer 为 `z-index: 20`。为兑现“窗口始终高于图标和贴纸”的第四批合同，本批只把 window layer 提升为 `z-index: 40`，不改变图标拖动行为或窗口管理器逻辑。

第三批 worktree 当前干净并保留在完成提交。本规划不修改、不提交、不覆盖该 worktree。

## 3. 方案比较与选择

### 方案 A：DOM 星星控制器 + 贴纸控制器 + desktop 生命周期装配（采用）

- `desktop-stars.js` 管理既有星星、共享 pointer 状态、单一 rAF、临时星星和 visibility 生命周期。
- `desktop-stickers.js` 管理两个既有贴纸的 pointer 拖动、定位转换、边界和 Resize 重约束。
- `desktop.js` 只创建、激活和销毁两个控制器。
- `desktop-interactions.css` 只负责第四批动态状态和响应式覆盖。

该方案复用现有 18 个 DOM 星星和两个贴纸，纯数学可单测，星星与贴纸生命周期互不污染，窗口系统也无需理解桌面背景交互。

### 方案 B：全部写入 `desktop.js`（不采用）

动态时钟、图标、窗口、星星 rAF、临时节点和贴纸 pointer 状态会集中在一个生命周期中，销毁和回归风险过高。

### 方案 C：Canvas 星星层（不采用）

项目只有 18 个已有 DOM 星星。Canvas 会改变视觉结构、截图稳定性和可检查性，并额外引入 DPR、Resize 与坐标同步成本。

采用方案 A，不建立通用桌面交互框架、粒子引擎或共享 Store。

## 4. 模块边界

新增：

```text
src/home/desktop-stars.js
src/home/desktop-stickers.js
src/home/desktop-interactions.css
tests/unit/desktop-stars.test.js
tests/unit/desktop-stickers.test.js
tests/e2e/home-desktop-interactions.spec.js
```

修改：

```text
CLAUDE.md
AGENTS.md
src/home/main.js
src/home/home.js
src/home/desktop.js
tests/e2e/home-desktop.spec.js
tests/e2e/home-windows.spec.js
tests/visual/home.visual.spec.js
```

职责：

- `desktop-stars.js`：星星数学、动画帧、pointer 缓存、临时星星、visibility、reduced-motion 和清理。
- `desktop-stickers.js`：拖动阈值、定位转换、边界约束、层级、Resize 和清理。
- `desktop-interactions.css`：星星动态状态、临时星星、贴纸拖动态和移动尺寸。
- `desktop.js`：查询元素、创建控制器、向外提供 `setActive()` 和 inspection 方法、按顺序销毁。
- `home.js`：只在进入 `desktop` 时激活高级交互，不管理其内部状态。
- `window-manager.js` 与 `desktop-icons.js`：不修改行为合同。

## 5. 桌面层级合同

| 层 | 参考 z-index | 行为 |
|---|---:|---|
| desktop background | 0 | 蓝图表面 |
| 基础星星和临时星星 | 1 | `pointer-events: none` |
| 普通贴纸 | 6 | 可拖动 |
| 普通桌面图标 | 10 | 保持第二批行为 |
| 正在拖动的贴纸 | 15 | 可短暂高于图标 |
| 正在拖动的桌面图标 | 30 | 保持第二批行为 |
| window layer | 40 | 第四批仅提升容器层级以保持窗口在最上方 |
| window instances | 100+ | 永远高于贴纸和图标 |

窗口内容、标题栏、iframe 和 Resize handle 不得触发空白桌面的临时星星。贴纸拖动不得抢占窗口 pointer。

## 6. 星星数据与派生参数

继续使用 `DESKTOP_STARS` 中已有的 18 个固定数据：

```text
x          百分比
y          百分比
size       px
opacity    基准透明度
```

控制器按稳定 index 派生 `phase`、`swayAmplitude`、`swayPeriod`、`twinklePeriod` 和 `fallbackAngle`。派生值只依赖 index，不使用随机数，确保每次加载和视觉测试一致。

既有 `[data-desktop-star]` 元素不增加 pointer listener、不获得焦点，继续对辅助技术隐藏。

## 7. 星星动画与推开算法

`createDesktopStarField` 只维护一个 `requestAnimationFrame`：

1. 读取当前时间。
2. 使用缓存的 surface rect 换算各星星基准像素位置。
3. 计算轻微 sway。
4. 计算 pointer repulsion。
5. 合成 translate 与 opacity。
6. 写入星星 style。

每帧不调用每颗星的 `getBoundingClientRect()`。surface rect 只在激活、pointer enter 和 Resize 后更新。

```text
swayX = sin(time / period + phase) * amplitude
swayY = cos(time / (period * 1.17) + phase) * amplitude * 0.65
opacity = baseOpacity * (0.78 + 0.22 * normalizedSine)
```

参考范围：sway amplitude 为 1–3px，period 为 4.8–8.4 秒，opacity 不低于基准值约 56%。

Pointer repulsion 只响应 mouse 与 pen，touch 不运行 proximity：

```text
desktop radius = 96px
small desktop radius = 84px
maxOffset = 22px
strength = (1 - distance / radius)² * maxOffset
```

距离大于 radius 时 repulsion 为 0。pointer 与星星完全重合时使用稳定 fallback angle，避免除以 0。pointerleave 后 repulsion 目标归零。

## 8. 空白点击临时星星

surface 只注册一个 click listener。事件来自以下区域时不创建：

```text
[data-desktop-icon]
[data-desktop-sticker]
[data-desktop-window]
[data-window-layer] 内交互元素
button
a
input
textarea
select
iframe
```

临时星星规则：

- client 坐标转换为 surface 内坐标并限制在 8px 安全边距。
- 使用递增 id，不使用随机 id。
- CSS animation 持续约 700ms，表现放大、发光和淡出。
- `animationend` 移除，另有约 900ms timeout fallback。
- 同时最多 12 个，超限先移除最旧节点。
- `pointer-events: none` 且不参与 repulsion。
- destroy 时清空节点与 timer。

mouse、pen 与 touch 的真正空白 click 都可生成。拖动图标、窗口或贴纸后的 click 不得生成。

## 9. 星星生命周期与 Reduced Motion

星星控制器初始 inactive。运行条件：

```text
desktopActive === true
document.visibilityState === visible
reducedMotion === false
```

- `home.js` 在状态进入 `desktop` 后调用 `desktop.setActive(true)`。
- hidden 时取消 rAF；visible 时若仍 active，重新测量并恢复一次。
- destroy 幂等，之后 pointer、click、visibility 与 Resize 不恢复行为。
- 窗口打开、关闭和置顶不改变星星 active 状态。

Reduced Motion 下基础星星保持第二批静态位置，不启动 rAF、不响应 proximity、不创建临时星星；贴纸仍可拖动，状态仍为 `desktop`。

## 10. 贴纸 DOM 与可操作语义

继续使用两个已有贴纸：

```text
note    BUILD / TEST / LEARN
grid    03
```

补充稳定属性：

```html
data-desktop-sticker="note"
data-desktop-sticker="grid"
role="img"
aria-label="Build, test, learn sticker"
tabindex="0"
```

本批只实现 pointer 拖动，不实现键盘移动。focus-visible 仅用于明确对象可操作。

## 11. 贴纸 Pointer 拖动

pointerdown：

- 只接受 primary pointer 和鼠标左键。
- 记录 pointerId、client 坐标和贴纸初始 rect。
- 设置 Pointer Capture。
- 不立即修改定位模式或位置。

拖动阈值：

```text
dx² + dy² >= 4²
```

达到阈值后：

1. 读取 sticker 与 surface rect。
2. 把视觉位置转换为相对 surface 的 `left/top`。
3. 清除 `right` 与 `bottom`。
4. 设置 `data-position-mode="left"`。
5. 添加 `.is-dragging` 并提升到 z-index 15。
6. 后续只更新 `left/top`。

控制器必须支持 left/top、left/bottom、right/top 和 right/bottom 初始定位。

边界：

```text
x ∈ [8, surfaceWidth - stickerWidth - 8]
y ∈ [8, surfaceHeight - stickerHeight - 8]
```

surface 小于贴纸时返回 8/8，不产生负坐标或横向溢出。

pointerup、pointercancel 与 lostpointercapture 使用同一清理路径。真实拖动后抑制后续 click 约 350ms。surface 星星 handler 始终排除 sticker target。

## 12. Resize、移动端与窗口协作

Resize：

- 单个 rAF 合并事件。
- 只重新约束已转换为 left/top 的贴纸。
- 未拖动贴纸继续使用 CSS 响应式初始位置。
- 不重置 rotate、内容或拖动顺序。

390×844：

- note 约 142×112px。
- grid 约 82×82px，并恢复为可见。
- 两者支持 touch pointer 拖动。
- 初始位置不遮挡右上 2×2 图标区。
- 页面无横向溢出。
- proximity 关闭，但空白 tap 可生成临时星星。

窗口协作：

- 普通贴纸 z-index 6，dragging 为 15。
- window layer 为 40，window instance 为 100+；拖动图标继续使用 30。
- 贴纸永远不遮挡 close、titlebar、iframe 或 Resize handle。
- 拖动图标也不得遮挡窗口 chrome；本批只调整 window layer 层级，不修改图标行为。
- 从窗口区域开始的 pointer 不调用贴纸控制器。

## 13. 测试 Inspection API

星星控制器提供：

```text
seek(timeMs)
setPointerForTest({ x, y, pointerType })
getSnapshot()
```

- `seek()` 取消自动 rAF并按指定时间渲染一帧。
- `setPointerForTest()` 设置内部 pointer 状态，不伪造产品事件。
- `getSnapshot()` 返回 active、running、pointer 与 transient count 的副本。
- 通过 desktop 的开发 inspection API 转发，不成为产品 UI。
- 产品行为不依赖 inspection API。

## 14. 单元测试

星星数学：

- radius 外 repulsion 为 0。
- radius 内方向远离 pointer，强度为平方衰减。
- 坐标重合时结果有限且使用稳定 fallback angle。
- 派生参数和指定 time frame 可重复。
- Resize 后使用新 surface 尺寸换算百分比位置。
- 临时星星坐标遵守 8px 边距，上限为 12。

星星生命周期：

- inactive 不调度 rAF。
- active + visible + 非 reduced-motion 只有一个 rAF。
- visibility hidden 取消，visible 恢复一次。
- reduced-motion 无 rAF且不创建临时星星。
- destroy 后事件、rAF、timer 和节点不恢复。

贴纸：

- 4px 阈值边界。
- 四种初始定位都可转换为 left/top。
- 拖动与 Resize 遵守 8px 边界。
- surface 小于贴纸时返回 8/8。
- pointercancel/lost capture 清理 dragging。
- destroy 后 pointer 与 Resize 不改变位置。

## 15. E2E

- 进入 desktop 后星星 active 且只有一个 rAF loop。
- mouse 靠近时附近星星偏移，radius 外星星无 repulsion。
- pointerleave 后星星回到只含 sway 的轨迹。
- 空白 surface click 创建一个临时星星并按时移除。
- 连续点击最多保留 12 个。
- 点击图标、贴纸、普通窗口、iframe、标题栏、close 和 Resize 不创建星星。
- reduced-motion 下星星不移动且点击不生成。
- note 与 grid 都可拖动。
- 3px 不转换，达到 4px 后转换为 left/top。
- 拖动后贴纸保持边界。
- 贴纸拖动不触发星星、图标 open intent 或窗口拖动。
- pointercancel 后下一次拖动正常。
- Resize 后已拖动贴纸重新进入边界。
- 390×844 两个贴纸可见、可 touch 拖动、无横向溢出。
- 第三批普通、文件夹和 iframe 窗口仍可操作且高于贴纸。
- intro、launching、zoomingIn 不运行星星。
- app destroy 后不再响应任何第四批事件。
- pageerror 和 console error 为 0。

## 16. 视觉回归

新增五个 Windows Chromium 基线：

- 星星固定动画相位：1440×900。
- pointer 推开附近星星：1440×900。
- 一个临时星星高亮：1440×900。
- note 贴纸拖动后：1440×900。
- 两个移动贴纸可见、其中一个拖动后：390×844。

测试固定系统时间、`seek(timeMs)`、pointer inspection 坐标、临时星星坐标/进度和贴纸拖动坐标，不使用任意 `waitForTimeout` 捕捉中点。

## 17. 性能与资源约束

- 18 个基础星星共享一个 rAF。
- surface 共享一个 pointermove、pointerleave 和 click listener。
- 每颗星不注册 pointer listener。
- 每帧不读取每颗星的布局。
- 临时星星最多 12 个并按时移除。
- hidden 与 reduced-motion 时无星星 rAF。
- 贴纸 listener 固定且可清理，不在每次拖动重复注册全局 listener。
- 最终继续运行独立 Canvas 性能门，并新增 desktop star frame 轻量计数断言。

## 18. 验收标准

- 总规划 18.11 与 18.12 全部有实现和测试映射。
- 星星只在 desktop、visible、非 reduced-motion 条件下运行。
- 单一 pointer 状态、单一 rAF、无每星 listener。
- 临时星星只来自真正空白桌面并有数量/时间上限。
- 两个贴纸在桌面与移动端均可拖动并保持边界。
- 图标与第三批窗口行为不回归，窗口始终高于贴纸。
- destroy 后无 listener、rAF、timer 或临时节点泄漏。
- Home、Windows、Canvas 全量单元、E2E、视觉、性能和双入口构建通过。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 一致。
- 未修改 Canvas 实现，未实现 18.13 或 18.14。

## 19. 任务级提交建议

```text
docs: define os home fourth batch
test: specify desktop star motion
feat: add lifecycle-aware star field
feat: add transient desktop stars
test: specify desktop sticker dragging
feat: add bounded sticker dragging
test: verify advanced desktop interactions
test: approve desktop interaction visuals
docs: mark os home fourth batch complete
```

本规格和对应计划获用户确认前，只允许修改第四批规划文档与项目规则镜像，不得开始产品或测试实现。
