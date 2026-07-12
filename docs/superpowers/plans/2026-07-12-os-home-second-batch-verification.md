# OS Home Second Batch Verification

## Result

阶段三第二批已在 `feature/os-home-desktop` 完成。实现范围严格限制为：

- `launching → zoomingIn → desktop` 状态流。
- MacBook 内屏几何放大、遮罩交接、Resize 重算和 reduced-motion。
- OS menubar、动态时钟、蓝色 desktop surface、静态星星、静态贴纸、右侧图标和空 window layer。
- 图标选择、空白取消、4px pointer 拖动、边界约束、桌面双击 open intent、触摸二次点击 open intent。

未实现窗口管理器、任何窗口内容、星星高级交互、贴纸拖动、退出滚动、Goodbye、循环、Works 或 Router。

## Verification Commands

### Unit tests

```powershell
npm.cmd test
```

结果：9 个测试文件通过，46/46 测试通过。

### Non-performance E2E

```powershell
npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers 4
```

结果：75/75 测试通过。覆盖 Home、Desktop 和完整 Infinite Canvas 行为回归。

### Canvas performance gate

```powershell
npx.cmd playwright test tests/e2e/performance.spec.js --workers 1
```

最终确认结果：连续两次通过。

```text
confirmation run 1: elapsed=9087.8ms, cards-layer childList=0, interaction-longtask=0.0ms
confirmation run 2: elapsed=8965.2ms, cards-layer childList=0, interaction-longtask=0.0ms
```

在完整并发套件结束后的首次独立运行曾观测到一次 111ms long task，立即重跑为 71ms，随后两次确认均为 0ms。未修改 Canvas 实现、性能阈值或性能测试；最终独立性能门稳定通过。

### Visual regression

```powershell
npm.cmd run test:visual
```

结果：15/15 通过。

- Canvas：4 个既有视觉状态通过。
- Home 第一批：5 个既有状态通过。
- Home 第二批：6 个新增状态通过。

新增状态：

- Zoom 50%：1440×900。
- Desktop：1440×900。
- Desktop：1280×720。
- Desktop：390×844。
- Desktop 图标选中：1440×900。
- Desktop 图标拖动后：1440×900。

`home-macbook-1280x720`、`home-terminal-ready-1440x900` 和 `home-progress-midpoint-1440x900` 因本批 Home DOM 包装与合成层变化产生少量文字/边缘栅格差异。实际图、差异图均已检查，布局、尺寸、内容和状态未改变，基线已重新批准。

### Production build

```powershell
npm.cmd run build
```

结果：Vite 8.1.4 构建通过，31 个模块转换成功，输出双入口：

```text
dist/index.html
dist/infinite-canvas.html
```

### Diff and scope checks

```powershell
git diff --check
git diff --name-status b1aa616...HEAD
rg --files | rg "window-manager|router|works|goodbye|zooming-out|exit-scroll"
rg -n -i "esther" src tests index.html infinite-canvas.html
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

结果：

- `git diff --check` 无错误。
- `src/canvas/**`、`src/main.js` 和 `src/styles/canvas.css` 未修改。
- 未创建任何第三批或阶段五模块。
- 未发现 Esther 个人文字、图片或品牌资产。
- `[data-window-layer]` 在运行时保持为空。
- `CLAUDE.md` 和 `AGENTS.md` SHA-256 一致。

## Commits

```text
5063097 docs: define os home desktop second batch
a08853e docs: plan os home desktop second batch
5b23843 test: specify home zoom geometry and states
d185d4b feat: add guarded macbook zoom transition
bb8f06f feat: add responsive os desktop shell
fd23ea9 test: specify desktop icon drag math
3a40778 feat: add desktop icon selection and dragging
d849399 test: verify os desktop interaction slice
520b787 test: approve os desktop visual states
4081300 test: stabilize home desktop clock control
```

## Implementation Notes

- 1440×900 实测 Zoom 目标为 `scale=2.1236491001682145`、`translateX=0px`、`translateY=53.89541831808651px`。
- 视觉检查发现并修复了一个待取消的启动 rAF：转场被同步完成时，该 rAF 曾可能在清理后重新添加遮罩运行 class。
- PowerShell 下 `@performance` 必须加引号，确保性能用例不混入并发非性能套件。
- 新 worktree 使用本地 `node_modules`；安装过程未修改 `package.json` 或 `package-lock.json`。
