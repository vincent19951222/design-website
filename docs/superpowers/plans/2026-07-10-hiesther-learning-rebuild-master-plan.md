# HiEsther 学习复刻实施总规划

> **给实施代理：** 后续执行本规划时，使用 superpowers:subagent-driven-development 或 superpowers:executing-plans，严格按阶段和验收门逐项推进。当前文档是五阶段总规划；每个阶段开始前，再从本文件拆出对应的短周期实施清单。

**目标：** 以学习为目的，在本地从零重新实现 hiesther.me 的核心页面结构、视觉表现和交互理念，并在指定视口、指定交互状态下达到像素级还原。

**架构：** 项目采用两个相互独立的静态入口。主入口负责 Hash 导航、终端开场、OS 桌面和作品集；无限画布入口负责卡片画布、编辑、连线和持久化。第五阶段通过 iframe 懒加载把二者整合，同时保留独立开发、独立测试和独立调试能力。

**技术栈：** Vite、原生 HTML、原生 CSS、ES Modules、Vanilla JavaScript、Vitest、Playwright、Playwright Screenshot Assertions。

---

## 1. 文档用途

这份文档只定义学习复刻的完整路线，不包含项目实现代码。

它解决以下问题：

1. 五个阶段分别要完成什么。
2. 每个阶段的技术难点和实现原理是什么。
3. 推荐创建哪些文件，每个文件承担什么职责。
4. 如何判断视觉和交互是否真正还原。
5. 哪些能力应忠实复刻，哪些能力暂时不扩展。
6. 每个阶段完成后应该学会什么。
7. 如何避免一开始把所有交互写进一个超大 HTML 文件。

这不是对目标网站源代码的复制计划。实施时应观察行为、记录参数、理解算法，然后使用自己的模块边界重新实现。

---

## 2. 已确认的目标网站结构

### 2.1 主站

目标主站是静态单页，页面主体由三个 Hash 页面组成：

- #home：终端开场、MacBook 放大转场、OS 桌面、窗口系统、退出转场。
- #works：个人工作流介绍和四个作品维度。
- #system：全屏 iframe，延迟加载独立的无限画布页面。

主站不依赖 React、Vue 或后端服务。页面切换由 location.hash 和 class 切换完成。

### 2.2 首页状态流

首页不是普通长页面，而是一段状态机：

~~~text
首次访问
  → 终端逐行出现
  → 等待 Enter / 点击
  → 启动进度条
  → MacBook 屏幕放大占满视口
  → 蓝色遮罩切换
  → 进入 OS 桌面
  → 用户拖动图标、打开窗口、浏览内容
  → 向下滚动进入退出场景
  → 桌面内容缩回 MacBook
  → Goodbye 终端出现
  → 继续滚动或点击，重新进入开场循环
~~~

再次访问时，目标站通过 localStorage 跳过长时间逐行开场，并自动进入桌面。

### 2.3 作品集页

当前目标站的作品集不是 CMS，也不是完整博客引擎。它由以下内容构成：

- 一个 “1 Person + AI = 1 Team” 工作流 Hero。
- Research & Think、Create & Build、Analyze & Operate 三列说明。
- 四个作品维度卡片。
- 卡片内部链接到独立静态教程、GitHub 或外部内容。

学习复刻时应先忠实实现这个静态索引，再决定是否扩展成自己的博客系统。

### 2.4 无限画布

目标站的“无限画布”并没有使用 HTML Canvas 绘图 API。它使用：

- 普通 HTML 元素承载卡片。
- CSS transform 完成整体平移和缩放。
- SVG path 完成卡片之间的连接线。
- DOM 事件完成卡片拖动、缩放、编辑和删除。
- localStorage 保存部分布局状态。

当前目标画布已经包含：

- 顶部工具栏。
- 左侧 Layers 面板。
- 小地图。
- 点阵背景。
- 多种内容卡片。
- 平移和滚轮缩放。
- 双指缩放。
- 卡片拖动。
- 卡片缩放。
- 卡片删除。
- 卡片文字编辑。
- 六种新建卡片模板。
- 图片上传。
- 卡片连线。
- 撤销栈。
- 布局保存和恢复。

### 2.5 设计系统的作用

Esther Design System 负责定义：

- 品牌三色。
- 暖色背景。
- 字体组合。
- 排版比例。
- 布局模式。
- 卡片组件风格。
- App 和无限画布的视觉规范。
- 质量检查清单。

它不负责主站状态机、OS 窗口管理或画布坐标算法。因此本项目必须把“视觉规范”和“交互引擎”分开学习。

---

## 3. 项目边界

### 3.1 本项目包含

- 私人学习用途的视觉复刻。
- 私人学习用途的交互复刻。
- 原生前端技术实现。
- 桌面端像素级对照。
- 移动端结构和交互适配。
- 自动化单元测试。
- 自动化端到端测试。
- 固定状态截图对比。
- 对关键算法的学习笔记。

### 3.2 本项目不包含

- 后端服务。
- 用户登录。
- 云端同步。
- 多人实时协作。
- CMS。
- 数据库。
- 评论系统。
- 在线支付。
- 第三方分析脚本。
- 将目标站资产公开部署。
- 未经许可发布目标人物的图片、文字和品牌内容。

### 3.3 版权和学习边界

本项目当前被定义为私人学习项目。

实施时可以：

- 在本地观察目标站。
- 在本地记录尺寸、颜色、时间曲线和交互流程。
- 在本地用相同长度的文本验证排版。
- 从零重新实现相同的交互理念。

如果未来公开发布，必须先完成以下替换：

- 替换人物照片、贴纸和头像。
- 替换所有个人介绍、作品和联系方式。
- 替换目标站的名称和品牌标识。
- 重新审视 Esther Design System 的 CC BY-NC-SA 4.0 许可要求。
- 明显区分自己的视觉设计与目标站。

---

## 4. 统一技术假设

### 4.1 为什么选择 Vanilla JavaScript

本项目的首要目标是理解原理，而不是快速堆叠功能。

选择 Vanilla JavaScript 的原因：

- 能直接看到事件、坐标、DOM 和 CSS transform 的关系。
- 不会把状态机隐藏在框架生命周期中。
- 和目标站的技术形态接近。
- 有利于理解拖动、缩放、SVG 连线和窗口管理。
- 后续迁移到 React 时，能知道框架究竟替自己解决了什么。

### 4.2 为什么仍然使用 Vite

Vite 只承担开发基础设施：

- 本地开发服务器。
- ES Modules。
- 多页面入口。
- 资源路径处理。
- 测试和构建脚本。

它不参与页面交互设计。

### 4.3 测试工具

- Vitest：测试纯函数、坐标换算、状态变更和撤销逻辑。
- Playwright：测试浏览器交互。
- Playwright Screenshot Assertions：保存本地基准截图并比较回归。
- 浏览器 DevTools：检查元素尺寸、字体加载和帧率。

### 4.4 基准视口

像素级还原必须绑定固定视口，否则“像素级”没有可验证的含义。

建议使用：

| 类型 | 视口 | 用途 |
|---|---:|---|
| 主桌面基准 | 1440 × 900 | 主要像素级验收 |
| 小桌面基准 | 1280 × 720 | 检查目标站常见窗口尺寸 |
| 平板基准 | 768 × 1024 | 检查断点附近行为 |
| 手机基准 | 390 × 844 | 检查移动端重新排列 |

目标：

- 1440 × 900 的关键状态进行严格视觉对比。
- 1280 × 720 保持布局、交互和比例一致。
- 平板与手机不追求逐像素复制桌面版，而追求目标站相同的响应式策略。

---

## 5. 推荐目录结构

