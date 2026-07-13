# OS Home Fifth Batch Verification

## Result

阶段三第五批已在 `feature/os-home-exit-loop-impl` 完成。实施基线为 `feature/os-home@bdf69f0`，最终产品、视觉与门禁稳定性提交为 `4367123`。

完成范围严格限制为权威总规划 18.13 与 18.14：

- 桌面顶部保持可操作，用户明确滚动或激活 exit cue 后进入可逆 sticky 退出场景。
- 真实桌面 DOM、已打开窗口、图标选择与贴纸位置一起缩回 MacBook；退出后旧桌面 inert，星星暂停，回滚到 progress 0 后完整恢复。
- Goodbye 支持 Back to Start、底部继续 wheel 与移动 touch 上滑，三个入口共享一次锁。
- 循环终端复用可取消的 terminal sequence；完成前 Enter 无效，完成后 Enter/CTA 只确认一次。
- 全视口蓝色 overlay 完全覆盖后才销毁旧桌面并创建新默认桌面，不出现空白交接帧。
- 返回桌面不重复 intro、十二格进度条或 zoomingIn；旧窗口、选择、贴纸位置和临时星星均不保留。
- 两次连续退出与循环、reduced-motion、1440×900、1280×720 和 390×844 全部通过。

未实现 Works 页面、Hash Router、浏览器返回键路由、阶段五整合、桌面持久化、音效、新窗口类型、新图标、新星星或新贴纸能力。

## Verification Commands

### Unit tests

```powershell
npm.cmd test
```

结果：15 个测试文件通过，107/107 测试通过；Vitest duration 966ms。

覆盖新增状态转换、退出数学、fit 几何、reduced-motion、单 scroll rAF、Resize、边界去重、wheel/touch 累计、循环请求、终端完成、确认、遮罩交接、清理和 pending rAF 取消。

### Full E2E and independent performance

```powershell
npm.cmd run test:e2e
```

最终结果：

- 非性能 E2E：113/113 通过，Playwright 报告 1.2m。
- 独立 Canvas performance：1/1 通过，10.1s。

```text
elapsed=8188.3ms
cards-layer childList=0
interaction-longtask=0.0ms
```

第五批 E2E 明确验证：

- 原生空白桌面滚动与 exit cue 进入同一退出场景。
- progress 大于 0 后 inert 与星星暂停，回滚到 0 后恢复。
- 退出过程中保留真实窗口、选择与贴纸位置。
- Back、96px wheel、48px touch 三种入口只请求一次循环。
- loopTyping 完成前 Enter 无效，完成后重复 Enter 只确认一次。
- 旧窗口在 loopReady 仍存在，overlay 覆盖后才销毁。
- 返回后无窗口、无选择、贴纸为默认位置、临时星星为空且桌面重新可操作。
- 两次连续完整退出与循环通过。
- reduced-motion 使用离散交叉淡入淡出并完成相同状态流。
- 1440×900、1280×720、390×844 无横向溢出。
- 完整退出与循环路径 pageerror 为 0，console error 为 0。

全量 E2E 同时覆盖 Infinite Canvas 及 OS Home 阶段三前四批。为消除四 worker 负载下的既有测试时序波动，returning-visitor 测试在导航前冻结 fake clock，临时星星上限测试同步派发 click 并在断言期间暂停 CSS animation；产品实现未因此改变。

### Visual regression

```powershell
npm.cmd run test:visual
```

结果：33/33 通过，35.6s。

- Canvas：4 个既有视觉状态通过。
- Home：29 个视觉状态通过。
- 六个新增 Windows Chromium 基线：
  - `home-exit-25-1440x900-chromium-win32.png`
  - `home-exit-50-1440x900-chromium-win32.png`
  - `home-goodbye-1440x900-chromium-win32.png`
  - `home-loop-ready-1440x900-chromium-win32.png`
  - `home-goodbye-1280x720-chromium-win32.png`
  - `home-goodbye-390x844-chromium-win32.png`

逐张检查确认：25% 与 50% 保留真实窗口和等比桌面；MacBook 屏幕、外壳与 base 对齐；Goodbye 层级清晰；loop terminal 文本和 CTA 无裁切；1280×720 与 390×844 的 CTA、安全区和横向边界正确；没有旧桌面错误帧。

17 个既有 desktop/window 基线因批准新增的 “Scroll to close session” cue 有意更新。diff 检查确认其余桌面、窗口、星星和贴纸像素未漂移。视觉 helper 在导航前冻结 clock，原始 MacBook 基线保持不变。

### Production build

```powershell
npm.cmd run build
Get-ChildItem dist
```

结果：Vite 8.1.4 构建通过，40 个模块转换成功，1.25s，输出双入口：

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
rg --files | rg -i '(^|/|\\)(works|router|routing|phase-five|phase5)'
```

结果：

- `git diff --check` 无错误。
- `CLAUDE.md` 与 `AGENTS.md` SHA-256 均为 `C489E3C96B37178CAF3AB399CF4C146EF302A629F5CF08BAFE6905A882BA5726`。
- `src/canvas/**`、`src/styles/canvas.css` 和 `src/main.js` 无改动。
- 未发现 Works、Router、routing 或 phase-five 实现文件。
- Infinite Canvas 全量 unit、E2E、4 个 visual 状态和独立 performance gate 通过。
- 内容保持通用学习主题，未复制 Esther 的个人文字、图片或品牌资产。
- 最终提交后实施 worktree 保持干净，未合并回 `feature/os-home`。

## Task Commits

```text
d28380f docs: define os home fifth batch
0fddc60 docs: plan os home fifth batch
c578757 test: specify exit transition math
6df7e72 feat: add reversible desktop exit scene
7ad5473 feat: integrate reversible desktop exit
4bcc2bb test: specify home loop lifecycle
a9f6908 feat: add goodbye and restart loop
3d4f18a test: verify complete home narrative loop
7f479c9 test: approve exit and loop visuals
4367123 test: stabilize full home gate
```

规划提交 `973f535` 与 `291e3f4` 不在实施基线，因此按批准顺序 cherry-pick，在实施分支生成等价提交 `d28380f` 与 `0fddc60`；未重复 cherry-pick。

## Approved Implementation Notes

- 计划示例原本在 loop terminal 开始时销毁旧桌面，与批准规格“全视口蓝色 overlay 完全覆盖后才能销毁旧桌面”冲突。最终实现遵守规格：旧桌面保留到 `onReturnCovered`，并由 E2E 固定 loopReady 时旧窗口仍存在。
- exit progress 0 的负向 translate 会产生 JavaScript `-0`；实现将零位移规范化为精确 `0`，保持插值含义不变。
- loop handoff rAF 保存 ID，并在 reset/destroy 时取消，满足所有 listener、timer、rAF 与 terminal sequence 必须清理的合同。
- 实施 worktree 使用本地 `node_modules` 安装，不修改 `package.json` 或 lockfile。
- 不得在用户明确批准前合并回 `feature/os-home`，也不得开始 Works、routing 或阶段五。
