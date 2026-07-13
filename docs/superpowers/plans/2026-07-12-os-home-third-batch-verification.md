# OS Home Third Batch Verification

## Result

阶段三第三批已在 `feature/os-home-windows` 完成。实现范围严格限制为：

- 消费既有 `home:desktop-open-intent`，仅在 `desktop` 生命周期中创建或聚焦窗口。
- 普通学习内容窗口、Project Library 文件夹窗口和 Canvas Lab iframe 窗口。
- 单实例资源注册表、active window、单调 z-index、固定 cascade offset 和重复打开复用。
- 红色关闭按钮、标题栏 4px 拖动阈值、右下角 Resize、Viewport Resize 重约束和完整 Pointer Events 清理。
- 文件夹内部 `data-win`、`data-href`、`data-goto` 事件委托。
- iframe 外部打开入口、规范化 URL 去重、loading/error/8 秒 watchdog 降级和清理。
- 1440×900、1280×720、440×900 和 390×844 的可操作响应式路径。

未实现高级星星交互、贴纸拖动、退出滚动、`zoomingOut`、Goodbye、Back to Start、looping、Works 页面、Hash Router、最小化、最大化、吸附、任务栏或窗口持久化。

## Verification Commands

### Unit tests

```powershell
npm.cmd test
```

最终结果：11 个测试文件通过，60/60 测试通过。

### Non-performance E2E

```powershell
npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers 4
```

最终结果：92/92 测试通过。覆盖完整 Home、窗口系统和 Infinite Canvas 行为回归。

窗口验收包括：

- 鼠标双击与移动端二次点击打开。
- template、folder、iframe 单实例复用与置顶。
- close、active window、4px drag threshold、pointercancel、Resize 和 viewport clamp。
- iframe 外部入口、内部交互隔离、加载失败提示和去重。
- 文件夹内部子资源、外链与 navigation intent。
- 非 desktop 忽略 intent，destroy 后不再响应。
- 390×844 控件可达且页面无横向溢出。
- pageerror 和 console error 为 0。

### Canvas performance gate

```powershell
npx.cmd playwright test tests/e2e/performance.spec.js --workers 1
```

最终结果：1/1 通过。

```text
elapsed=8144.3ms
cards-layer childList=0
interaction-longtask=0.0ms
```

未修改 Canvas 实现、性能测试或阈值。

### Visual regression

```powershell
npm.cmd run test:visual
```

最终结果：22/22 通过。

- Canvas：4 个既有视觉状态通过。
- Home 第一、二批：11 个既有状态通过。
- Home 第三批：7 个新增状态通过。

新增且逐张检查的状态：

- 普通窗口：440×900。
- iframe 窗口：440×900。
- 文件夹窗口：440×900。
- 两窗口层叠、active window 明确：1440×900。
- 窗口拖动后：1440×900。
- 窗口 Resize 后：1440×900。
- 移动窗口：390×844。

视觉检查期间只修正了后台窗口层级辨识度和移动关闭控件的多余光环；未放宽视觉 diff 阈值。

### Production build

```powershell
npm.cmd run build
```

最终结果：Vite 8.1.4 构建通过，34 个模块转换成功，输出双入口：

```text
dist/index.html
dist/infinite-canvas.html
```

### Diff and scope checks

```powershell
git diff --check
git diff --name-status 090999e...HEAD
rg --files | rg 'exit-transition|router|works|goodbye|star-controller|sticker-controller'
rg -n -i 'esther' src tests index.html infinite-canvas.html
Get-FileHash CLAUDE.md,AGENTS.md -Algorithm SHA256
```

结果：

- `git diff --check` 无错误。
- `src/canvas/**`、`src/styles/canvas.css` 和 `src/main.js` 未修改。
- 未创建后续批次模块。
- 未发现 Esther 个人文字、图片或品牌资产。
- window layer 只包含本批通过明确 mapping 创建的真实窗口。
- `CLAUDE.md` 和 `AGENTS.md` SHA-256 一致。

## Commits

```text
f3a561b docs: define os home window third batch
d57732b docs: plan os home window third batch
7c62474 docs: align os home window plan with acceptance
595702e test: specify window resources and geometry
5159493 feat: add window manager shell and focus
2d6c8d8 feat: add window drag resize and close
2a79f29 feat: add normal and folder window content
4ef694c feat: add deduplicated canvas iframe window
972f1f4 test: verify responsive home window system
ce16ce8 test: approve home window visual states
4cd4c50 refactor: keep window manager internals private
```

## Implementation Notes

- 所有窗口都采用单实例语义；iframe 的 dedupe key 始终由规范化后的 `resourceUrl` 生成。
- intent 的 `id` 只用于查找本地可信注册表，事件中的 URL 或模板值不能注入窗口内容。
- iframe error 或 watchdog timeout 只显示最小降级提示，外部打开和关闭仍可操作；迟到的成功 load 会清除提示。
- 本 worktree 初始缺少 `node_modules`，且锁文件不能直接执行 `npm ci`；为避免修改依赖声明或锁文件，复用了同一项目已验证依赖的本地副本。`package.json` 和 `package-lock.json` 均未修改。
- 最终清理移除了没有消费者的 window manager 调试暴露；清理后重新运行了完整 unit、E2E、performance、visual 和 build 门。