~~~text
design-website/
├─ CLAUDE.md
├─ AGENTS.md
├─ package.json
├─ vite.config.js
├─ index.html
├─ infinite-canvas.html
├─ public/
│  └─ assets/
│     ├─ reference-local/
│     └─ learning-placeholders/
├─ src/
│  ├─ main.js
│  ├─ styles/
│  │  ├─ tokens.css
│  │  ├─ base.css
│  │  ├─ fonts.css
│  │  └─ navigation.css
│  ├─ site/
│  │  ├─ router.js
│  │  └─ scroll-lock.js
│  ├─ home/
│  │  ├─ home.js
│  │  ├─ home.css
│  │  ├─ terminal.js
│  │  ├─ launch-transition.js
│  │  ├─ desktop.js
│  │  ├─ window-manager.js
│  │  └─ exit-transition.js
│  ├─ works/
│  │  ├─ works.js
│  │  ├─ works.css
│  │  └─ works-data.js
│  └─ canvas/
│     ├─ canvas.js
│     ├─ canvas.css
│     ├─ canvas-state.js
│     ├─ coordinates.js
│     ├─ viewport-controller.js
│     ├─ cards.js
│     ├─ card-templates.js
│     ├─ card-interactions.js
│     ├─ connections.js
│     ├─ minimap.js
│     ├─ history.js
│     └─ persistence.js
├─ tests/
│  ├─ unit/
│  │  ├─ coordinates.test.js
│  │  ├─ connections.test.js
│  │  ├─ history.test.js
│  │  └─ router.test.js
│  ├─ e2e/
│  │  ├─ home-flow.spec.js
│  │  ├─ desktop-windows.spec.js
│  │  ├─ canvas-navigation.spec.js
│  │  ├─ canvas-editing.spec.js
│  │  └─ works.spec.js
│  └─ visual/
│     ├─ home.visual.spec.js
│     ├─ works.visual.spec.js
│     └─ canvas.visual.spec.js
├─ docs/
│  ├─ learning/
│  │  ├─ 01-coordinate-system.md
│  │  ├─ 02-window-manager.md
│  │  ├─ 03-scroll-state-machine.md
│  │  └─ 04-visual-diff.md
│  └─ superpowers/
│     └─ plans/
└─ scripts/
   └─ sync-agent-rules.ps1
~~~

### 5.1 文件边界原则

- coordinates.js 只做数学换算，不读取 DOM。
- viewport-controller.js 只管理 pan、zoom 和输入事件。
- connections.js 只计算和渲染连接线。
- history.js 只管理撤销记录。
- persistence.js 只负责序列化和 localStorage。
- window-manager.js 只负责桌面窗口，不处理终端或退出转场。
- works-data.js 只存作品数据，不写 DOM 事件。

如果实现过程中某个文件只被调用一次，而且拆分后反而更难理解，可以合并回相邻模块。目录结构是责任边界，不是强制制造抽象。

### 5.2 CLAUDE.md 与 AGENTS.md

项目规则以 CLAUDE.md 为唯一权威来源。

实施开始时：

1. 创建 CLAUDE.md。
2. 优先把 AGENTS.md 创建为指向 CLAUDE.md 的软链接。
3. 如果 Windows 环境无法创建软链接，则创建 scripts/sync-agent-rules.ps1。
4. 同步脚本只允许从 CLAUDE.md 覆盖 AGENTS.md，禁止反向同步。
5. 日常规则修改只编辑 CLAUDE.md。

---

## 6. 像素级还原方法

### 6.1 先定义“状态截图”，再写样式

每个页面必须先确定可复现的截图状态。

主站截图状态：

1. 首页终端刚加载。
2. 首页终端全部显示，CTA 出现。
3. 启动进度条 50%。
4. MacBook 放大转场中点。
5. OS 桌面默认状态。
6. 打开一个普通窗口。
7. 打开一个 iframe 窗口。
8. 退出滚动进度 25%。
9. 退出滚动进度 60%。
10. Goodbye 终端完全显示。
11. 作品集页。
12. 无限画布页初始状态。

画布截图状态：

1. 默认缩放和默认平移。
2. 50% 缩放。
3. 150% 缩放。
4. 卡片被选中并抬高。
5. 新建模板面板打开。
6. 连线模式开启。
7. 卡片文字正在编辑。
8. 图片卡上传后。
9. 移动端画布。

### 6.2 参考截图采集规则

参考截图必须满足：

- 固定视口。
- 浏览器缩放为 100%。
- 等待字体加载完成。
- 清空或固定 localStorage。
- 禁止鼠标停留在会触发 Hover 的元素上，除非正在采集 Hover 状态。
- 动画截图使用可控状态或暂停动画。
- 所有截图命名包含页面、状态和视口。

示例命名：

~~~text
reference-home-intro-1440x900.png
reference-home-desktop-1440x900.png
reference-canvas-default-1440x900.png
reference-canvas-template-panel-1440x900.png
~~~

### 6.3 视觉对比顺序

每次视觉校正按以下顺序进行：

1. 页面整体背景和大区域位置。
2. 主容器宽高。
3. 网格和对齐。
4. 字体是否正确加载。
5. 字号、行高、字重。
6. 间距。
7. 边框、圆角和阴影。
8. 颜色。
9. 图标和装饰。
10. Hover、Focus 和动画。

禁止先调阴影，再回头修改容器尺寸。尺寸变化会使大量细节返工。

### 6.4 截图验收标准

严格状态的建议门槛：

- 主桌面基准中，结构区域不能出现肉眼可见错位。
- 字体必须相同或使用明确记录的替代字体。
- 关键容器尺寸误差不超过 2px。
- 关键定位误差不超过 2px。
- 圆角误差不超过 1px。
- 动画终点必须与参考状态一致。
- 自动截图 diff 的 maxDiffPixelRatio 目标小于 0.005。

对于字体抗锯齿造成的系统差异，允许调整截图阈值，但不能用高阈值掩盖真实布局错误。

### 6.5 交互验收标准

交互还原不只看“能不能用”，还要看手感：

- 拖动时元素必须紧跟指针。
- 缩放必须围绕鼠标位置，而不是固定围绕左上角。
- 卡片拖动速度必须根据缩放比例修正。
- 窗口点击后必须正确提升 z-index。
- 重复打开同一资源时，应把已有窗口置顶，而不是无限重复。
- 长动画必须允许跳过。
- reduced-motion 模式必须取消不必要动画。
- 手机端不得简单缩小桌面内容，应重新安排尺寸和交互入口。

---

## 7. 开始五阶段前的统一准备

这一部分不计入五个功能阶段，但必须先完成。

### 7.1 建立参考档案

要保存：

- 目标网址。
- Design System 仓库网址。
- 主站三个 Hash 页面清单。
- 所有关键截图状态。
- 颜色变量。
- 字体列表。
- 主容器尺寸。
- 动画持续时间。
- localStorage 键名和行为。
- 已发现的原站限制。

### 7.2 建立设计变量

第一版直接使用目标站变量，以便视觉对照：

| Token | 值 | 用途 |
|---|---|---|
| cream | #fefcf6 | 主背景 |
| cream-dark | #faf6eb | 次级暖底 |
| ink | #1A1A2E | 主文字 |
| ink-light | #4A4A5A | 次级文字 |
| blue | #2B7FD8 | 主色 |
| yellow | #F4D758 | 强调色 |
| red | #E84A5F | 删除和点缀 |
| term-bg | #151821 | 深色终端 |
| blue-deep | #1E5BA8 | 深蓝 |
| term-green | #4ade80 | 终端绿 |

字体：

- Fraunces。
- Caveat。
- Fira Code。
- Noto Sans SC。
- Noto Serif SC。

### 7.3 建立运行命令

实施完成后统一使用：

~~~text
npm run dev
npm run test
npm run test:e2e
npm run test:visual
npm run build
~~~

每个命令必须能在项目根目录独立运行。

### 7.4 建立基准测试策略

- 单元测试不依赖真实页面。
- E2E 测试必须重置 localStorage。
- 视觉测试必须使用固定时区和固定视口。
- 动画截图必须通过测试开关冻结到指定进度。
- 上传测试使用仓库内的小尺寸测试图片。

---

# 阶段一：无限画布基础引擎

## 8. 阶段目标

完成一个不含复杂编辑能力的画布内核。

用户应该能够：

- 在空白区域拖动画布。
- 使用滚轮围绕鼠标缩放。
- 使用缩放按钮缩放。
- 一键适配全部内容。
- 拖动卡片。
- 看到卡片之间的 SVG 曲线。
- 使用小地图导航。
- 在触摸屏上平移和双指缩放。

本阶段不做：

- 新建卡片。
- 删除卡片。
- 文字编辑。
- 图片上传。
- 撤销。
- 保存。

先把坐标系统做正确，再增加编辑能力。

## 9. 阶段一实现任务

### 9.1 创建独立画布入口

**文件：**

- 创建 infinite-canvas.html。
- 创建 src/canvas/canvas.js。
- 创建 src/canvas/canvas.css。
- 修改 vite.config.js，配置多页面入口。

**结构要求：**

