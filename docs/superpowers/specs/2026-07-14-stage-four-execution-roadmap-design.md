# 阶段四执行路线图设计规格

## 1. 目的

本规格定义一个只负责阶段四的顺序执行与进度监控机制。

阶段四已经拥有产品总规格和独立批次文档，但后续仍包含多种页面类型、多个实施分支、视觉验收和集成门。执行路线图用于把这些独立 Spec、Plan、Verification 和 Git 证据注册到同一条严格串行的队列中，避免：

- 两个批次同时修改共享路由、构建入口或视觉系统。
- 前一批尚未集成，后一批就从过期基线开始。
- 仅凭口头完成或 checkbox 推进，没有测试与提交证据。
- 把所有实现细节堆入一个无法维护的巨型 Plan。
- 阶段四尚未完成就提前进入阶段五。

本规格不替代阶段四产品总规格，也不定义任何页面实现代码。

## 2. 权威文档层级

阶段四使用四层文档：

```text
权威项目 Master Plan
└─ 阶段四产品总规格
   └─ 阶段四 Roadmap Design Spec
      └─ 阶段四 Execution Monitor Plan
         ├─ 独立批次 Spec
         ├─ 独立批次 Plan
         └─ 独立批次 Verification
```

职责：

- Master Plan：定义五阶段产品路线和学习目标。
- 阶段四产品总规格：定义作品集模块、页面类型、路由、视觉和测试合同。
- Roadmap Design Spec：定义执行状态机、依赖、证据、自动集成权限和禁止并行规则。
- Execution Monitor Plan：维护当前队列状态，并提供每次监控循环的可执行步骤。
- 子 Spec：定义单个批次的产品和技术边界。
- 子 Plan：定义单个批次的 TDD 实施任务。
- Verification：记录单个批次的真实验收结果。

Monitor 只引用子文档，不复制其实现步骤。

## 3. 范围

### 包含

- 阶段四八个执行单元的登记。
- 第一批和第二批的历史／外部状态观察。
- 从第三批开始的严格串行执行队列。
- 子 Spec、Plan、Verification 的注册和批准状态。
- Git 分支、worktree、基线和集成提交记录。
- Plan freshness check。
- 自动合并到阶段四集成分支。
- 合并后的全量回归门。
- 失败、冲突、脏工作区和证据缺失时的停止规则。
- 阶段四完成状态。

### 不包含

- 阶段五 Router、iframe 整合、统一 Token、个人化或最终主站整合。
- 自动合并到 `main`。
- 页面实现细节。
- 自动跳过用户对新 Spec／Plan 的批准。
- 同时实施两个阶段四批次。
- 删除历史 worktree 或分支。
- 修改未跟踪的权威 Master Plan。

## 4. 阶段四执行单元

阶段四产品总规格定义六个宏观批次；第五批拆分为三个独立单元，因此执行队列共八项：

| ID | 名称 | 范围摘要 |
|---|---|---|
| `S4-B1` | Route Inventory + Works Foundation | route registry、Works 索引、`/works.html`、`/#works`、OS 导航 |
| `S4-B2` | Static Content Foundation | 真实文章路径、共享内容外壳、安全 blocks、reference 覆盖、基准文章 |
| `S4-B3` | All Article Pages | inventory 中剩余 Article 页面、逐页交互与视觉 matched |
| `S4-B4` | App / Dashboard Pages | Dashboard、工具 Demo、标签、筛选、展开和视图切换 |
| `S4-B5A` | Knowledge Network | DOM + SVG 图谱、选择、筛选、基础平移或拖动、移动替代视图 |
| `S4-B5B` | Design System Showcase | Design System 首页、ReadMe Cards、Components Preview、Design Story |
| `S4-B5C` | History / Hero Experiments | 两个历史版本入口和 Hero playground |
| `S4-B6` | Stage Four Finalization | 缺失路由、SEO／OG、完整视觉矩阵和阶段四总验收 |

## 5. 严格依赖顺序

