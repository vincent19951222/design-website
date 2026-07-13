# OS Home Fourth Batch Verification

## Result

阶段三第四批已在 `feature/os-home-desktop-interactions-impl` 完成。实施基线为 `feature/os-home@bfd3e37`，最终产品与视觉实现提交为 `86186eb`。

完成范围严格限制为权威总规划 18.11 与 18.12：

- 18 个既有 DOM 星星使用稳定 index 派生参数、单一共享 pointer 状态和单一 `requestAnimationFrame`。
- 星星缓慢闪烁与摆动，mouse/pen proximity 使用平方衰减推开，touch 不运行 proximity。
- 真正空白桌面 click/tap 创建约 700ms 临时星星，900ms fallback，最多同时 12 个。
- 页面 hidden 时暂停，visible 时恢复；reduced-motion 完全关闭动态星星和临时星星。
- note 与 grid 两个既有贴纸支持 Pointer 拖动、4px 阈值、Pointer Capture、四种初始定位转换和 8px 视觉边界。
- Resize 使用单个合并 rAF，只重约束已转换贴纸；pointercancel 与 lostpointercapture 共享清理路径。
- 拖动后的 click 被抑制，不创建星星、不触发图标 open intent，也不影响窗口拖动。
- 390×844 下两个贴纸均可见、可 touch 拖动且无横向溢出。
- window layer 从第三批的 20 提升为 40，保持在普通图标 10、拖动贴纸 15 和拖动图标 30 之上；窗口实例继续使用 100+。

未实现 18.13 滚动退出、`zoomingOut`、18.14 Goodbye、Back to Start、循环、Works 页面、Hash Router、阶段五整合、Canvas/WebGL 粒子、贴纸持久化、吸附、惯性、创建、删除、编辑或 Resize。

## Verification Commands

### Unit tests

```powershell
npm.cmd test
```

结果：13 个测试文件通过，90/90 测试通过；Vitest 报告 duration 570ms。

### Full E2E and performance

```powershell
npm.cmd run test:e2e
```

结果：

- 非性能 E2E：101/101 通过，31.4s。
- 独立 Canvas performance：1/1 通过，11.0s。

```text
elapsed=8155.0ms
cards-layer childList=0
interaction-longtask=0.0ms
```

Home 高级交互覆盖 desktop 生命周期、单 rAF、固定相位、proximity、pointerleave、临时星星上限与销毁、reduced-motion、两个贴纸、4px 阈值、视觉边界、Resize、touch、窗口层级、destroy、1440×900、1280×720、390×844、pageerror 和 console error。pageerror 与 console error 均为 0。

### Visual regression

```powershell
npm.cmd run test:visual
```

结果：27/27 通过，22.4s。

- Canvas：4 个既有视觉状态通过。
- Home：23 个视觉状态通过。
- 5 个新增第四批状态已逐张检查：
  - `home-desktop-stars-phase-1440x900-chromium-win32.png`
  - `home-desktop-stars-repelled-1440x900-chromium-win32.png`
  - `home-desktop-transient-star-1440x900-chromium-win32.png`
  - `home-desktop-note-dragged-1440x900-chromium-win32.png`
  - `home-desktop-stickers-mobile-390x844-chromium-win32.png`
- 2 个既有 390px 状态因批准范围内恢复 grid 贴纸而更新并逐张检查：
  - `home-desktop-390x844-chromium-win32.png`
  - `home-window-mobile-390x844-chromium-win32.png`

视觉检查确认星星保持克制、推开方向可辨、临时 glow 不遮挡内容、两个贴纸保持旋转与边界、移动 grid 拖动后仍为正方形、窗口 chrome 未被贴纸或图标遮挡。440×900 的三个既有窗口基线保持不变。

### Production build

```powershell
npm.cmd run build
Get-ChildItem dist
```

结果：Vite 8.1.4 构建通过，37 个模块转换成功，815ms，输出双入口：

```text
dist/index.html
dist/infinite-canvas.html
```

### Rules and scope audit

```powershell
git diff --check
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
git diff --name-status feature/os-home...HEAD
git diff --name-only feature/os-home...HEAD -- src/canvas src/styles/canvas.css src/main.js
rg --files | rg 'exit-transition|router|goodbye|works'
```

结果：

- `git diff --check` 无错误。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 均为 `4F2AB5DD8445897706FD9F5EE5DF66179E182BBA47D5368ECE58D5D5EEE539A3`。
- `src/canvas/**`、`src/styles/canvas.css` 和 `src/main.js` 无改动。
- Infinite Canvas 全量 unit、E2E、visual 与独立 performance gate 通过。
- 未发现 18.13、18.14、Works、Router、Goodbye 或阶段五实现模块。
- 内容保持通用学习主题，未复制 Esther 的个人文字、图片或品牌资产。

## Task Commits

```text
d4cbd1e docs: align fourth batch with final window layers
5ee3762 test: specify desktop star motion
f1354f3 feat: add lifecycle-aware star field
c15ba56 feat: add transient desktop stars
ed2bd4d test: specify desktop sticker dragging
e9ec188 feat: add bounded sticker dragging
52cc1d6 test: verify advanced desktop interactions
86186eb test: approve desktop interaction visuals
```

## Approved Implementation Notes

- `78c4cbf` 与 `5910f87` 已存在于实施基线 `bfd3e37`，因此未重复 cherry-pick；批准后的层级修正以 `d4cbd1e` 带入实施分支。
- 新 worktree 缺少依赖目录。为避免修改 `package.json` 或 lockfile，复用了同项目已验证依赖的本地副本；依赖声明未改变。
- 视觉 QA 发现 grid 在从 `bottom` 转换后仍受 CSS 初始 bottom 约束。实现改为将 `right/bottom` used value 设为 `auto`，并用失败单元测试固定，避免移动贴纸被拉伸。
- 最终 worktree 在完成提交后必须保持干净；不得在未获用户明确批准前合并回 `feature/os-home`。