- 顶部工具栏固定，高度以目标站实测值为准，当前参考为 48px。
- 左侧 Layers 面板固定，桌面宽度参考 220px。
- 画布区域占据剩余视口。
- canvas-area 设置 overflow: hidden。
- canvas-transform 使用 transform-origin: 0 0。
- SVG 连接层和卡片层使用相同世界坐标系。

**验证：**

- 直接访问 /infinite-canvas.html 可以独立打开。
- 主站尚未完成时也能独立调试。
- 页面没有纵向和横向浏览器滚动条。

### 9.2 建立统一画布状态

**文件：**

- 创建 src/canvas/canvas-state.js。

**初始状态：**

~~~text
scale = 0.85
panX = 60
panY = 20
minScale = 0.15
maxScale = 3
isPanning = false
activeCardId = null
maxZIndex = 10
~~~

**原则：**

- panX 和 panY 使用屏幕像素。
- 卡片 left 和 top 使用世界坐标。
- 所有输入最终都转换成这两类坐标。
- DOM 只是状态的呈现，不作为唯一数据源。

### 9.3 实现坐标换算

**文件：**

- 创建 src/canvas/coordinates.js。
- 创建 tests/unit/coordinates.test.js。

**必须实现的纯函数：**

~~~text
worldToScreen(point, viewport)
screenToWorld(point, viewport)
screenDeltaToWorld(delta, scale)
zoomAroundPoint(viewport, screenPoint, nextScale)
clampScale(scale, minScale, maxScale)
~~~

**公式：**

~~~text
screenX = worldX × scale + panX
screenY = worldY × scale + panY

worldX = (screenX - panX) ÷ scale
worldY = (screenY - panY) ÷ scale

worldDeltaX = screenDeltaX ÷ scale
worldDeltaY = screenDeltaY ÷ scale
~~~

围绕鼠标缩放：

~~~text
nextPanX = mouseX - (mouseX - oldPanX) × nextScale ÷ oldScale
nextPanY = mouseY - (mouseY - oldPanY) × nextScale ÷ oldScale
~~~

**单元测试：**

- 世界坐标转换到屏幕，再转换回来，误差小于 0.001。
- scale 为 0.5、1、2 时均正确。
- 缩放后，鼠标下的世界坐标不发生变化。
- scale 永远限制在 0.15 到 3。

### 9.4 实现画布平移

**文件：**

- 创建 src/canvas/viewport-controller.js。

**交互：**

- 仅在空白画布区域按下时开始平移。
- 点击卡片、按钮、输入框时不能触发画布平移。
- 使用 Pointer Events 统一鼠标、触控笔和单指触摸。
- 开始时记录指针位置和原始 pan。
- 移动时更新 panX、panY。
- 结束或 pointercancel 时清理状态。
- 平移过程中切换 grabbing 光标。

**性能：**

- 指针移动只更新内存状态。
- DOM transform 更新合并到 requestAnimationFrame。
- 不在每次 pointermove 中读取大量布局信息。

**E2E 验证：**

- 从空白处拖动 100px，画布视觉位置移动约 100px。
- 从卡片内部拖动时，画布不移动。
- 释放鼠标后继续移动，不再改变画布。

### 9.5 实现滚轮缩放

**交互：**

- wheel 事件设置 passive: false。
- 阻止页面默认滚动。
- 向上滚轮按 1.08 倍放大。
- 向下滚轮按 0.92 倍缩小。
- 缩放中心是当前鼠标在画布区域中的位置。
- 缩放结果限制在 0.15 到 3。

**测试：**

- 鼠标放在一张卡片中心缩放，卡片中心应基本停留在鼠标下。
- 连续缩小不能低于 15%。
- 连续放大不能高于 300%。
- zoomPct 显示值与真实 scale 一致。

### 9.6 实现缩放按钮和 Fit

**按钮：**

- Zoom In：以画布中心放大 1.2 倍。
- Zoom Out：以画布中心缩小 0.8 倍。
- Fit：根据内容边界计算最佳比例并居中。

目标站当前存在三组略有差异的画布范围：

- SVG viewBox 约为 3000 × 2400。
- 小地图边界约为 1900 × 1500。
- Fit 内容边界约为 1820 × 1400。

学习复刻时分两步：

1. 第一版保留目标站当前常量，确保初始视觉一致。
2. 记录三组常量产生的差异。
3. 像素级基准通过后，再做一个学习分支，将它们统一为单一 worldBounds。

不得在像素验收前擅自“优化”这些常量。

### 9.7 建立初始卡片模型

**文件：**

- 创建 src/canvas/cards.js。

**卡片至少包含：**

~~~text
id
type
x
y
width
height
zIndex
rotation
content
visible
~~~

**第一阶段只创建固定初始卡片：**

- 个人信息。
- 时间线。
- 核心叙事。
- AI 伙伴。
- 技能标签。
- 作品卡。
- 观点卡。
- 座右铭。
- 两张便利贴。

**渲染原则：**

- 每个卡片是 canvas-transform 的直接子元素。
- 卡片使用绝对定位。
- left 和 top 直接对应世界坐标。
- 拖动期间只修改 transform 或 left/top 中的一种，不能混用两套位置来源。
- 第一版为了贴近目标站，使用 left/top 保存最终位置。

### 9.8 实现卡片拖动

**文件：**

- 创建 src/canvas/card-interactions.js。

**流程：**

1. 在卡片非交互区域按下。
2. 记录卡片世界坐标。
3. 记录指针屏幕坐标。
4. pointermove 的屏幕位移除以 scale。
5. 更新卡片世界坐标。
6. 同步连接线和小地图。
7. pointerup 固化位置。

**关键限制：**

- 编辑区域、链接输入框、删除按钮和缩放手柄不能触发拖动。
- 连线模式开启时，卡片拖动必须暂停。
- 移动阈值建议为 4px，避免点击被误判成拖动。
- 拖动开始时卡片提升 z-index。

**单元测试：**

- scale 为 1 时拖动 100px，世界坐标变化 100。
- scale 为 0.5 时拖动 100px，世界坐标变化 200。
- scale 为 2 时拖动 100px，世界坐标变化 50。

### 9.9 实现 SVG 连接线

**文件：**

- 创建 src/canvas/connections.js。
- 创建 tests/unit/connections.test.js。

**数据结构：**

~~~text
connection = {
  id,
  sourceCardId,
  targetCardId,
  style
}
~~~

**算法：**

1. 读取源卡片和目标卡片的世界坐标矩形。
2. 计算两个中心点。
3. 从中心点方向与矩形边界求交点。
4. 使用两个交点作为曲线起点和终点。
5. 根据两点距离和方向计算三次贝塞尔控制点。
6. 生成 SVG path。

边缘交点判断：

- 比较 abs(dx) × cardHeight 与 abs(dy) × cardWidth。
- 水平方向更强时，交点落在左右边。
- 垂直方向更强时，交点落在上下边。

**验证：**

- 卡片在四个相对方向时，连线都从正确边缘出发。
- 卡片重叠时不得产生 NaN。
- 拖动卡片时连线连续更新。
- 缩放画布不需要重新计算世界坐标路径，只需要共享父级 transform。

### 9.10 实现小地图

**文件：**

- 创建 src/canvas/minimap.js。

**显示内容：**

- 世界范围。
- 每张可见卡片对应的点或矩形。
- 当前视口对应的 viewport 框。

**映射：**

~~~text
miniX = worldX ÷ worldWidth × minimapWidth
miniY = worldY ÷ worldHeight × minimapHeight
miniWidth = cardWidth ÷ worldWidth × minimapWidth
miniHeight = cardHeight ÷ worldHeight × minimapHeight
~~~

当前视口世界范围：

~~~text
viewWorldX = -panX ÷ scale
viewWorldY = -panY ÷ scale
viewWorldWidth = canvasAreaWidth ÷ scale
viewWorldHeight = canvasAreaHeight ÷ scale
~~~

**交互：**

- 点击小地图位置，将对应世界点移动到主画布中心。
- 拖动卡片后更新小地图。
- 平移和缩放后更新 viewport 框。

### 9.11 实现触摸平移和双指缩放

**行为：**

- 单指在空白区域平移。
- 双指通过两点距离变化缩放。
- 缩放中心使用双指中点。
- touchmove 阻止页面滚动。
- 手指数量变化时重置手势状态。

**移动端验收：**