```text
S4-B1
  ↓
S4-B2
  ↓
S4-B3
  ↓
S4-B4
  ↓
S4-B5A
  ↓
S4-B5B
  ↓
S4-B5C
  ↓
S4-B6
  ↓
stage-four-complete
```

即使 5A、5B、5C 在技术上可以并行，本项目仍要求串行。任何时刻最多一个注册单元可以处于 `in-progress`。

已有但不再活动的历史 worktree 不算并行执行；Monitor 不得删除、重置或修改它们。

## 6. 当前起点

创建本 Roadmap 时：

- `S4-B1` 已完成并存在于阶段四集成分支，作为 `integrated / reference`。
- `S4-B2` 正在独立 worktree 中实施，作为 `external-in-progress`。
- Monitor 不接管、提交、合并或修改当前第二批执行过程。
- Monitor 的自动实施职责从 `S4-B3` 开始。
- `S4-B3` 只有在 `S4-B2` 已经进入 `feature/works-portfolio` 且通过集成检查后才能解锁。

第二批的产品分支可能继续前进，因此 Roadmap 只记录“最后观察提交”，不把它当作完成证据。

## 7. 状态模型

每个执行单元只能使用以下状态：

```text
reference
external-in-progress
planned
spec-approved
plan-approved
blocked-by-dependency
in-progress
verified
integrated
needs-refresh
```

含义：

- `reference`：历史完成项，只用于追溯，不再执行。
- `external-in-progress`：由 Monitor 外部的现有 Session 执行，Monitor 只观察。
- `planned`：已注册范围和依赖，但独立 Spec 或 Plan 尚未完成批准。
- `spec-approved`：独立 Spec 已经提交并获得用户批准，Plan 尚未批准。
- `plan-approved`：独立 Spec 和可执行 Plan 都已提交并获得用户批准。
- `blocked-by-dependency`：文档可以完整，但前序单元尚未 `integrated`。
- `in-progress`：当前唯一正在实施的单元。
- `verified`：子分支完成全部验收和 Verification，但尚未成功集成。
- `integrated`：子分支已合并到 `feature/works-portfolio`，合并后回归通过，证据已登记。
- `needs-refresh`：Spec 或 Plan 与当前集成基线不再一致，禁止实施。

`stage-four-complete` 是 Monitor 自身的终止状态，不是单个执行单元状态。

## 8. 允许的状态转换

```text
planned
  → spec-approved
  → plan-approved
  → blocked-by-dependency（如果前序未集成）
  → in-progress
  → verified
  → integrated
```

任意尚未开始的状态在 freshness check 失败后可以变为：

```text
spec-approved / plan-approved / blocked-by-dependency
  → needs-refresh
  → spec-approved 或 plan-approved
```

`in-progress` 不得通过修改 Monitor 文档伪装成 `verified`。必须先完成子 Plan 的验收和 Verification。

第二批使用唯一的特殊转换：

```text
external-in-progress
  → integrated
```

该转换只在外部 Verification 已经进入阶段四集成分支并通过集成检查后允许。`reference` 不再发生状态转换。

## 9. Registry 记录结构

Execution Monitor 对每个单元记录：

```text
id
name
dependsOn
scopeSummary
specPath
specCommit
specApproval
planPath
planCommit
planApproval
implementationBranch
implementationWorktree
integrationBranch
baseCommit
lastObservedCommit
status
verificationPath
verificationCommit
mergeCommit
postMergeGate
nextAction
```

字段规则：

- 尚未创建的文档使用明确值 `not-created`，不是模糊占位符。
- 尚未产生的提交使用 `not-recorded`。
- 批准字段只能使用 `approved` 或 `not-approved`。
- `status` 必须与证据字段一致。
- `integrated` 必须拥有 Verification commit、merge commit 和通过的 post-merge gate。
- Monitor 每次推进状态时必须在同一提交中更新对应证据。

## 10. 未详细拆分批次的登记规则

Monitor 可以在后续批次尚未拥有详细 Spec 和 Plan 时创建。

此时该单元必须登记为：

```text
specPath: not-created
specApproval: not-approved
planPath: not-created
planApproval: not-approved
status: planned
nextAction: create and approve the child design spec
```

这类条目只表示队列位置、依赖和范围摘要，不允许实施。

当 Monitor 到达该单元时：

1. 读取阶段四总规格、route inventory、当前集成代码和前序 Verification。
2. 使用 brainstorming 流程编写独立 Spec。
3. 停止并等待用户批准 Spec。
4. 使用 writing-plans 编写独立可执行 Plan。
5. 停止并等待用户批准 Plan。
6. 注册文档路径和提交，将状态更新为 `plan-approved`。
7. 下一次监控循环才能开始产品实施。

如果未来提前完成并批准所有子文档，Monitor 可以连续执行；否则会在每个规划批准门暂停。

## 11. 子文档批准门

Monitor 不得自行把新文档标记为已获用户批准。

批准证据至少包括：

- Spec 文件已经提交。
- 用户在该 Spec 写入后明确表示批准。
- Plan 文件已经提交。
- 用户在该 Plan 写入后明确表示批准或明确授权开始执行。

只有满足这些条件，状态才能进入 `plan-approved`。

## 12. Plan Freshness Check

每次开始子 Plan 前检查：

- `feature/works-portfolio` 是否包含所有依赖单元的 merge commit。
- 子 Plan 的 `baseCommit` 是否仍是集成分支祖先。
- route inventory 的路线数量、pageType 和目标状态是否变化。
- 前序批次是否改变共享接口、文件路径、构建入口、测试命令或视觉合同。
- 子 Plan 引用的文件是否仍存在。
- 子 Plan 是否包含已由前序实现完成或删除的工作。
- `CLAUDE.md` 与 `AGENTS.md` 是否同源。

任一项影响执行正确性时：

```text
status → needs-refresh
```

Monitor 必须更新子 Spec／Plan、重新提交并取得必要批准，不能静默按旧计划实施。

## 13. 子批次启动门

只有以下条件全部成立，才能把单元设为 `in-progress`：

- 它是队列中第一个尚未 `integrated` 的 Monitor 管理单元。
- `status` 为 `plan-approved`。
- `dependsOn` 为 `integrated`。
- Spec 和 Plan 文件真实存在。
- Spec 和 Plan 批准证据完整。
- freshness check 通过。
- 阶段四集成 worktree 干净。
- 目标 implementation branch 和 worktree 不与现有活动项冲突。
- 当前没有其他单元处于 `in-progress` 或 `verified` 等待集成。

## 14. 子批次验证门

子分支只有在以下证据完整时才能从 `in-progress` 进入 `verified`：

- 子 Plan 的所有任务完成并有任务级提交。
- 相关 Unit、E2E、视觉、性能、inventory 和 build 门按子 Plan 通过。
- Home 和 Infinite Canvas 必要回归通过。
- route 状态符合该批次批准范围。
- Verification 文档记录真实命令、数量、视觉基线和风险。
- 没有越界实现后续批次。
- implementation worktree 干净。
- `CLAUDE.md` 与 `AGENTS.md` 哈希一致。

Checkbox 只能帮助阅读；没有上述证据时不得推进。

## 15. 自动集成权限

用户已授权 Monitor 对 `S4-B3` 至 `S4-B6` 执行以下操作：

- 将已 `verified` 的子分支合并到 `feature/works-portfolio`。
- 使用非快进 merge commit 保留批次边界。
- 合并后运行完整阶段四集成回归。
- 回归通过后记录 merge commit，并将状态设为 `integrated`。

不授权：

- 自动合并到 `main`。
- force push。
- rebase 或重写已有公共历史。
- 使用 reset、checkout 覆盖或 clean 清理用户工作。
- 自动删除分支或 worktree。
- 在冲突时猜测解决方案。

如果发生 merge conflict，Monitor 应中止合并、恢复到合并前状态、记录阻塞证据并停止等待用户处理。