- 单指平移不引起页面橡皮筋滚动。
- 双指缩放不会突然跳到左上角。
- 从双指变为单指后不产生大幅位置跳变。

## 10. 阶段一验收门

只有以下条件全部满足，才能进入阶段二：

- 坐标换算单元测试全部通过。
- 平移、滚轮缩放、按钮缩放和 Fit 全部可用。
- 缩放围绕鼠标位置。
- 卡片拖动在任意 scale 下速度正确。
- SVG 连接线始终连接卡片边缘。
- 小地图位置与主画布一致。
- 触摸平移和双指缩放可用。
- 画布连续操作时无明显掉帧。
- 默认画布截图通过视觉基准。

## 11. 阶段一学习成果

完成后应能解释：

- 世界坐标与屏幕坐标的区别。
- 为什么拖动位移需要除以 scale。
- 为什么围绕鼠标缩放要同时修改 pan。
- 为什么 HTML 元素也可以构成“无限画布”。
- SVG 路径为什么适合连接 DOM 卡片。
- 小地图本质上如何做坐标投影。

---

# 阶段二：Canvas 编辑系统

## 12. 阶段目标

在阶段一稳定的坐标引擎上增加完整编辑能力：

- 六种新建卡片。
- 文字编辑。
- 卡片尺寸调整。
- 删除。
- 图层面板。
- 连线模式。
- 图片上传。
- 撤销。
- 布局保存和恢复。

本阶段仍然保持单人、本地、无后端。

## 13. 阶段二实现任务

### 13.1 建立卡片模板注册表

**文件：**

- 创建 src/canvas/card-templates.js。

**模板：**

1. basic：文字卡。
2. quote：引用卡。
3. image：图片卡。
4. sticky：便利贴。
5. dark：深色卡。
6. link：链接卡。

每个模板必须定义：

~~~text
type
displayName
className
layerName
layerColor
defaultWidth
defaultHeight
defaultContent
renderContent
~~~

模板注册表只描述卡片，不直接绑定事件。

### 13.2 实现模板选择面板

**交互：**

- 顶部“新建卡片”和图层面板“新建”打开同一个面板。
- 再次点击相同按钮关闭。
- 点击面板外关闭。
- 点击模板后，在当前视口中心创建卡片。

创建位置：

~~~text
worldCenterX = (viewportWidth ÷ 2 - panX) ÷ scale
worldCenterY = (viewportHeight ÷ 2 - panY) ÷ scale
cardX = worldCenterX - cardWidth ÷ 2
cardY = worldCenterY - cardHeight ÷ 2
~~~

**验证：**

- 无论画布位于哪里，新卡片都出现在当前视口中心。
- 缩放 50% 或 200% 时仍正确。
- 新建后图层、小地图和 z-index 同步更新。

### 13.3 实现双击文字编辑

**行为：**

- 双击 editable-area 进入 contenteditable。
- 同时只允许一个区域处于编辑状态。
- 进入编辑时保存旧 HTML。
- 点击卡片外或按 Escape 结束编辑。
- 内容变化时写入撤销记录。
- 双击编辑时不能开始卡片拖动。

**需要处理：**

- 选择文本。
- 中文输入法 compositionstart 和 compositionend。
- Enter 是否换行。
- 链接卡 URL 输入框不使用 contenteditable。
- 粘贴内容时避免引入不可控样式。

第一版粘贴策略：

- 普通文字卡只保留纯文本和换行。
- 引用卡保留基本换行。
- 不支持富文本工具栏。

### 13.4 实现卡片 Resize

**行为：**

- 卡片右下角显示缩放手柄。
- 拖动手柄修改世界尺寸。
- 指针屏幕位移除以 scale。
- 最小宽度 180px。
- 最小高度 120px。
- 调整期间实时更新连接线和小地图。
- 完成后写入撤销记录。

目标站会根据宽度比例调整卡片字体。复刻时：

1. 先记录目标站各卡片 resize 后的字体变化。
2. 第一版按目标站公式实现。
3. 视觉基准通过后，学习分支再改为基于容器尺寸的 CSS 规则。

不要在忠实复刻分支中提前修正目标站的设计决策。

### 13.5 实现删除流程

删除入口：

- 卡片右上角删除按钮。
- Layers 项目右侧删除按钮。

删除前要记录：

- 卡片完整序列化数据。
- 卡片位置和尺寸。
- 对应图层数据。
- 所有相关连线。
- 小地图状态可由恢复后重新计算。

删除动画：

- 添加 deleting class。
- 约 300ms 后移除 DOM。
- 动画期间禁用点击。

撤销删除必须恢复：

- 卡片。
- 图层。
- 文字内容。
- 位置和尺寸。
- 相关连线。
- 事件绑定。

### 13.6 实现图层面板

每个图层项目包含：

- 颜色点。
- 可编辑名称。
- 可见性图标。
- 删除按钮。

点击图层：

- 找到对应卡片。
- 计算卡片中心。
- 修改 pan，使卡片移动到视口中心。
- 卡片提升 z-index。
- 图层 active 状态更新。

双击图层名：

- 进入 contenteditable。
- Enter 或失焦提交。
- Escape 恢复旧名称。

可见性：

- 第一版必须真正控制 visible 状态。
- 隐藏后卡片、连线和小地图标记同步隐藏。
- 目标站当前眼睛图标的实际行为需要在实施前再次验证。

### 13.7 实现连线模式

**状态：**

~~~text
connectMode
connectFromCardId
temporaryConnection
~~~

**流程：**

1. 点击工具栏连线按钮。
2. 画布进入 connect-mode。
3. 在源卡片按下。
4. SVG 显示从源卡片边缘到鼠标的临时线。
5. 在另一张卡片上释放。
6. 如果两张卡之间没有连线，创建正式连接。
7. 写入撤销记录。

**限制：**

- 不允许连接到自己。
- 默认不允许同一对卡片重复连线。
- 中途在空白区域释放时取消。
- 退出连线模式时清理临时线。
- 连线模式开启时禁用卡片拖动。

### 13.8 实现图片上传

**行为：**