## 16. 合并后回归门

合并到 `feature/works-portfolio` 后至少运行：

```text
portfolio inventory check
full Unit
full non-performance E2E
Canvas performance
full visual regression
production build
rules hash check
scope audit
```

子分支已经通过验收不能替代合并后的检查。

如果合并后回归失败：

- 单元保持 `verified`，不得标记 `integrated`。
- 不启动下一批。
- 保留失败输出和 merge commit 状态，等待在集成分支上修复或按用户指示处理。

## 17. 严格禁止并行

Monitor 每轮必须验证：

- Registry 中最多一个 `in-progress`。
- 不存在一个 `verified` 单元尚未集成时另一个单元已经开始。
- 新 implementation branch 必须从最新集成分支创建。
- 不为后续单元提前编写产品代码或测试。

允许提前做的只有独立规划文档；即使多个未来 Spec／Plan 已经存在，产品实施仍严格串行。

## 18. 第二批特殊处理

`S4-B2` 在 Monitor 建立前已经由独立 Session 开始，因此：

- 状态为 `external-in-progress`。
- Monitor 记录分支和最后观察提交，但不接管实现。
- Monitor 不自动为第二批创建提交、修复测试或执行合并。
- 只有当 `feature/works-portfolio` 已经包含第二批完成提交、Verification 和规则更新后，Monitor 才把它登记为 `integrated`。
- 第二批未集成时，第三批只能保持 `planned`、`spec-approved`、`plan-approved` 或 `blocked-by-dependency`，不能 `in-progress`。

## 19. 失败与停止策略

以下任一情况必须停止，不得选择后续单元：

- 依赖未集成。
- Spec 或 Plan 未获批准。
- freshness check 失败。
- worktree 脏且改动来源不明。
- merge conflict。
- Verification 缺失或与命令输出不一致。
- 全量测试、视觉、性能、inventory 或 build 失败。
- route inventory 出现未归属的新页面。
- 发现越界实现。
- 规则镜像不一致。
- 需要自动合并到 `main`。

Monitor 可以修复当前子批次自身造成的失败，但不能借此扩大范围。

## 20. Monitor 更新规则

Execution Monitor Plan 是阶段四执行状态的权威账本。

每次状态变化都必须：

1. 更新 Registry 行。
2. 更新 `Current Cursor`。
3. 更新 `Next Action`。
4. 追加一条带日期、状态、证据提交和结果的事件记录。
5. 运行 Markdown 自检和 `git diff --check`。
6. 提交文档更新。

禁止仅修改 checkbox 而不更新证据字段。

## 21. 阶段四终止条件

只有以下条件全部满足，Monitor 才进入 `stage-four-complete`：

- `S4-B1` 至 `S4-B6` 全部为 `integrated` 或历史 `reference` 且证据完整。
- route inventory 中所有 route 为 `implemented + matched`。
- SEO、OG、错误降级、响应式和完整视觉矩阵通过。
- Home、Infinite Canvas 和 Works 全量回归通过。
- 阶段四最终 Verification 已集成。
- `feature/works-portfolio` 工作区干净。
- `CLAUDE.md` 与 `AGENTS.md` 哈希一致。

进入终止状态后：

- 停止自动执行。
- 不规划或开始阶段五。
- 不合并到 `main`。
- 向用户汇报阶段四最终提交、测试、视觉和剩余风险。

## 22. 验收标准

- 八个执行单元及严格顺序无歧义。
- Monitor 可以在未来子 Spec／Plan 尚未创建时成立。
- `planned` 与 `plan-approved` 的执行权限清晰区分。
- 第二批外部执行边界清晰。
- 自动集成权限只覆盖阶段四集成分支。
- 没有自动进入阶段五或合并 `main` 的路径。
- 没有仅凭 checkbox 判断完成的路径。
- 任一失败、冲突、过期计划或证据缺失都会停止推进。
- Roadmap 只维护逻辑、依赖、状态和证据，不复制子 Plan 实现细节。