- 使用共享隐藏 file input。
- 只接受 image/*。
- 点击上传区域打开文件选择。
- 支持拖拽文件到上传区域。
- FileReader 读取为 Data URL。
- 上传后点击图片可以重新选择。

**撤销：**

- 上传前记录区域旧 HTML 和旧 class。
- Undo 恢复为空上传区或上一张图片。

**限制：**

- 拒绝非图片。
- 建议对超大图片给出本地提示，但第一版不做复杂压缩。
- 测试图片控制在 100KB 内，避免视觉测试变慢。

### 13.9 实现撤销栈

**文件：**

- 创建 src/canvas/history.js。
- 创建 tests/unit/history.test.js。

**最大长度：**

- 50 条。

**操作类型：**

~~~text
move
edit
delete
resize
image-upload
connect
create
visibility
rename-layer
~~~

**原则：**

- 每次操作只写入恢复该操作所需的最小数据。
- 拖动过程中不连续写入，pointerup 时只写一条。
- 纯点击不写入。
- Ctrl+Z 和 Meta+Z 都支持。
- 正在输入文字时，优先保留浏览器文本撤销，不触发全局卡片撤销。

**验证：**

- 连续移动三次，可按相反顺序恢复。
- 删除后撤销，卡片和连线完整恢复。
- 创建后撤销，卡片、图层和小地图标记一起消失。
- 超过 50 条后丢弃最旧记录。

### 13.10 实现本地保存

**文件：**

- 创建 src/canvas/persistence.js。

**第一版兼容目标站的学习范围：**

- 保存现有卡片的位置。
- 保存宽高。
- 保存旋转和可见性。
- 保存可编辑文字。
- localStorage 键使用项目自己的名称，避免污染目标站数据。

**必须记录目标站的已知限制：**

目标站当前保存逻辑主要覆盖卡片布局和文字，不完整覆盖：

- 新建卡片结构。
- 删除状态。
- 所有连接关系。
- 所有上传图片。
- 完整图层元数据。

实施顺序：

1. 建立 “reference-compatible” 模式，复现目标站可见行为。
2. 为上述缺口编写失败测试和学习记录。
3. 在独立的 “complete-persistence” 学习分支中实现完整序列化。
4. 不把增强版结果误认为目标站原始行为。

### 13.11 保存按钮反馈

- 点击保存后显示成功状态。
- 按钮短暂切换为勾号和绿色。
- 约 1200ms 后恢复。
- 保存失败时不得显示成功。
- localStorage 超额时显示明确错误提示。

## 14. 阶段二验收门

- 六种卡片模板均可创建。
- 新卡片出现在当前视口中心。
- 文字可以进入和退出编辑。
- 输入法不会触发意外提交。
- Resize 在任意 scale 下速度正确。
- 删除和 Undo 可完整往返。
- 图层点击可以定位卡片。
- 连线模式可创建连接且不重复。
- 图片上传和撤销可用。
- 撤销栈最大长度正确。
- 保存后刷新，目标范围内的数据恢复。
- 编辑状态、模板面板和连线状态均有视觉截图。

## 15. 阶段二学习成果

完成后应能解释：

- 为什么撤销系统需要命令记录，而不是保存整页 HTML。
- contenteditable 的优势和风险。
- 如何把 DOM 卡片序列化为可持久化数据。
- 为什么“创建、删除、恢复”必须重新绑定事件。
- 为什么图片 Data URL 容易触发 localStorage 容量问题。
- 为什么编辑模式、拖动模式和连线模式需要互斥。

---

# 阶段三：OS 首页

## 16. 阶段目标

复刻首页完整叙事体验：

- MacBook 终端开场。
- 首次访问与再次访问差异。
- Enter 启动。
- 进度条。
- 放大进入桌面。
- OS 菜单栏。
- 桌面图标。
- 可拖动图标和贴纸。
- 可拖动、缩放和置顶的窗口。
- iframe 内容窗口。
- 星星壁纸交互。
- 滚动退出。
- 回到开始的循环。

## 17. 阶段三状态机

**文件：**

- 创建 src/home/home.js。

建议状态：

~~~text
introTyping
introReady
launching
zoomingIn
desktop
zoomingOut
goodbye
looping
~~~

所有入口事件必须检查当前状态。

例如：

- 只有 introReady 可以响应 Enter 启动。
- launching 期间重复 Enter 不产生第二个进度条。
- desktop 才允许退出滚动逻辑运行。
- looping 期间不能再次触发循环。

## 18. 阶段三实现任务

### 18.1 创建 MacBook 视觉骨架

**文件：**

- 创建 src/home/home.css。

桌面参考尺寸：

| 元素 | 参考尺寸 |
|---|---:|
| Screen bezel | 708px 宽 |
| Screen | 680 × 440px |
| Notch | 130 × 14px |
| Hinge | 720 × 3px |
| Base | 760 × 14px |
| Shadow | 700 × 40px |

移动参考尺寸：

| 元素 | 参考尺寸 |
|---|---:|
| Screen bezel | 368px 宽 |
| Screen | 348 × 260px |
| Notch | 80 × 10px |
| Hinge | 378px 宽 |
| Base | 400 × 10px |

实现顺序：

1. 只画静态 MacBook。
2. 对齐整体尺寸和中心位置。
3. 调整金属渐变、圆角和阴影。
4. 放入终端。
5. 最后添加动画。

### 18.2 实现终端数据渲染

**文件：**

- 创建 src/home/terminal.js。

终端内容使用数据数组，不在 JavaScript 中逐行手写 DOM 分支。

每行字段：

~~~text
type
prompt
prefix
text
showCursor
delayBefore
delayAfter
~~~

行类型：

- cmd。
- output。
- gold。
- blank。

**视觉：**

- Fira Code。
- 黄色 prompt。
- 白色命令。
- 半透明白输出。
- 金色高亮结果。
- 光标使用 step-end 闪烁。

### 18.3 实现首次访问打字节奏

目标站不是逐字打字，而是逐行 Reveal。

参考节奏：

- blank 前增加约 200ms。
- cmd 前增加约 400ms，显示后停留约 600ms。
- output 前增加约 150ms，显示后停留约 300ms。
- gold 前增加约 150ms，显示后停留约 400ms。
- 所有行结束后约 600ms 显示 CTA。

**跳过：**

- 打字未完成时点击 Hero，立即显示全部行。
- 打字未完成时按非 Enter 键，立即显示全部行。
- 跳过后只调用一次 finishIntro。

### 18.4 实现回访者行为

localStorage 存储访问标志。

回访者：

- 所有终端行立即显示。
- CTA 显示。
- 延迟约 700ms 自动启动。

测试必须分别覆盖：

- localStorage 无标志。
- localStorage 有标志。
- localStorage 不可用或抛异常。

### 18.5 实现启动进度条

**文件：**

- 创建 src/home/launch-transition.js。

流程：

1. 隐藏 CTA。
2. 移除主光标。
3. 添加 launching 输出。
4. 添加 12 格进度条。
5. 每约 80ms 填充一格。
6. 完成后调用 beginZoom。

必须防止：

- 重复启动。
- 非 home 页面启动。
- typing 未完成时启动。

### 18.6 实现放大进入桌面

核心不是简单 scale，而是让 MacBook 内部屏幕中心精确对准视口中心。

计算步骤：

1. 获取 screen 的 getBoundingClientRect。
2. 计算覆盖视口所需 scale。
3. 计算 screen 中心与 wrapper 中心偏移。
4. 计算 wrapper 的 translateX、translateY。
5. 使用 transform: translate(...) scale(...)。
6. 终端内容先轻微放大、透明和模糊。
7. 动画后段显示蓝色遮罩。
8. 遮罩覆盖期间隐藏 Hero。
9. 将页面定位到桌面顶部。
10. 移除遮罩。

参考时间：

- wrapper 变换约 1.5s。
- 约 1.2s 时遮罩出现。
- 约 1.8s 时切换到桌面。

视觉测试需要提供一个测试开关，使动画可以直接停在 50% 进度。

### 18.7 创建 OS 桌面

**文件：**

- 创建 src/home/desktop.js。

结构：

- 顶部 menubar。
- 蓝色 desktop-surface。
- 动态时钟。
- 星星壁纸。
- 右侧图标列。
- 可拖动贴纸。
- 窗口容器。

桌面高度参考：

~~~text
desktopSurfaceHeight = 100vh - menubarHeight
~~~

图标数据：

~~~text
id
label
kind
icon
position
resourceUrl
windowTemplateId
~~~

kind：

- file。
- folder。
- app。

### 18.8 实现 macOS 风格图标行为

**交互：**

- 单击只选中或显示按压反馈。
- 双击打开。
- 按下拖动可改变桌面位置。
- 拖动超过 4px 后，不执行打开。
- 初始 right 定位在首次拖动时转换为 left/top。

移动端必须考虑：

- 不依赖鼠标双击作为唯一打开方式。
- 可在触摸端使用单击打开，或首次单击选中、再次单击打开。
- 触摸策略要在实现阶段明确写入 E2E 测试。

### 18.9 实现窗口管理器

**文件：**

- 创建 src/home/window-manager.js。

窗口能力：

- 从 template 创建普通窗口。
- 创建 iframe 窗口。
- 红色关闭按钮。
- 点击窗口提升 z-index。
- 拖动标题栏。
- 右下角 resize。
- iframe 窗口提供外部打开按钮。
- 重复打开同一 URL 时置顶已有窗口。

窗口初始尺寸：

- 宽度不超过 700px 和视口的 88%。
- 高度不超过 520px 和视口的 75%。
- 位置在视口中心附近。
- 多窗口按固定 offset 错开。

拖动要求：

- 只有标题栏可拖动。
- 点击关闭按钮不启动拖动。
- iframe 内部交互不拖动父窗口。
- pointerup 和 pointercancel 都要清理监听。

Resize 要求：

- 最小尺寸明确。
- 不把窗口缩到无法关闭。
- 移动端窗口不能超出可操作区域。

### 18.10 实现文件夹内部窗口

普通 template 窗口内部可以包含：

- 子文件。
- 子文件夹。
- 外链。
- 跳转到作品集页面的按钮。

使用事件委托处理 data-href、data-win 和 data-goto，避免每次创建窗口都重复扫描全页面。

### 18.11 实现星星壁纸

目标交互包括：

- 星星缓慢闪烁和摆动。
- 鼠标靠近时被推开。
- 点击空白桌面生成短暂星星。

实现：

- 星星初始位置使用数据数组或 CSS 变量。
- requestAnimationFrame 中读取鼠标位置并计算距离。
- 只在桌面状态运行动画。
- 页面不可见时暂停。
- reduced-motion 下完全关闭。

性能要求：

- 不为每颗星创建独立的 pointermove 监听。
- 所有星星共享一个鼠标状态。
- 点击生成的星星在动画结束后移除。

### 18.12 实现可拖动贴纸

- 贴纸有独立层级。
- pointerdown 后从 bottom/right 转为 left/top。
- 拖动不触发桌面点击星星。
- 移动端使用较小尺寸。

### 18.13 实现滚动退出场景

**文件：**

- 创建 src/home/exit-transition.js。

退出 Section 使用 sticky 场景和较长滚动距离。

滚动进度：

~~~text
progress = clamp(
  -sectionRect.top ÷ (sectionHeight - viewportHeight),
  0,
  1
)
~~~

阶段：

- 0 到 0.5：全屏内容逐步缩回 MacBook。
- 0.3 到 0.6：Goodbye 屏幕渐显。
- 0.6 到 1：MacBook 稳定在最终尺寸。

缩放使用 easeInOutCubic。

要求：

- scroll 监听使用 passive。
- 实际计算放入 requestAnimationFrame。
- 只在 desktop 状态和 home 页面运行。
- resize 后重新计算屏幕尺寸。

### 18.14 实现 Goodbye 和循环

循环入口：

- 点击 Back to Start。
- 在页面底部继续向下滚动。

流程：

1. Goodbye 淡出。
2. 屏幕恢复蓝色。
3. 在退出 MacBook 内重新创建终端。
4. 再次逐行显示。
5. 等待 Enter。
6. 蓝色遮罩覆盖。
7. 重置退出场景状态。
8. 滚动回桌面顶部。
9. 移除遮罩。

必须避免：

- 重复注册 keydown。
- setInterval 清理不完整。
- 多次点击创建多个 loop terminal。
- 重置时出现一帧错误状态。

## 19. 阶段三测试清单

单元测试：

- 首页状态机只允许合法转换。
- 重复 launch 被忽略。
- scroll progress 正确限制在 0 到 1。
- easeInOutCubic 在 0、0.5、1 返回正确值。

E2E：

- 首次访问完整开场。
- 点击跳过开场。
- Enter 启动。
- 回访者自动启动。
- 图标可以拖动。
- 双击图标打开窗口。
- 同一 iframe 资源只打开一个窗口。
- 窗口可以拖动、置顶、Resize 和关闭。
- 退出滚动最终出现 Goodbye。
- Back to Start 回到桌面。

视觉：

- MacBook 静态外观。
- 终端 Ready。
- 进度条中点。
- Zoom 中点。
- 桌面默认状态。
- 普通窗口打开。
- iframe 窗口打开。
- Goodbye 状态。

## 20. 阶段三验收门

- 首页完整流程可连续运行两次。
- 首次和再次访问行为不同且正确。
- 所有动画不存在重复触发。
- 桌面图标、贴纸和窗口拖动手感稳定。
- 退出滚动无抖动。
- 关键截图达到视觉门槛。
- reduced-motion 可以跳过大部分过渡。
- 390 × 844 视口仍可完成核心操作。

## 21. 阶段三学习成果

完成后应能解释：

- 如何用有限状态机控制复杂页面叙事。
- 如何根据内部屏幕的位置计算放大转场。
- 为什么转场遮罩能避免状态切换闪烁。
- 桌面窗口管理器最小需要哪些状态。
- 如何用滚动进度驱动时间线动画。
- 如何避免全局事件监听泄漏。

---

# 阶段四：作品集与静态内容页

## 22. 阶段目标

先像素级复刻当前作品集索引，再建立适合学习的静态内容页结构。

本阶段不是建设完整博客平台。

完成后应包含：

- Works Hero。
- 三列工作流。
- 四个作品维度。
- 数据驱动的作品条目。
- 内部静态页面入口。
- 外部链接。
- 统一返回导航。

## 23. 阶段四实现任务

### 23.1 创建 Works 页面结构

**文件：**

- 创建 src/works/works.js。
- 创建 src/works/works.css。
- 创建 src/works/works-data.js。

页面结构：

1. workflow-screen。
2. 手写体主标题。
3. 辅助说明。
4. 三列工作流。
5. section label。
6. 作品集标题。
7. 自适应作品维度网格。

桌面：

- 三列工作流。
- 作品卡 minmax 约 280px。
- 主内容最大宽度约 1100px。

移动：

- 三列改为单列。
- 工作流 gap 缩小。
- 卡片保持完整内容。
- 不隐藏作品条目。

### 23.2 数据驱动作品维度

数据模型：

~~~text
dimension = {
  id,
  number,
  title,
  description,
  status,
  items
}

item = {
  id,
  icon,
  title,
  href,
  kind,
  target
}
~~~

kind：

- internal。
- external。
- placeholder。

渲染规则：

- internal 使用同站链接。
- external 使用新窗口，并提供可识别的外链提示。
- placeholder 显示“整理中”，不可伪装成可点击链接。

### 23.3 像素级复刻 Workflow Hero

重点参数：

- Caveat 手写体大标题。
- 标题使用 fluid size。
- subtitle 字距较大。
- 三列标题使用高字距大写英文。
- 黄色短横线。
- 项目标题深蓝。
- 描述使用较浅灰色。

视觉验收必须检查：

- 三列起始线对齐。
- 每个项目间距一致。
- 中英文基线没有明显跳动。
- 手机单列时仍保持节奏。

### 23.4 像素级复刻作品卡

每个维度卡：

- 白色背景。
- 约 14px 圆角。
- 轻微阴影。
- 约 28px 内边距。
- 维度编号使用 Fira Code。
- 标题使用 Noto Serif SC。
- 条目背景使用 cream。
- Hover 只轻微改变背景。

不得加入：

- 玻璃拟态。
- 蓝紫渐变。
- 大面积阴影。
- 卡片嵌套卡片。
- 与目标站无关的统计数字。

### 23.5 建立静态内容页模板

建议创建一个教程页模板，供后续学习扩展。

结构：

- 返回 Works。
- 页面标题。
- 摘要。
- 正文 Section。
- 图片和代码示例区域。
- 前后篇导航。

先制作一篇本地基准页，用来验证：

- 内链。
- 字体。
- 文章宽度。
- 移动端。
- 返回导航。

基准页验收后，再按页面类型逐批实现目标站所有可达的内部页面。不要把“页面很多”误解为需要先建设 CMS；这些页面仍然可以使用共享模板、共享 Token 和独立静态入口完成。

### 23.6 建立完整内部路由清单

在实施阶段四前，必须从主站首页、OS 文件夹和 Works 页面重新爬取一次内部链接，并保存为 docs/learning/internal-route-inventory.md。

当前审计已经发现的内部入口包括：

~~~text
tutorials/域名教程/
tutorials/人生系统/
tutorials/部署教程/
tutorials/直播分享/
tutorials/cola+ob自媒体分享/
tutorials/09-心理学书库知识网络.html
tutorials/Build-Your-Own-Tool/
tutorials/personal-dashboard/
tutorials/arch-to-ai/
tutorials/esther-design-system/
tutorials/esther-design-system/demo-readme-cards.html
tutorials/esther-design-system/design-skill-story.html
tutorials/esther-design-system/components-preview.html
website-ver1.html
website-ver2.html
hero-playground.html
infinite-canvas.html
~~~

路由盘点文件中的每一项都要记录：

~~~text
sourceRoute
sourceEntry
pageType
viewportBehavior
primaryInteractions
requiredAssets
referenceScreenshots
localRoute
implementationStatus
visualStatus
~~~

其中：

- sourceEntry 记录它从哪个桌面图标、文件夹或作品卡进入。
- pageType 用来决定是否共享模板。
- implementationStatus 只能使用 not-started、in-progress、implemented。
- visualStatus 只能使用 no-baseline、baseline-captured、matched。

阶段四开始时重新盘点的原因是目标站仍可能更新，不能只依赖当前审计列表。

### 23.7 按页面类型拆分复刻批次

将内部页面分为以下类型：

#### A. 长文教程页

可能包含：

- 域名教程。
- 部署教程。
- 直播分享。
- 建筑转 AI。
- Design Skill 介绍和制作故事。

共享能力：

- 文章 Header。
- Sticky 或普通目录。
- 正文排版。
- 代码块。
- 图片。
- Tip、引用、步骤组件。
- 返回导航。

#### B. App / Dashboard 页面

可能包含：

- 人生系统。
- Personal Dashboard。
- Build Your Own Tool 中的交互 Demo。

处理方式：

- 每个页面单独盘点状态和交互。
- 共享设计 Token，但不强行共享业务组件。
- 先完成静态骨架，再恢复真实交互。

#### C. 信息网络或知识可视化

可能包含：

- 心理学书库知识网络。

处理方式：

- 单独记录它使用的图谱、筛选或连线技术。
- 如果交互规模接近无限画布，作为阶段四内部的小型子计划。
- 不把它塞进通用教程模板。

#### D. Design System 展示页

可能包含：

- Demo ReadMe Cards。
- Components Preview。
- Design Skill Story。

处理方式：

- 优先复用 Design System 已公开的布局和组件规则。
- 仍然从零组织本项目页面代码。
- 每个 Demo 保存独立视觉基准。

#### E. 网站历史与视觉实验页

可能包含：

- website-ver1.html。
- website-ver2.html。
- hero-playground.html。

处理方式：

- 作为独立静态入口保留。
- 重点还原每一版的视觉差异。
- 不把旧版样式混入当前主站 CSS。

#### F. 无限画布

- infinite-canvas.html 已由阶段一和阶段二完成。
- 阶段四只检查所有入口是否正确指向本地画布。

### 23.8 逐页实施顺序

每个内部页面都使用相同流程：

1. 固定桌面和手机视口。
2. 采集页面顶部、页面中段、页面底部和交互状态截图。
3. 记录页面字体、颜色、最大宽度、Section 数和主要组件。
4. 判断页面属于哪一种页面类型。
5. 复用对应模板或建立独立入口。
6. 先实现纯静态结构。
7. 完成桌面视觉匹配。
8. 完成移动端重新排列。
9. 恢复页面特有交互。
10. 编写 E2E。
11. 保存视觉基准。
12. 将 route inventory 的两个状态更新为 implemented 和 matched。

一页没有完成视觉状态 matched，不开始同类型下一页的视觉精修。这样可以先把共享模板校准，再复用到后续页面。

### 23.9 处理 Hash 和内容页导航

主站 #works 仍使用 Hash 页面。

独立教程页使用真实路径。

规则：

- 从 Works 打开内部教程可进入独立静态页面。
- 返回链接回到 /#works。
- 浏览器后退正常工作。
- 外部链接不破坏主站状态。

### 23.10 基础 SEO 和元信息

为主站和示例内容页设置：

- title。
- description。
- favicon。
- Open Graph title。
- Open Graph description。
- Open Graph image。

私人学习阶段可使用占位图，但不得误用目标站公开头像进行部署。

### 23.11 页面级验收矩阵

每个内部页面至少具有以下验收项：

| 检查项 | 桌面 | 手机 |
|---|---|---|
| 顶部首屏截图 | 必须 | 必须 |
| 页面中段截图 | 必须 | 视页面长度决定 |
| 页面底部截图 | 必须 | 必须 |
| 页面主要交互 | 必须 | 必须 |
| 返回主站 | 必须 | 必须 |
| 控制台错误 | 0 | 0 |
| 横向溢出 | 0 | 0 |

页面较长时，额外按 Section 保存局部截图，避免只比较整页缩略图而看不出细节差异。

## 24. 阶段四测试清单

E2E：

- #works 正确显示。
- 三列内容完整。
- 内部链接进入对应本地页面。
- 返回链接回到 #works。
- 外部链接有正确 target 和 rel。
- 手机端工作流变为单列。
- route inventory 中每个页面均有对应 E2E 冒烟测试。

视觉：

- Works 1440 × 900。
- Works 390 × 844。
- 一张作品卡 Hover。
- 每个内部页面的桌面首屏。
- 每个内部页面的手机首屏。
- 长页面的 Section 局部截图。

## 25. 阶段四验收门

- Works 索引视觉达到目标基准。
- 所有作品维度由数据渲染。
- 页面不存在硬编码事件。
- 内部和外部链接语义明确。
- 手机端没有横向溢出。
- 当前路由盘点中的所有内部页面可以独立打开和返回。
- 当前路由盘点中的所有页面 implementationStatus 为 implemented。
- 当前路由盘点中的所有页面 visualStatus 为 matched。
- 没有引入 CMS 或不必要框架。

## 26. 阶段四学习成果

完成后应能解释：

- 静态作品索引与博客系统的差别。
- 什么时候数据驱动比手写 HTML 更合适。
- Hash 页面和真实路径如何共存。
- 如何在保持视觉风格的同时管理多篇独立内容。

---

# 阶段五：整合、响应式与个人化

## 27. 阶段目标

把前三个独立页面系统整合成一个完整体验，并完成最终像素验收。

阶段五先完成“参考还原版”，再创建“个人设计版”的起点。

## 28. 阶段五实现任务

### 28.1 建立主站 Hash Router

**文件：**

- 创建 src/site/router.js。
- 创建 tests/unit/router.test.js。

允许页面：

~~~text
home
works
system
~~~

未知 Hash：

- 回退到 home。
- 不抛错误。

切换流程：

1. 读取 Hash。
2. 切换 tab-page active。
3. 更新底部导航 active。
4. 滚动到顶部。
5. 根据当前页面处理滚动锁。
6. 首次进入 system 时加载 iframe。

### 28.2 实现底部 Pill Navigation

桌面参考：

- 固定在底部约 24px。
- 水平居中。
- 半透明暖白背景。
- blur 约 16px。
- 胶囊圆角。
- active 使用蓝底白字。
- 数字使用 Fira Code。

移动参考：

- 距底部约 16px。
- 隐藏数字。
- 缩小按钮 Padding。

开场期间：

- 导航隐藏。
- 终端完成后出现。

### 28.3 实现滚动锁

规则：

- home 且尚未进入桌面时锁定滚动。
- home 桌面状态解锁。
- works 解锁。
- system 由 iframe 内部管理交互，主页面保持固定。

切换页面后连续两帧滚动到顶部，用来避免浏览器滚动锚定造成位置残留。

### 28.4 懒加载无限画布

主页面的 system 只包含：

- 全屏 canvas-page。
- iframe。
- 简短操作提示。

首次进入 system：

- 把 iframe data-src 赋给 src。
- 标记 canvasLoaded。

再次进入：

- 保留 iframe 和画布状态。
- 不重新加载。

验证：

- 首次访问 home 时不加载 500KB 级画布页面。
- 第一次打开 system 后才请求资源。
- 返回 works 再回 system，画布位置仍保留。

### 28.5 统一设计 Token

**文件：**

- 创建 src/styles/tokens.css。

所有主站和画布颜色必须引用 Token。

第一版：

- 使用参考颜色。
- 保持参考字体。
- 保持参考圆角和阴影。

第二版个人化起点：

- 复制一份 token 配置。
- 只修改颜色和字体。
- 不修改交互引擎。

这样可以观察：

- 视觉系统变化对同一交互骨架的影响。
- 哪些是品牌层，哪些是产品行为层。

### 28.6 响应式总校正

断点至少覆盖：

- 900px：复杂双栏或三栏重新排列。
- 768px：目标站主要移动断点。
- 600px：字号和间距微调。

首页：

- MacBook 使用移动尺寸。
- 终端字号缩小。
- 桌面贴纸缩小。
- 图标间距调整。
- 窗口最大宽高受视口约束。

Works：

- 三列变单列。
- 卡片保持可读。

Canvas：

- 左侧面板不能永久占据手机 220px。
- 推荐变为可收起 Drawer 或底部入口。
- 工具栏保留核心操作。
- 卡片触摸操作区放大。
- 删除按钮不得过小。

这里需要区分：

- 桌面端追求像素级复刻。
- 手机端追求目标站相同理念下的可操作性。

### 28.7 Reduced Motion

在 prefers-reduced-motion: reduce 下：

- 终端行直接显示。
- 放大转场缩短为快速淡入淡出。
- 星星不循环动画。
- 点击星星效果关闭。
- 窗口出现动画关闭。
- 退出场景可以直接切换到最终状态。

功能不能因为关闭动画而不可达。

### 28.8 性能校正

目标：

- 平移和缩放保持接近 60fps。
- 页面首次加载不加载画布 iframe。
- 图片使用合理尺寸。
- 字体请求数量可控。
- 不在 requestAnimationFrame 内创建大量临时对象。
- 不在 pointermove 中反复 querySelector 全部卡片。
- 页面隐藏时暂停星星更新。

测试：

- Chrome Performance 录制 10 秒画布操作。
- 检查是否存在长任务。
- 检查 Layout 和 Recalculate Style 是否异常频繁。

### 28.9 最终视觉回归

按第 6 节的所有截图状态执行：

1. 清空浏览器状态。
2. 启动本地站。
3. 固定视口。
4. 采集本地截图。
5. 与参考截图并排。
6. 使用差异图定位问题。
7. 按整体到细节的顺序修正。
8. 每修正一类问题重新运行全套截图。

禁止：

- 只验证一个状态。
- 为通过截图写只在测试环境生效的定位补丁。
- 使用高阈值掩盖字体或布局差异。

### 28.10 建立个人设计分支的起点

像素还原通过后，才进入个人设计学习。

个人化顺序：

1. 替换所有内容。
2. 替换图片和贴纸。
3. 替换品牌三色。
4. 替换字体组合。
5. 调整卡片风格。
6. 调整桌面图标和窗口语言。
7. 调整画布模板。
8. 最后决定是否改变页面信息架构。

不要一开始同时修改内容、配色、字体和布局，否则无法判断哪项改变造成视觉结果。

## 29. 阶段五验收门

- 三个 Hash 页面切换正确。
- System 首次进入才加载。
- 返回 System 保留状态。
- 底部导航与当前页面一致。
- 所有视口不存在不可控溢出。
- reduced-motion 可用。
- 全套单元测试通过。
- 全套 E2E 通过。
- 全套视觉截图通过。
- npm run build 成功。
- 构建产物可通过静态服务器访问。
- 参考还原版和个人化分支边界清晰。

## 30. 阶段五学习成果

完成后应能解释：

- 为什么把画布做成独立入口。
- 为什么 iframe 懒加载适合这个项目。
- 如何在一个静态站中组织多种完全不同的交互。
- 如何建立可靠的视觉回归流程。
- 如何从“复刻”平滑过渡到“自己的设计系统”。

---

## 31. 五阶段依赖关系

~~~text
统一准备
  ↓
阶段一：坐标、平移、缩放、拖动、连线、小地图
  ↓
阶段二：模板、编辑、删除、撤销、保存
  ↓
阶段三：终端、OS 桌面、窗口、转场、循环
  ↓
阶段四：作品集索引和静态内容页
  ↓
阶段五：Hash Router、iframe 整合、响应式、视觉回归、个人化起点
~~~

阶段一和阶段三在工程上可以并行，但本学习路线不建议并行。

原因：

- 无限画布是技术风险最高的部分。
- 先完成坐标系统可以建立信心和测试习惯。
- 首页状态机虽然复杂，但不依赖画布数学。
- 顺序推进更容易判断每个问题属于哪个子系统。

---

## 32. 每阶段建议提交节点

当前目录尚不是 Git 仓库。真正开始实施时，先初始化 Git，再按小步提交。

建议提交：

### 阶段一

~~~text
chore: initialize vanilla vite learning project
feat: add standalone canvas shell
feat: add canvas coordinate transforms
feat: add pointer panning and wheel zoom
feat: add draggable canvas cards
feat: add svg card connections
feat: add minimap navigation
feat: add touch gestures
test: cover canvas geometry and navigation
~~~

### 阶段二

~~~text
feat: add canvas card templates
feat: add inline card editing
feat: add card resize and deletion
feat: add layers panel interactions
feat: add card connection mode
feat: add image uploads
feat: add canvas undo history
feat: add local layout persistence
test: cover canvas editing workflows
~~~

### 阶段三

~~~text
feat: add terminal intro state machine
feat: add macbook launch transition
feat: add interactive desktop icons
feat: add desktop window manager
feat: add interactive star wallpaper
feat: add scroll-driven exit transition
feat: add home experience loop
test: cover complete home flow
~~~

### 阶段四

~~~text
feat: add works workflow hero
feat: add data-driven work dimensions
feat: add static tutorial page template
test: cover works navigation
~~~

### 阶段五

~~~text
feat: add hash router and pill navigation
feat: lazy load infinite canvas
feat: add responsive interaction layouts
feat: add reduced motion behavior
test: add visual regression suite
docs: document learning architecture
~~~

每次提交前必须运行与当前改动直接相关的测试。

---

## 33. 风险清单

### 风险一：把像素级复刻误解为复制源码

控制方法：

- 只记录可观察行为和测量值。
- 使用自己的模块组织。
- 对关键算法写学习说明。
- 不直接复制整段目标源代码。

### 风险二：一开始就做完整编辑器

控制方法：

- 严格先完成阶段一。
- 坐标和拖动测试未通过，不进入编辑。
- 不提前做数据库、协作和云同步。

### 风险三：视觉调试吞噬全部时间

控制方法：

- 先结构后细节。
- 使用固定状态截图。
- 每次只修正一个层级的问题。
- 不在动画未稳定时调阴影和装饰。

### 风险四：事件监听泄漏

高风险区域：

- 窗口拖动。
- 卡片拖动。
- Resize。
- 循环终端。
- 临时连线。

控制方法：

- 使用统一绑定和清理函数。
- pointerup 和 pointercancel 都清理。
- E2E 连续运行相同流程三次。
- 检查是否出现重复响应。

### 风险五：坐标来源混乱

控制方法：

- 世界坐标只存在卡片模型中。
- pan 使用屏幕坐标。
- 所有换算集中在 coordinates.js。
- 禁止在多个模块各写一套公式。

### 风险六：localStorage 保存不完整

控制方法：

- 明确区分目标站兼容模式和增强模式。
- 为每种保存数据写 schema。
- 解析失败时安全回退。
- 不把 Data URL 图片无限写入 localStorage。

### 风险七：手机端不可用

控制方法：

- 手机不是桌面缩小版。
- 图层面板变成可收起结构。
- 双击行为提供触摸替代。
- 操作区域至少满足基本触控尺寸。
- 每阶段都在 390 × 844 验证，而不是最后补救。

### 风险八：字体导致视觉误差

控制方法：

- 截图前等待 document.fonts.ready。
- 确认字体实际加载，不只看 CSS 声明。
- 保存字体失败时的 fallback 截图。
- 不用截图阈值掩盖字体错误。

---

## 34. 最终完成定义

只有以下条件全部满足，才能称为“学习复刻完成”：

### 功能

- 首页完整叙事流程可运行。
- OS 桌面可交互。
- 窗口系统可用。
- 作品集页面完整。
- 无限画布基础交互完整。
- 无限画布编辑能力完整。
- 页面切换和懒加载正确。

### 视觉

- 主桌面基准的关键状态达到像素级验收门槛。
- 手机端保持目标站的视觉语言和操作能力。
- 字体、配色、间距和阴影有测量记录。
- 没有用视觉 diff 阈值掩盖结构错误。

### 工程

- npm run test 通过。
- npm run test:e2e 通过。
- npm run test:visual 通过。
- npm run build 通过。
- 控制台没有未处理错误。
- 事件监听不会在重复流程后叠加。
- localStorage 损坏时页面仍可打开。

### 学习

- 已完成坐标系统笔记。
- 已完成窗口管理器笔记。
- 已完成滚动状态机笔记。
- 已完成视觉对比方法笔记。
- 能独立解释每个核心模块，而不是只能修改复制来的代码。

### 个人化准备

- 参考还原版本保持稳定。
- 内容和品牌资产可替换。
- 颜色和字体集中在 Token。
- 交互引擎不依赖 Esther 的个人内容。
- 可以从同一工程创建自己的设计版本。

---

## 35. 推荐的实际启动顺序

真正开始编码时，第一批只做以下内容：

1. 初始化 Git 和 Vite。
2. 建立 CLAUDE.md 与 AGENTS.md 镜像。
3. 配置 Vitest 和 Playwright。
4. 建立 colors、fonts 和 base CSS。
5. 创建独立 infinite-canvas.html。
6. 写 coordinates.js 的失败测试。
7. 实现坐标换算直到测试通过。
8. 实现空白画布平移。
9. 实现围绕鼠标的滚轮缩放。
10. 采集第一个本地画布截图。

在这十项完成前，不创建模板面板、不做图片上传、不做 OS 首页。

这样可以把最重要的交互基础做稳，避免后面的视觉和编辑功能建立在错误坐标系统之上。
