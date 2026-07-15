# Stage Four Execution Monitor Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` for each approved child Plan. This Monitor is a reusable orchestration plan; its cycle steps use checkbox (`- [ ]`) syntax and must be evaluated again before every state transition.

**Goal:** Maintain an evidence-backed, strictly sequential Stage 4 execution queue, automatically integrating verified batches `S4-B3` through `S4-B6` into `feature/works-portfolio` without entering Stage 5 or merging `main`.

**Architecture:** This living Markdown registry stores child-document approvals, dependencies, branch evidence, verification evidence, merge commits, and the current cursor. It never duplicates child implementation steps: when a row is eligible, the Monitor delegates execution to that row's independently approved Plan, verifies its evidence, performs a non-fast-forward integration merge, runs the post-merge gate, and only then advances the cursor.

**Tech Stack:** Markdown, Git worktrees and branches, PowerShell, npm, Vitest, Playwright, Playwright screenshot assertions.

## Global Constraints

- The authoritative product scope remains `docs/superpowers/specs/2026-07-14-stage-four-portfolio-design.md`.
- The execution protocol remains `docs/superpowers/specs/2026-07-14-stage-four-execution-roadmap-design.md`.
- Stage 4 integration branch is `feature/works-portfolio` in `E:\Projects\design-website\.worktrees\works-portfolio`.
- `S4-B1` is historical reference; `S4-B2` is an externally running prerequisite and is not controlled by this Monitor.
- Automated child implementation begins at `S4-B3` only after `S4-B2` is integrated.
- At most one registry row may be `in-progress`; a `verified` row must be integrated before another row starts.
- Missing future Spec or Plan files are registered as `not-created`; such rows remain `planned` and are not executable.
- A child Spec and Plan require explicit user approval before the row may become `plan-approved`.
- Use Inline Execution for child Plans unless the user explicitly changes the execution method.
- Every child implementation uses TDD, task-level commits, related test runs, diff review, full verification, and a Verification document.
- Verified managed child branches may be merged automatically into `feature/works-portfolio` with a non-fast-forward merge commit.
- Never automatically merge into `main`, force push, rewrite history, delete branches or worktrees, or clean unrelated changes.
- Merge conflicts stop the Monitor. Abort the merge and request user direction; do not guess at conflict resolution.
- Do not create or implement Stage 5 Router, iframe integration, unified-token, personalization, or other Stage 5 work.
- Do not modify or stage the root worktree's untracked Master Plan.
- `CLAUDE.md` is authoritative; `AGENTS.md` is regenerated only through `scripts/sync-agent-rules.ps1` when a child Plan changes rules.

---

## Monitor Status

```text
monitorState: stage-four-complete
currentCursor: complete
currentManagedUnit: none
nextManagedUnit: none
integrationBranch: feature/works-portfolio
integrationWorktree: E:\Projects\design-website\.worktrees\works-portfolio
stageFiveRegistered: false
autoMergeMain: false
```

## Strict Queue

```text
S4-B1 → S4-B2 → S4-B3 → S4-B4 → S4-B5A → S4-B5B → S4-B5C → S4-B6 → stage-four-complete
```

## Registry Summary

| Order | ID | Depends on | Status | Child Spec | Child Plan | Implementation branch | Verification | Next action |
|---:|---|---|---|---|---|---|---|---|
| 1 | `S4-B1` | none | `reference` | approved | approved | `feature/works-portfolio-foundation` | recorded | preserve as reference |
| 2 | `S4-B2` | `S4-B1` | `integrated` | approved | approved | `feature/portfolio-content-foundation` | recorded | preserve completed evidence |
| 3 | `S4-B3` | `S4-B2` | `integrated` | approved | approved | `feature/portfolio-articles` | recorded | preserve evidence and evaluate S4-B4 |
| 4 | `S4-B4` | `S4-B3` | `integrated` | approved | approved | `feature/portfolio-dashboards` | recorded | preserve evidence and evaluate S4-B5A |
| 5 | `S4-B5A` | `S4-B4` | `integrated` | approved | approved | `feature/portfolio-knowledge-network` | recorded | preserve evidence and evaluate S4-B5B |
| 6 | `S4-B5B` | `S4-B5A` | `integrated` | approved | approved | `feature/portfolio-design-showcase` | recorded | preserve evidence and evaluate S4-B5C |
| 7 | `S4-B5C` | `S4-B5B` | `integrated` | approved | approved | `feature/portfolio-history` | recorded | preserve completed evidence and evaluate S4-B6 |
| 8 | `S4-B6` | `S4-B5C` | `integrated` | approved | approved | `feature/portfolio-finalization` | recorded | preserve complete Stage 4 evidence; do not start Stage 5 |

## Detailed Registry

### S4-B1 — Route Inventory + Works Foundation

```text
status: reference
dependsOn: none
specPath: docs/superpowers/specs/2026-07-14-works-portfolio-first-batch-design.md
specCommit: fd2a207
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-works-portfolio-first-batch.md
planCommit: 60b13be
planApproval: approved
implementationBranch: feature/works-portfolio-foundation
implementationWorktree: E:\Projects\design-website\.worktrees\works-portfolio-foundation
baseCommit: 60b13be
lastObservedCommit: 284d77a
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-works-portfolio-first-batch-verification.md
verificationCommit: 284d77a
mergeCommit: 284d77a
postMergeGate: passed
nextAction: preserve as historical reference
```

`S4-B1` predates this Monitor. `mergeCommit` records the accepted integration state rather than requiring a newly created merge commit.

### S4-B2 — Static Content Foundation

```text
status: integrated
dependsOn: S4-B1
specPath: docs/superpowers/specs/2026-07-14-portfolio-content-foundation-design.md
specCommit: 519937a
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-content-foundation.md
planCommit: c9eae87
planApproval: approved
implementationBranch: feature/portfolio-content-foundation
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-content-foundation
baseCommit: c9eae87
lastObservedCommit: dcd59d6
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md
verificationCommit: dcd59d6
mergeCommit: b0e9c2a
postMergeGate: passed — inventory; 22 files / 141 Unit; 140 E2E + 1 Canvas performance; 43 visual; four-entry build
nextAction: preserve completed evidence and unblock S4-B3 planning
```

The Monitor did not take ownership of the external implementation branch. The completed Verification commit `dcd59d6` entered `feature/works-portfolio` through merge commit `b0e9c2a`; the Monitor independently re-ran the post-merge inventory, Unit, E2E, Canvas performance, visual, build, and rule gates before recording integration.

Post-merge E2E note: the first parallel run produced one pre-existing sticker Resize constraint failure at 139/140. The isolated case then passed, and a complete unchanged-code rerun passed 140/140 plus the Canvas performance test. No product or test file was modified during reconciliation.

### S4-B3 — All Article Pages

```text
status: integrated
dependsOn: S4-B2
scopeSummary: implement every remaining article route from the current inventory using the approved content foundation; each route reaches implemented + matched
specPath: docs/superpowers/specs/2026-07-14-portfolio-articles-design.md
specCommit: ec28a2f
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-articles.md
planCommit: 85123d8
planApproval: approved
implementationBranch: feature/portfolio-articles
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-articles
baseCommit: 8c326c8
lastObservedCommit: 6a0f29e
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md
verificationCommit: 6a0f29e
mergeCommit: 60bf608
postMergeGate: passed — inventory; 22 files / 145 Unit; 166 E2E + 1 Canvas performance; 63 visual; eight-entry build; rules and scope passed
nextAction: preserve evidence and evaluate S4-B4
```

Expected document slugs when this row becomes current:

```text
docs/superpowers/specs/2026-07-14-portfolio-articles-design.md
docs/superpowers/plans/2026-07-14-portfolio-articles.md
docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md
```

### S4-B4 — App / Dashboard Pages

```text
status: integrated
dependsOn: S4-B3
scopeSummary: implement dashboard and tool-demo routes with their approved tabs, filters, expansion, view switching, mobile rearrangement, and visual acceptance
specPath: docs/superpowers/specs/2026-07-14-portfolio-dashboards-design.md
specCommit: 2cad791
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-dashboards.md
planCommit: e5b42df
planApproval: approved
implementationBranch: feature/portfolio-dashboards
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-dashboards
baseCommit: 6e7732edc4672d7bd6bcb27d011c6c93b9089a75
lastObservedCommit: b300ccd98744962c21b0d37323fc6889f69c7906
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md
verificationCommit: b300ccd98744962c21b0d37323fc6889f69c7906
mergeCommit: 07af8229621bcb027a2cb9d15aec0f75f686a89f
postMergeGate: passed — inventory; 25 files / 167 Unit; 189 E2E + 1 Canvas performance at 8109.4ms with childList 0 and long task 0ms; 78 visual; eleven-entry build; rules, scope, diff, ancestry, visual review, and clean gates passed
nextAction: preserve evidence and evaluate S4-B5A
```

Expected document slugs:

```text
docs/superpowers/specs/2026-07-14-portfolio-dashboards-design.md
docs/superpowers/plans/2026-07-14-portfolio-dashboards.md
docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md
```

### S4-B5A — Knowledge Network

```text
status: integrated
dependsOn: S4-B4
scopeSummary: implement the registered knowledge-network route with DOM + SVG nodes and edges, selection, category filtering, basic pan or drag, and a mobile alternative view
specPath: docs/superpowers/specs/2026-07-14-portfolio-knowledge-network-design.md
specCommit: 490fc6a
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-knowledge-network.md
planCommit: 14bda3b
planApproval: approved
implementationBranch: feature/portfolio-knowledge-network
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-knowledge-network
baseCommit: f4ed2beba0a42e31d39dc648aa6f7e518fe1ea6f
lastObservedCommit: 2659007a12e9eed74ed3ae7dbb187fc57d633965
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md
verificationCommit: 2659007a12e9eed74ed3ae7dbb187fc57d633965
mergeCommit: d52b65ddfd8ff6784bf6e12c1b776a8203f5d5e6
postMergeGate: passed — inventory; 28 files / 186 Unit; 206 E2E + 1 Canvas performance at 8498.6ms with childList 0 and long task 0ms; 84 visual; twelve-entry build; rules, scope, ancestry, visual review, diff, and clean gates passed
nextAction: preserve evidence and evaluate S4-B5B
```

Expected document slugs:

```text
docs/superpowers/specs/2026-07-14-portfolio-knowledge-network-design.md
docs/superpowers/plans/2026-07-14-portfolio-knowledge-network.md
docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md
```

### S4-B5B — Design System Showcase

```text
status: integrated
dependsOn: S4-B5A
scopeSummary: implement the design-system route group, component preview, ReadMe cards, design story, approved switches, responsive behavior, and per-demo visual baselines
specPath: docs/superpowers/specs/2026-07-14-portfolio-design-showcase-design.md
specCommit: 28de0590f8d8c12645a95554829d13f66b005db8
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-design-showcase.md
planCommit: 506de2bf3a275718023f60da1ce7b03f3ec7c54d
planApproval: approved
implementationBranch: feature/portfolio-design-showcase
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-design-showcase
baseCommit: 4461ed1b596f8a28249bb8953b26bc7b5dc90c3b
lastObservedCommit: 318620e267fa55ff77f1ee744520ce0628d7e820
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md
verificationCommit: 318620e267fa55ff77f1ee744520ce0628d7e820
mergeCommit: 9c9b1ca23860a6291df9341b5b6eb1e32f5a7f13
postMergeGate: passed — inventory; 31 files / 202 Unit; 238 E2E + 1 Canvas performance at 8172.8ms with childList 0 and long task 0ms; 102 visual; sixteen-entry build; rules, scope, ancestry, visual review, diff, and clean gates passed
nextAction: preserve evidence and evaluate S4-B5C
```

Expected document slugs:

```text
docs/superpowers/specs/2026-07-14-portfolio-design-showcase-design.md
docs/superpowers/plans/2026-07-14-portfolio-design-showcase.md
docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md
```

### S4-B5C — History / Hero Experiments

```text
status: integrated
dependsOn: S4-B5B
scopeSummary: implement both historical interface routes and the Hero playground with isolated CSS, approved variant switching, responsive behavior, nine new History baselines, and the two required Works baseline refreshes
specPath: docs/superpowers/specs/2026-07-14-portfolio-history-design.md
specCommit: dd989e7a59b6293a12c2ae2aae5e1629c9e61f86
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-history.md
planCommit: 22eb0ab9596fbc00aad018f43ce99b9dc1bf2fa3
planApproval: approved
implementationBranch: feature/portfolio-history
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-history
baseCommit: abc783d40728d43ff1c25a3fe9ba335351d5478f
lastObservedCommit: 690cb3c074e3cb5a782e274642c36779240a5c93
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-history-verification.md
verificationCommit: 690cb3c074e3cb5a782e274642c36779240a5c93
mergeCommit: d1f44815077c40007b985e4b089df720f9c78ce0
postMergeGate: passed — inventory; 32 files / 211 Unit; 261 E2E; Canvas performance 8592.8ms with childList 0 and long task 0ms; 111 visual; nineteen-entry build; rules, scope, ancestry, visual review, diff, and clean gates passed
nextAction: preserve completed evidence and evaluate S4-B6
```

Expected document slugs:

```text
docs/superpowers/specs/2026-07-14-portfolio-history-design.md
docs/superpowers/plans/2026-07-14-portfolio-history.md
docs/superpowers/plans/2026-07-14-portfolio-history-verification.md
```

### S4-B6 — Stage Four Finalization

```text
status: integrated
dependsOn: S4-B5C
scopeSummary: audit the final 19-entry contract, close approved route and return-navigation wiring, complete SEO and OG metadata, verify the 38-item core visual matrix, and pass the final Stage 4 gate
specPath: docs/superpowers/specs/2026-07-14-portfolio-finalization-design.md
specCommit: 9db21d738e9fa7f4a131e27fcec57b909cb3dd1d
specApproval: approved
planPath: docs/superpowers/plans/2026-07-14-portfolio-finalization.md
planCommit: c2ad1d6e554c1732094e4fb1281edb6e2f8ec74e
planApproval: approved
implementationBranch: feature/portfolio-finalization
implementationWorktree: E:\Projects\design-website\.worktrees\portfolio-finalization
baseCommit: 87fdd1c6cec0d138204615335a4f86c4940a83d3
lastObservedCommit: 258574dc74bedc599893e61abdfaa670adbd7250
integrationBranch: feature/works-portfolio
verificationPath: docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md
verificationCommit: 258574dc74bedc599893e61abdfaa670adbd7250
mergeCommit: d61fa09b1dab2af3f481c88834e25756cf1beff6
postMergeGate: passed — inventory, 19-entry audit, and 38-baseline matrix; 33 files / 218 Unit; 280 E2E; Canvas performance 9083.8ms with childList 0 and long task 54.0ms; 112 visual; nineteen-entry build; final closure rerun passed 33 files / 218 Unit, 280 E2E, Canvas performance 8669.9ms with childList 0 and long task 0ms, 112 visual, and nineteen-entry build; integration rule hash 2765CF48DA112441F588C8FC0E74BCA2736C848D024FDA933858E1DDAB03C1B1
nextAction: preserve complete Stage 4 evidence; do not register or begin Stage 5 without separately approved documents
```

Expected document slugs:

```text
docs/superpowers/specs/2026-07-14-portfolio-finalization-design.md
docs/superpowers/plans/2026-07-14-portfolio-finalization.md
docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md
```

---

## Managed Unit Command Map

Before Tasks 3–7, load the current managed unit from the first `currentCursor` line in this Monitor:

```powershell
$monitorPath = 'docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md'
$currentCursor = (((Get-Content $monitorPath | Select-String '^currentCursor:' | Select-Object -First 1).Line -split ':', 2)[1]).Trim()
$managedUnits = @{
  'S4-B3' = @{
    slug = 's4-b3'
    next = 'S4-B4'
    branch = 'feature/portfolio-articles'
    worktree = 'E:\Projects\design-website\.worktrees\portfolio-articles'
    spec = 'docs/superpowers/specs/2026-07-14-portfolio-articles-design.md'
    plan = 'docs/superpowers/plans/2026-07-14-portfolio-articles.md'
    verification = 'docs/superpowers/plans/2026-07-14-portfolio-articles-verification.md'
  }
  'S4-B4' = @{
    slug = 's4-b4'
    next = 'S4-B5A'
    branch = 'feature/portfolio-dashboards'
    worktree = 'E:\Projects\design-website\.worktrees\portfolio-dashboards'
    spec = 'docs/superpowers/specs/2026-07-14-portfolio-dashboards-design.md'
    plan = 'docs/superpowers/plans/2026-07-14-portfolio-dashboards.md'
    verification = 'docs/superpowers/plans/2026-07-14-portfolio-dashboards-verification.md'
  }
  'S4-B5A' = @{
    slug = 's4-b5a'
    next = 'S4-B5B'
    branch = 'feature/portfolio-knowledge-network'
    worktree = 'E:\Projects\design-website\.worktrees\portfolio-knowledge-network'
    spec = 'docs/superpowers/specs/2026-07-14-portfolio-knowledge-network-design.md'
    plan = 'docs/superpowers/plans/2026-07-14-portfolio-knowledge-network.md'
    verification = 'docs/superpowers/plans/2026-07-14-portfolio-knowledge-network-verification.md'
  }
  'S4-B5B' = @{
    slug = 's4-b5b'
    next = 'S4-B5C'
    branch = 'feature/portfolio-design-showcase'
    worktree = 'E:\Projects\design-website\.worktrees\portfolio-design-showcase'
    spec = 'docs/superpowers/specs/2026-07-14-portfolio-design-showcase-design.md'
    plan = 'docs/superpowers/plans/2026-07-14-portfolio-design-showcase.md'
    verification = 'docs/superpowers/plans/2026-07-14-portfolio-design-showcase-verification.md'
  }
  'S4-B5C' = @{
    slug = 's4-b5c'
    next = 'S4-B6'
    branch = 'feature/portfolio-history'
    worktree = 'E:\Projects\design-website\.worktrees\portfolio-history'
    spec = 'docs/superpowers/specs/2026-07-14-portfolio-history-design.md'
    plan = 'docs/superpowers/plans/2026-07-14-portfolio-history.md'
    verification = 'docs/superpowers/plans/2026-07-14-portfolio-history-verification.md'
  }
  'S4-B6' = @{
    slug = 's4-b6'
    next = 'none'
    branch = 'feature/portfolio-finalization'
    worktree = 'E:\Projects\design-website\.worktrees\portfolio-finalization'
    spec = 'docs/superpowers/specs/2026-07-14-portfolio-finalization-design.md'
    plan = 'docs/superpowers/plans/2026-07-14-portfolio-finalization.md'
    verification = 'docs/superpowers/plans/2026-07-14-portfolio-finalization-verification.md'
  }
}
$unit = $managedUnits[$currentCursor]
if (-not $unit) { throw "Current cursor $currentCursor is not a managed execution unit" }
```

The map is authoritative for command values. Registry details and this map must be updated together if an approved child document uses a different filename.

---

## Reusable Monitor Cycle

Run this cycle from the top whenever the Goal continues or a user asks the Monitor to advance.

### Task 1: Audit the monitor and repository state

**Files:**

- Read: `CLAUDE.md`
- Read: `AGENTS.md`
- Read: `docs/superpowers/specs/2026-07-14-stage-four-portfolio-design.md`
- Read: `docs/superpowers/specs/2026-07-14-stage-four-execution-roadmap-design.md`
- Read/Modify only when state changes: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`

**Interfaces:**

- Consumes the current Git graph, registry, child document paths, and worktree states.
- Produces one evidence-backed current cursor and one permitted next action.

- [ ] **Step 1: Verify the integration worktree and rules**

Run from `E:\Projects\design-website\.worktrees\works-portfolio`:

```powershell
git status --short --branch
git log -8 --oneline --decorate
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Expected: the integration worktree is clean before any orchestration mutation and rules match. If it is dirty, identify ownership and stop rather than cleaning it.

- [ ] **Step 2: Inspect all worktrees without modifying them**

```powershell
git worktree list --porcelain
```

Confirm that no registry row other than the declared current row is actively implementing Stage 4 product scope. Historical worktrees may remain present and must not be deleted.

- [ ] **Step 3: Check registry invariants**

Read the Registry Summary and Detailed Registry, then verify:

```text
at most one in-progress row
no verified row is bypassed
currentCursor is the first non-integrated prerequisite or managed unit
nextManagedUnit is the first Monitor-managed unit after the cursor
no Stage 5 row exists
autoMergeMain remains false
```

If an invariant fails, repair only the Monitor document from existing evidence, run `git diff --check`, commit the correction, and stop the cycle for review.

### Task 2: Reconcile the external S4-B2 prerequisite

**Files:**

- Observe only: `E:\Projects\design-website\.worktrees\portfolio-content-foundation`
- Modify only after external evidence is integrated: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`

**Interfaces:**

- Consumes the external branch head, expected Verification path, integration ancestry, and rule state.
- Produces either an unchanged waiting state or an evidence-backed `S4-B2: integrated` registry update.

If the Detailed Registry already records `S4-B2` as `integrated` with a passing post-merge gate, skip this task and continue to Task 3.

- [ ] **Step 1: Observe the external branch**

```powershell
git -C "E:\Projects\design-website\.worktrees\portfolio-content-foundation" status --short --branch
git -C "E:\Projects\design-website\.worktrees\portfolio-content-foundation" log -8 --oneline --decorate
```

Update `lastObservedCommit` only when recording a material state change. Do not commit no-op polling updates.

- [ ] **Step 2: Check for final external evidence**

```powershell
$verification = 'docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md'
git -C "E:\Projects\design-website\.worktrees\portfolio-content-foundation" cat-file -e "HEAD:$verification"
```

Expected while the batch is unfinished: the command reports that the path does not exist. This is a waiting condition, not permission to create the file in the external branch.

- [ ] **Step 3: Confirm actual integration**

Only after the external Session reports completion, run from the integration worktree:

```powershell
$verification = 'docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md'
$verificationCommit = (git log -1 --format=%H feature/portfolio-content-foundation -- $verification).Trim()
if (-not $verificationCommit) { throw 'S4-B2 verification commit is missing' }
git merge-base --is-ancestor $verificationCommit feature/works-portfolio
if ($LASTEXITCODE -ne 0) { throw 'S4-B2 verification is not integrated into feature/works-portfolio' }
git cat-file -e "feature/works-portfolio:docs/superpowers/plans/2026-07-14-portfolio-content-foundation-verification.md"
```

Also confirm the integration branch contains the second-batch rule update and its full gate results.

- [ ] **Step 4: Record S4-B2 integration**

When and only when Step 3 passes:

```text
S4-B2 status: integrated
verificationCommit: exact commit containing the external Verification
mergeCommit: exact integration commit or accepted integrated child head
postMergeGate: passed
monitorState: planning-next-child
currentCursor: S4-B3
currentManagedUnit: none
nextManagedUnit: S4-B3
```

Append an event record, then commit from the integration worktree:

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: register stage four content foundation integration"
```

If Step 3 does not pass, keep the Monitor waiting and end the cycle.

### Task 3: Create and approve the current child documents

**Files:**

- Create only for the current row: its registered child Spec and Plan
- Modify: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`

**Interfaces:**

- Consumes the current integration code, inventory, parent Stage 4 spec, predecessor Verification, and the current row scope.
- Produces an approved child Spec commit and approved executable Plan commit registered in the current row.

- [ ] **Step 1: Confirm this is the only eligible row**

The row must be the first non-integrated Monitor-managed unit and its dependency must be `integrated`. If another row is `in-progress` or `verified`, stop.

- [ ] **Step 2: Create the child Spec through brainstorming**

Read the live code and evidence, present the design, obtain user approval, write the exact registered Spec path, self-review it, and commit it.

After approval, update the registry:

```text
specPath: exact committed path
specCommit: exact commit
specApproval: approved
status: spec-approved
nextAction: write and approve the child executable Plan
```

Commit the Monitor update separately:

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: register $($unit.slug) design approval"
```

- [ ] **Step 3: Create the child Plan through writing-plans**

Use the approved Spec and current codebase to write a complete TDD Plan with exact files, interfaces, commands, expected results, task-level commits, full gate, and scope audit. Obtain explicit user approval before changing Monitor status.

After approval, update:

```text
planPath: exact committed path
planCommit: exact commit
planApproval: approved
status: plan-approved
nextAction: run freshness and launch gate
```

Commit the Monitor update:

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: register $($unit.slug) execution approval"
```

If the user has not approved either document, stop. The Goal may resume after approval but may not self-approve.

### Task 4: Run freshness checks and launch one child

**Files:**

- Read: current child Spec and Plan
- Modify: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`
- Create: the current row's registered implementation worktree and branch

**Interfaces:**

- Consumes an approved child Plan and the latest integration branch.
- Produces exactly one `in-progress` row and one implementation worktree based on the latest Monitor commit.

- [ ] **Step 1: Check ancestry and live contracts**

From the integration worktree:

```powershell
git status --short --branch
git rev-parse HEAD
npm.cmd run portfolio:inventory:check
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
```

Read the current route inventory, child Plan file list, Vite inputs, package scripts, and predecessor Verification. If material assumptions differ, set the row to `needs-refresh`, update `nextAction`, commit the Monitor change, and stop.

- [ ] **Step 2: Verify no parallel managed work**

Confirm no other row is `in-progress` or `verified`. Confirm the target branch is not checked out elsewhere:

```powershell
git worktree list --porcelain
```

If the target path or branch already exists, inspect it. Continue only if it is the intended clean worktree at the correct base; do not delete or recreate it automatically.

- [ ] **Step 3: Record launch state before branching**

Update the current row:

```text
status: in-progress
baseCommit: current feature/works-portfolio HEAD
lastObservedCommit: same base commit
nextAction: execute the approved child Plan with Inline Execution
```

Update Monitor Status:

```text
monitorState: executing-child
currentCursor: $currentCursor
currentManagedUnit: $currentCursor
nextManagedUnit: $unit.next
```

Resolve the variables through the Managed Unit Command Map and write their literal registry values into Monitor Status; never store the PowerShell variable names in the document.

Commit:

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: launch $($unit.slug) execution"
```

- [ ] **Step 4: Create the implementation branch and worktree**

Use the command-map branch and worktree:

```powershell
git worktree add $unit.worktree -b $unit.branch feature/works-portfolio
```

Expected: the child starts from the Monitor launch commit and its worktree is clean.

### Task 5: Execute the approved child Plan

**Files:**

- Defined exclusively by the registered child Plan

**Interfaces:**

- Consumes the child Spec, child Plan, latest integrated base, and Monitor scope constraints.
- Produces task-level commits, tests, visual baselines, route-state changes, and a final Verification document.

- [ ] **Step 1: Run Inline Execution**

Use `superpowers:executing-plans`. Execute the child Plan in order. Do not copy child tasks into this Monitor or start work from any later row.

- [ ] **Step 2: Enforce child task gates**

For every child task:

```text
failing test
minimum implementation
related tests pass
git diff --check
scope review
task-level commit
```

- [ ] **Step 3: Finish the child full gate**

Run every command required by the child Plan, including its full Unit, E2E, visual, performance, inventory, build, rules, and scope checks. Write and commit the exact Verification document specified by that Plan.

- [ ] **Step 4: Confirm the child worktree is clean**

```powershell
git status --short --branch
```

Expected: clean child worktree at the final verification commit. If not clean, stop and resolve only changes owned by the child Plan.

### Task 6: Register verified child evidence

**Files:**

- Read: child Verification and Git history
- Modify: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`

**Interfaces:**

- Consumes a clean completed child branch with committed Verification.
- Produces a `verified` Monitor row; it does not yet unlock the next row.

- [ ] **Step 1: Inspect child evidence from the integration worktree**

```powershell
$child = (git rev-parse $unit.branch).Trim()
git log -12 --oneline --decorate $unit.branch
git status --short --branch
git cat-file -e "${child}:$($unit.verification)"
```

Replace the registered values exactly. Read the Verification and confirm its commands, counts, visual review, build result, rule hash, and scope audit match the child Plan.

- [ ] **Step 2: Update the row to verified**

Record:

```text
status: verified
lastObservedCommit: child final commit
verificationPath: exact path
verificationCommit: exact child commit containing Verification
mergeCommit: not-recorded
postMergeGate: not-run
nextAction: merge verified child into feature/works-portfolio and run post-merge gate
```

Keep `currentManagedUnit` on the verified row. Do not advance `currentCursor`.

- [ ] **Step 3: Commit the evidence registration**

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: register $($unit.slug) verification"
```

### Task 7: Auto-integrate the verified child

**Files:**

- Merge: registered child branch into `feature/works-portfolio`
- Modify after successful gates: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`

**Interfaces:**

- Consumes one `verified` row and clean integration／child worktrees.
- Produces a non-fast-forward merge commit, full post-merge evidence, and an `integrated` row.

- [ ] **Step 1: Recheck both worktrees**

```powershell
git status --short --branch
git -C $unit.worktree status --short --branch
```

Both must be clean. Confirm the integration worktree is on `feature/works-portfolio` and the child path matches the verified row.

- [ ] **Step 2: Merge with an explicit batch boundary**

First determine whether a previous attempt already merged this verified child:

```powershell
$child = (git rev-parse $unit.branch).Trim()
git merge-base --is-ancestor $child feature/works-portfolio
$alreadyMerged = $LASTEXITCODE -eq 0
```

If `$alreadyMerged` is true, do not create another merge commit. Preserve the recorded `mergeCommit` and continue directly to the post-merge gate.

Otherwise merge:

```powershell
git merge --no-ff $unit.branch -m "merge: integrate $($unit.slug)"
$mergeCommit = (git rev-parse HEAD).Trim()
```

If Git reports a conflict:

```powershell
git merge --abort
```

Then update the Monitor `nextAction` to describe the conflict, commit that evidence if the integration worktree is clean, and stop for user direction.

- [ ] **Step 3: Run the full post-merge gate**

Run from `feature/works-portfolio`:

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
$claude = (Get-FileHash CLAUDE.md -Algorithm SHA256).Hash
$agents = (Get-FileHash AGENTS.md -Algorithm SHA256).Hash
if ($claude -ne $agents) { throw 'CLAUDE.md and AGENTS.md differ' }
git diff --check
git status --short
```

Also run the child Plan's explicit scope audit and inspect any visual baselines changed by the merge.

If any command fails, keep the row `verified`, record the exact merge commit, set `postMergeGate: failed`, record the failing command, commit that Monitor evidence, and do not start the next row. A later cycle may rerun the gate after an in-scope integration fix; it must not create a second merge commit for the same child.

- [ ] **Step 4: Mark the row integrated**

After the full gate passes, record:

```text
status: integrated
mergeCommit: exact non-fast-forward merge commit
postMergeGate: passed
nextAction: preserve evidence and evaluate the next queue row
```

Append an event record with exact test results and commit evidence.

- [ ] **Step 5: Advance the cursor and commit**

For `S4-B3` through `S4-B5C`:

```text
monitorState: planning-next-child
currentCursor: $unit.next
currentManagedUnit: none
nextManagedUnit: $unit.next
```

Resolve `$unit.next` and write the literal successor ID into Monitor Status.

For `S4-B6`, use the stage-completion task below.

Commit:

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: advance stage four monitor past $($unit.slug)"
```

Return to Task 1. If the next row has no approved documents, Task 3 is the only permitted next action.

### Task 8: Close Stage 4 after S4-B6

**Files:**

- Read: final Stage 4 Verification, inventory, rules, Git history
- Modify: `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`

**Interfaces:**

- Consumes an integrated `S4-B6` and the complete evidence chain.
- Produces the terminal Monitor state `stage-four-complete`.

- [ ] **Step 1: Verify every row and route**

Confirm:

```text
S4-B1 reference evidence exists
S4-B2 through S4-B6 are integrated
every inventory route is implemented + matched
every registered Verification exists
every managed row has mergeCommit and postMergeGate passed
feature/works-portfolio is clean
rules match
```

- [ ] **Step 2: Run the final Stage 4 gate again**

```powershell
npm.cmd run portfolio:inventory:check
npm.cmd test
npm.cmd run test:e2e
npm.cmd run test:visual
npm.cmd run build
git diff --check
git status --short --branch
```

Read the finalization Verification and confirm SEO, OG, route coverage, desktop/mobile matrix, Home regression, Canvas performance, and error/overflow gates are recorded.

- [ ] **Step 3: Set the terminal state**

Update:

```text
monitorState: stage-four-complete
currentCursor: complete
currentManagedUnit: none
nextManagedUnit: none
stageFiveRegistered: false
autoMergeMain: false
```

Set `S4-B6` to `integrated`, preserve its exact evidence, and append the final event.

- [ ] **Step 4: Commit and stop**

```powershell
git diff --check
git add docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md
git commit -m "docs: mark stage four execution complete"
git status --short --branch
```

Report the final integration commit, complete test and visual results, and remaining risks. Do not create Stage 5 documents, merge `main`, or continue product work.

---

## Event Log

| Date | Unit | Transition | Evidence | Result |
|---|---|---|---|---|
| 2026-07-14 | `S4-B1` | historical → `reference` | first-batch Spec, Plan, Verification, accepted commit `284d77a` | registered as completed reference |
| 2026-07-14 | `S4-B2` | approved → `external-in-progress` | Spec `519937a`, Plan `c9eae87`, observed implementation head `e3c5f7a` | Monitor waiting for external Verification and integration |
| 2026-07-14 | Stage 4 Monitor | created | Roadmap Design Spec and this Registry | cursor fixed at `S4-B2`; first managed unit is `S4-B3` |
| 2026-07-14 | `S4-B2` | `external-in-progress` → `integrated` | Verification `dcd59d6`, merge `b0e9c2a`; inventory passed; 141 Unit; 140 E2E + 1 performance; 43 visual; build passed | cursor advanced to `S4-B3` planning |
| 2026-07-14 | `S4-B3` | `planned` → `spec-approved` | Article rollout Spec `633e436`, user approval | executable Plan is the only permitted next action |
| 2026-07-14 | `S4-B3` | `spec-approved` → `plan-approved` | Spec `633e436`, executable Plan `cdf234d`, user approval | freshness and child launch gate are the only permitted next actions |
| 2026-07-14 | `S4-B4` | `planned` → `plan-approved` | Dashboard Spec `20d6b91`, executable Plan `88bd2fe`, delegated user approval | remains non-executable until S4-B3 is integrated; then freshness and launch gate apply |
| 2026-07-14 | `S4-B5A` | `planned` → `plan-approved` | Knowledge Network Spec `490fc6a`, executable Plan `b73780b`, user approval | remains non-executable until S4-B4 is integrated; then freshness and launch gate apply |
| 2026-07-14 | `S4-B5B` | `planned` → `plan-approved` | Design Showcase Spec `3c7ceb0`, executable Plan `4ec69a4`, user approval | remains non-executable until S4-B5A is integrated; then freshness and launch gate apply |
| 2026-07-14 | `S4-B5C` | `planned` → `plan-approved` | History/Hero Spec `26c4a17`, executable Plan `f7ae8b5`, user approval | remains non-executable until S4-B5B is integrated; then freshness and launch gate apply |
| 2026-07-14 | `S4-B6` | `planned` → `plan-approved` | Finalization Spec `9db21d7`, executable Plan `c2ad1d6`, user approval | remains non-executable until S4-B5C is integrated; then freshness and launch gate apply |
| 2026-07-14 | `S4-B3` | `plan-approved` → `in-progress` | freshness passed at integration head `8c326c8`; inventory and rule hash passed; no product-code drift since Plan `cdf234d` | launch recorded; Inline Execution is the only permitted next action |
| 2026-07-14 | `S4-B3` | `in-progress` → refreshed `in-progress` | reproduced Architecture 390×844 document overflow of 6px; user approved refreshed Spec `ec28a2f` and Plan `85123d8`; observed child head `9da5b10` | resume Task 10 with the route-agnostic mobile title fix; no cursor advance |
| 2026-07-14 | `S4-B3` | refreshed `in-progress` → `verified` | child Verification `6a0f29e`; inventory passed; 22 files / 145 Unit; final 166 E2E + 1 Canvas performance; 63 visual; eight-entry build; rules hash matched; child worktree clean | Controller audit passed; merge and post-merge gate are the only permitted next actions |
| 2026-07-14 | `S4-B3` | `verified` → `integrated` | merge `60bf608`; post-merge inventory passed; 22 files / 145 Unit; 166 E2E + Canvas performance 8020.4ms; 63 visual; eight-entry build; rules, scope, diff, and clean gates passed | cursor advanced to S4-B4 planning |
| 2026-07-14 | `S4-B4` | `plan-approved` → `needs-refresh` | freshness found B3 actual baseline 22 files / 145 Unit versus approved 144 expectation; other 166 E2E, 1 performance, 63 visual, and eight-entry assumptions matched; refreshed Spec `1a47931` and Plan `ed718f1` | user approval required before launch; no branch or worktree created |
| 2026-07-14 | `S4-B4` | refreshed `needs-refresh` → `plan-approved` | user approved refreshed Spec `1a47931`, refreshed Plan `ed718f1`, and the registered `feature/portfolio-dashboards` isolated worktree flow | freshness and launch gate are the only permitted next actions |
| 2026-07-14 | `S4-B4` | `plan-approved` → `in-progress` | freshness passed at integration head `a42fbb7`; inventory, rule hash, route registry, package scripts, Vite inputs, B3 Verification, branch/worktree absence, and serial-work invariants passed; no product-code drift since refreshed Plan `ed718f1` | launch recorded; create the registered child branch/worktree and execute only S4-B4 |
| 2026-07-14 | `S4-B4` | `in-progress` → `needs-refresh` | child preflight and complete B3 baseline passed: 22 files / 145 Unit, 166 E2E, Canvas performance 8654.5ms with childList 0 and long task 0, 63 visual, eight-entry build; live dual-viewport audit then found Learning System is a 6,359px/7,922px narrative page with 18 headings and zero buttons/links/inputs/tabs, Local Tool Builder is a 7,857px/6,845px narrative page with 21 headings and zero buttons/links/inputs/tabs, while Personal Dashboard remains interactive with 50 buttons, 17 links, and 18 inputs; all routes returned HTTP 200 with zero horizontal overflow | approved three-dashboard premise is materially stale; child stopped before product changes or commits, worktree clean, user direction and refreshed Spec/Plan approval required |
| 2026-07-14 | `S4-B4` | refreshed `needs-refresh` → `plan-approved` | user approved retaining all three local interactive Dashboard／Tool Demo contracts while treating the two narrative public pages only as factual visual and information-structure references; refreshed Spec `2cad791` and Plan `e5b42df` preserve implementation files, interactions, test totals, visual matrix, and excluded scope | rerun freshness and launch gate; reuse only the registered clean child branch/worktree and fast-forward it to the new launch commit |
| 2026-07-14 | `S4-B4` | refreshed `plan-approved` → `in-progress` | freshness passed at integration head `6e7732e`; only refreshed Spec, Plan, and Monitor documents changed since pause; inventory and rule hash passed; existing child head `bfc2643` is an ancestor of the integration branch; child worktree is clean and ignored reference evidence remains untracked; no other managed row is active | launch recorded; fast-forward the registered child branch/worktree and execute only refreshed S4-B4 |
| 2026-07-14 | `S4-B4` | refreshed `in-progress` → `verified` | child Verification `b300ccd`; inventory passed; 25 files / 167 Unit; 189 E2E; final Canvas performance 8706.1ms with childList 0 and long task 98ms; 78 visual; eleven-entry build; rules hash `77F5D71688C7D21C6BFC13BB94C8E8866BA034A22697DEDBE51FD24C25FA1121`; responsive matrix, scope, diff, Monitor-zero-diff, visual review, and child clean gates passed | Controller audit passed; non-fast-forward merge and post-merge gate are the only permitted next actions |
| 2026-07-14 | `S4-B4` | `verified` → `integrated` | non-fast-forward merge `07af822` with second parent `b300ccd`; post-merge inventory passed; 25 files / 167 Unit; 189 E2E; Canvas performance 8109.4ms with childList 0 and long task 0ms; 78 visual; eleven-entry build; integration rule hash `DC34F65A225A8449F28A6B7827F3D8A8B8FDC15D7DBE1B8E503CA1F1A1DC4E5D`; scope, ancestry, visual review, diff, and clean gates passed | cursor advanced to S4-B5A planning |
| 2026-07-14 | `S4-B5A` | `plan-approved` → `in-progress` | freshness passed at integration head `8e0b45c`; B4 Verification and eleven-entry build matched the approved dynamic-baseline contract; the sole network route, local path, Works routeId, package scripts, Vite inputs, inventory, and rule mirror remain valid; no `src/knowledge-network/**`, implementation branch, or target worktree exists; the separate `codex/b5a-planning` worktree is clean and remains untouched; no other managed row is active | launch recorded; Inline Execution of only S4-B5A is permitted |
| 2026-07-14 | `S4-B5A` | `in-progress` → `needs-refresh` | launch gate found the approved Plan compared `git merge-base HEAD feature/works-portfolio` with recorded base `8e0b45c`, but both branches correctly pointed to launch commit `39aff76`; the launch commit's sole parent is the recorded base and its diff contains only the Monitor; refreshed Plan `14bda3b` now validates this literal topology and was self-tested successfully | child stopped before inherited baseline completion, reference audit, product changes, or commits; worktree clean; refreshed Plan approval is required before relaunch |
| 2026-07-15 | `S4-B5A` | refreshed `needs-refresh` → `plan-approved` | user explicitly approved refreshed Plan `14bda3b`; Spec `490fc6a` and all product scope, file boundaries, TDD tasks, visual matrix, gate totals, and excluded scope remain unchanged | rerun freshness and launch gate; reuse only the registered clean child branch/worktree and fast-forward it to the new launch commit |
| 2026-07-15 | `S4-B5A` | refreshed `plan-approved` → `in-progress` | freshness passed at integration head `c9fa510`; only refreshed Plan and Monitor documents changed since the prior launch; inventory, B4 ancestry, rule mirror, route/Works/Vite contracts, clean child state, product-directory absence, and strict serial invariants passed; old launch `39aff76` is an ancestor of the integration branch | launch recorded; fast-forward the registered child branch/worktree and execute only refreshed S4-B5A |
| 2026-07-15 | `S4-B5A` | `in-progress` → corrected `needs-refresh` | refreshed Plan gate correctly rejected Monitor base `c9fa510f293129dc1f2e648c31bd4d0ed075e56d`, which does not exist; Git proves launch `6d92234` has exactly one parent, the real approval commit `c9fa5103a162bd91c308c561b0c56a67497f1958`, and the launch diff contains only the Monitor; Controller corrected the literal base evidence | child stopped before inherited baseline, reference audit, product changes, or commits; worktree clean; review corrected Monitor evidence before relaunch |
| 2026-07-15 | `S4-B5A` | corrected `needs-refresh` → `plan-approved` | user approved the corrected literal base evidence recorded in Monitor commit `4501cc8`; Spec `490fc6a` and Plan `14bda3b` remain approved and unchanged | rerun freshness and launch gate, recording only Git-returned full commit IDs |
| 2026-07-15 | `S4-B5A` | corrected `plan-approved` → `in-progress` | freshness passed at integration head `f4ed2beba0a42e31d39dc648aa6f7e518fe1ea6f`; only Monitor evidence changed since launch `6d92234`; inventory, rule mirror, product-directory absence, child ancestry, clean worktree, and serial invariants passed | launch recorded with Git-returned full base ID; fast-forward the child and execute only S4-B5A |
| 2026-07-15 | `S4-B5A` | corrected `in-progress` → `verified` | child Verification `2659007`; inventory passed; 28 files / 186 Unit; final 206 E2E; final Canvas performance 8812.2ms with childList 0 and long task 0ms; 84 visual; twelve-entry build; rules hash `2B93358FF1B05B7B7E53D73A9700B31967FD716DAE8C85B9BF7C902BCB174991`; six Network and two Works baselines reviewed; scope, diff, Monitor-zero-diff, ancestry, and child clean gates passed | Controller audit passed; non-fast-forward merge and post-merge gate are the only permitted next actions |
| 2026-07-15 | `S4-B5A` | `verified` → `integrated` | non-fast-forward merge `d52b65d` with second parent `2659007`; post-merge inventory passed; 28 files / 186 Unit; 206 E2E; Canvas performance 8498.6ms with childList 0 and long task 0ms; 84 visual; twelve-entry build; integration rule hash `3BF72C98BFF2FF529D06F4C815BDC746A8D3C9353F5A3D5289F866F45D0F3139`; scope, ancestry, visual review, diff, and clean gates passed | cursor advanced to S4-B5B planning |
| 2026-07-15 | `S4-B5B` | `plan-approved` → `in-progress` | freshness passed at integration head `fcf27c7c91736732f037eb92a495ae0a414be171`; B5A Verification, twelve-entry build, route/Works/Vite contracts, package scripts, inventory, rule mirror, target branch/worktree absence, and serial invariants matched the approved Plan; the child launch gate uses ancestry rather than an incompatible recorded-base comparison | launch recorded; Inline Execution of only S4-B5B is permitted |
| 2026-07-15 | `S4-B5B` | inherited baseline blocked before product work | child-local dependencies installed without lockfile drift; inventory passed; 28 files / 186 Unit passed; 206 E2E and Canvas performance 8751.1ms with childList 0 and long task 0ms passed; exact full Visual failed twice in the child at 83/84 on `home MacBook at 390x844` with `clock.pauseAt: Cannot fast-forward to the past`, while the isolated case passed; Controller's independent exact full Visual also failed 83/84 on a different existing Home case, `home desktop selected icon at 1440x900`, with the same clock error | reproducible inherited Home visual concurrency race is outside B5B scope; child stopped before reference audit, product changes, or commits and remains clean; user direction or approved scope expansion is required |
| 2026-07-15 | `S4-B5B` | restricted preflight repair approved and verified | user approved a test-only stabilization limited to `tests/visual/home.visual.spec.js`; commit `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` installs from one captured wall time, pauses through a safe future target, restores that wall time, and uses relative `fastForward(100)` after navigation; no product code, baseline, coverage, rule, package, or inventory file changed; Home Visual passed 33/33, the 25% exit case passed 5/5 at five workers, exact full Visual passed 84/84 three consecutive times, inventory and 28 files / 186 Unit passed, the isolated unrelated article load retry passed, the complete rerun passed 206 E2E plus Canvas performance 8617.2ms with childList 0 and long task 0ms, and the twelve-entry build and rule hashes passed | inherited blocker resolved; launch base changed, so freshness refresh and new explicit Spec/Plan approval are required before child relaunch |
| 2026-07-15 | `S4-B5B` | `in-progress` → `needs-refresh` | refreshed Spec `69fa5c77b03251b2558a58eaeb7dbaa897caae3b` records the stabilized inherited baseline and forbids further child Home helper work; refreshed Plan `630c0dd19f591d5706be8c32ca720f5bd5aa9e3a` verifies the exact stabilization ancestry, single changed path, four-line clock contract, clean child reuse, and unchanged twelve-entry / 28-file / 186-Unit / 206-E2E / 1-performance / 84-Visual baseline | pause for explicit approval of Spec `69fa5c7` and Plan `630c0dd`; no reference audit or product implementation is permitted before refreshed launch |
| 2026-07-15 | `S4-B5B` | refreshed `needs-refresh` → `plan-approved` | user explicitly approved refreshed Spec `69fa5c7` and Plan `630c0dd`; the inherited stabilization boundary, product scope, TDD tasks, visual matrix, build count, and excluded scope are now authoritative | rerun freshness and launch gate; reuse only the registered clean child branch/worktree and fast-forward it to the new launch commit |
| 2026-07-15 | `S4-B5B` | refreshed `plan-approved` → `in-progress` | freshness passed at integration head `01b681a51f92e0ff6a8e2d6d5218b2c4b73d9658`; stabilization `5ff1fbda9bcdaee64c1e47a6fc65843c9a8daf78` is an ancestor with only `tests/visual/home.visual.spec.js`, all four approved clock-contract lines matched, inventory and rule mirror passed, B5A evidence and twelve-entry route/Works/Vite/package contracts matched, the registered child remained clean at old launch `877e204d3db2ff515f25feb3cd87aa1752dde479`, and no other managed row was active | launch recorded; fast-forward the registered child to this launch commit and execute only refreshed S4-B5B with Inline Execution |
| 2026-07-15 | `S4-B5B` | refreshed `in-progress` → `needs-refresh` before reference audit | child launch `2448f50eb50ea9a67bf8dbc5d07797675847f06c` passed inventory, 28 files / 186 Unit, 206 E2E, and Canvas performance 8097.6ms with childList 0 and long task 0ms; exact full Visual then failed 83/84 on the inherited `home exit at 25 percent on 1440x900` screenshot, while the same case passed 5/5 when repeated at five workers; no reference audit, product change, baseline update, or child commit exists and the child remains clean | low-frequency inherited exit-animation/screenshot race survives the approved clock-only stabilization; current Spec forbids further child Home helper edits, so a second explicit test-only scope expansion is required before investigation or repair |
| 2026-07-15 | `S4-B5B` | second restricted preflight repair approved and verified | user approved changes only to `tests/visual/home.visual.spec.js` for the 25% exit synchronization; commit `bd900aaba17d1e85cf97d42dcc86303a624e9ff0` waits for `window.__homeApp` before entering Zoom and waits 100ms after `seekExit(0.25)` for transform composition; no Home product code, baseline, threshold, coverage, rule, package, or inventory file changed; the case passed 20/20 at eight workers, Home Visual passed 33/33, exact full Visual passed 84/84 three consecutive times, inventory and 28 files / 186 Unit passed, 206 E2E and Canvas performance 8348.9ms with childList 0 and long task 0ms passed, and the twelve-entry build and rule hashes passed | inherited exit blocker resolved; launch base changed again, so refreshed Spec/Plan approval is required before relaunch |
| 2026-07-15 | `S4-B5B` | refreshed `needs-refresh` documents ready | refreshed Spec `28de0590f8d8c12645a95554829d13f66b005db8` records both inherited stabilizations and forbids further child Home sync work; refreshed Plan `506de2bf3a275718023f60da1ce7b03f3ec7c54d` verifies both ancestries, their single changed path, the four-line clock contract, the three-line exit contract, clean child reuse from old launch `2448f50`, and the unchanged twelve-entry / 28-file / 186-Unit / 206-E2E / 1-performance / 84-Visual baseline | pause for explicit approval of Spec `28de059` and Plan `506de2b`; no reference audit or product implementation is permitted before refreshed launch |
| 2026-07-15 | `S4-B5B` | refreshed `needs-refresh` → `plan-approved` | user explicitly approved refreshed Spec `28de059` and Plan `506de2b`; both inherited synchronization contracts, unchanged baselines, product scope, TDD tasks, visual matrix, and exclusions are authoritative | rerun freshness and launch gate; reuse only the registered clean child branch/worktree and fast-forward it to the new launch commit |
| 2026-07-15 | `S4-B5B` | twice-refreshed `plan-approved` → `in-progress` | freshness passed at integration head `4461ed1b596f8a28249bb8953b26bc7b5dc90c3b`; both stabilization commits are ancestors and resolve to the sole path `tests/visual/home.visual.spec.js`, the four-line clock and three-line exit contracts matched, inventory and rule mirror passed, approved route/Works/Vite/package and twelve-entry baseline contracts remain unchanged, the child remained clean at old launch `2448f50eb50ea9a67bf8dbc5d07797675847f06c`, and no other managed row was active | launch recorded; fast-forward the registered child to this launch commit and execute only twice-refreshed S4-B5B |
| 2026-07-15 | `S4-B5B` | `in-progress` → `verified` | child Verification `318620e`; inventory passed; 31 files / 202 Unit; final 238 E2E; final Canvas performance 8196.2ms with childList 0 and long task 0ms; 102 visual; sixteen-entry build; rules hash `CB3FB159EE05535B4466C94F74B918E15AE9FAA5E426DC8616297152407388C5`; 18 Showcase and four Works baselines reviewed; scope, diff, Monitor-zero-diff, ancestry, UTF-8 Verification, and both clean-worktree gates passed | Controller audit passed; non-fast-forward merge and post-merge gate are the only permitted next actions |
| 2026-07-15 | `S4-B5B` | `verified` → `integrated` | non-fast-forward merge `9c9b1ca` with second parent `318620e`; post-merge inventory passed; 31 files / 202 Unit; 238 E2E; Canvas performance 8172.8ms with childList 0 and long task 0ms; 102 visual; sixteen-entry build; integration rule hash `6439693ECBD9C73F51AA8D478CF8F1F33B1551117DE74E58022D288B15DAA5A1`; scope, ancestry, 18 Showcase plus four Works visual review, merged visual hashes, diff, and clean gates passed | cursor advanced to S4-B5C planning |
| 2026-07-15 | `S4-B5C` | `plan-approved` → `in-progress` | freshness passed at integration head `980c6174288b7ce422a02aa85ed34edf846cf5d6`; approved Spec/Plan blobs matched commits `26c4a17` and `f7ae8b5`; inventory, rule mirror, B5B Verification, 17-route registry, three pending history identities, Works ordering, sixteen Vite inputs, package scripts, target absence, and serial invariants passed | launch recorded; create the fresh child worktree from the launch commit and execute only S4-B5C with Inline Execution |
| 2026-07-15 | `S4-B5C` | `in-progress` → `needs-refresh` during reference audit | child launch `9b8b7da0aa49ab2599c5dbf389afaa65c060201f` and inherited gate passed before product work; V1 and V2 were reachable at both approved viewports with zero horizontal overflow; the Hero reference was reachable at 1440×900 but exposed five simultaneous directions through anchor navigation, plus a scroll-shrinking full-screen title, hover-flip card, and terminal-typing sequence, with no discrete variant buttons | the approved exactly-four variant-switch contract is materially stale; child stopped immediately before audit documentation, tests, product changes, or commits; worktree clean; refresh and explicitly approve the Spec and Plan before relaunch |
| 2026-07-15 | `S4-B5C` | refreshed `needs-refresh` documents ready | user selected the recommended reference-only interpretation; refreshed Spec `bf7f601cd99fcc8472c457fafdef8c9702f1626e` records the public five-direction long page and its anchor, scroll, flip, and typing behaviors as factual references while preserving the local four-variant contract; refreshed Plan `851fb023e359875005717907ec7a10ba5fd3adc3` adds clean-child fast-forward topology, the quoted PowerShell `@performance` filter, revised audit headings, and explicit scans preventing public interaction recreation; nine tasks, nine baselines, nineteen build entries, and all product boundaries remain unchanged | pause for explicit approval of Spec `bf7f601` and Plan `851fb02`; no child fast-forward, reference audit commit, or product implementation is permitted before approval |
| 2026-07-15 | `S4-B5C` | refreshed `needs-refresh` → `plan-approved` | user explicitly approved refreshed Spec `bf7f601` and Plan `851fb02`; the reference-only Hero interpretation, four-variant contract, clean-child reuse gate, TDD tasks, visual matrix, build count, and exclusions are authoritative | rerun freshness and launch gate; do not fast-forward or implement in the child before a new Monitor launch commit |
| 2026-07-15 | `S4-B5C` | refreshed `plan-approved` → `in-progress` | freshness passed at integration head `abc783d40728d43ff1c25a3fe9ba335351d5478f`; inventory and rule mirror passed; refreshed Spec/Plan blobs matched `bf7f601` and `851fb02`; B5B Verification retained 31 files / 202 Unit, 238 E2E, 102 visual, and sixteen build entries; three history route identities remained `not-started + no-baseline`, Works order and Vite/package contracts matched, no other managed row was active, and the registered child was clean at old launch `9b8b7da0aa49ab2599c5dbf389afaa65c060201f` with only the three refreshed documents ahead | launch recorded; fast-forward the registered child to this launch commit and execute only S4-B5C with Inline Execution |
| 2026-07-15 | `S4-B5C` | refreshed `in-progress` → `needs-refresh` during final Visual gate | child completed Tasks 1–8 through `eed6af6a256f5a735d864d11d13ba0ae220e257d`; inventory passed; 32 files / 211 Unit passed; the first 261-E2E run had two existing timeouts, both isolated reruns passed, and the unchanged complete rerun passed 261/261; Canvas performance passed at 8273.2ms with childList 0 and long task 0ms; all nine new History visuals passed; complete Visual reached 108/111, the existing Knowledge Network failure passed in isolation, while `works-390x844` and `works-item-focus-1440x900` failed identically in isolation with 4,231 changed pixels limited to the three history items changing from placeholder styling and `筹备中` to active styling and `Open` | approved Plan authorizes nine new History baselines but does not authorize modifying these two existing Works snapshots; Task 9 stopped before rule changes, Verification, build, or baseline updates; child worktree restored clean; refresh and explicitly approve this two-file visual-baseline scope before resuming |
| 2026-07-15 | `S4-B5C` | refreshed `needs-refresh` documents ready | refreshed Spec `dd989e7a59b6293a12c2ae2aae5e1629c9e61f86` authorizes only the two named Works snapshots and forbids Home visual logic, threshold, coverage, product, or other baseline changes; refreshed Plan `22eb0ab9596fbc00aad018f43ce99b9dc1bf2fa3` preserves completed Tasks 1–8 at `eed6af6`, adds a conflict-stopping two-document cherry-pick resume gate and Task 8A with exact 4,231-pixel reproduction, two-file update, visual review, 2/2 focused gate, 111/111 complete Visual, and task-level commit; Task 9 remains otherwise unchanged | pause for explicit approval of Spec `dd989e7` and Plan `22eb0ab`; no child cherry-pick, baseline update, Verification, integration, or S4-B6 work is permitted before approval |
| 2026-07-15 | `S4-B5C` | refreshed `needs-refresh` → `plan-approved` | user explicitly approved refreshed Spec `dd989e7` and Plan `22eb0ab`; the two-file Works baseline boundary, completed Task 1–8 history, resume topology, Task 8A, 111-Visual target, product exclusions, and Task 9 handoff are authoritative | run the resume freshness and launch gate; no child cherry-pick or baseline update is permitted before the Monitor records a new in-progress launch |
| 2026-07-15 | `S4-B5C` | refreshed `plan-approved` → resumed `in-progress` | resume freshness passed at integration head `a084a496fead235a533859880f83c3eef65b5524`; inventory and rule mirror passed; Spec `dd989e7` and Plan `22eb0ab` each changed only their registered document; B5B merge ancestry and strict serial registry invariants passed; child remained clean at completed Task 8 head `eed6af6a256f5a735d864d11d13ba0ae220e257d`; launch `017a49b` descended from recorded base `abc783d` with only the Monitor diff, and implementation commits from launch to child contained no forbidden predecessor product paths | resume launch recorded; import only the two approved documents into the child, execute Task 8A, and continue Task 9 without rerunning Tasks 1–8 |
| 2026-07-15 | `S4-B5C` | resumed `in-progress` → `verified` | child Verification `690cb3c074e3cb5a782e274642c36779240a5c93`; inventory passed; final committed-HEAD gate passed 32 files / 211 Unit, 261 E2E, Canvas performance 8939.2ms with childList 0 and long task 0ms, 111 visual, and nineteen-entry build; rule hash `C71C4DE5BA75361DAD713D23F563F1B4999A8BE4C42654D44BD7E416F13DED47`; nine History and two refreshed Works snapshots reviewed; Task 8A changed only the two approved PNGs; forbidden path/capability/personal-content scans returned zero; launch-to-child scope, Verification content, ancestry, and clean-worktree gates passed | Controller audit passed; non-fast-forward merge and post-merge gate are the only permitted next actions |
| 2026-07-16 | `S4-B5C` | `verified` → `integrated` | non-fast-forward merge `d1f44815077c40007b985e4b089df720f9c78ce0` with second parent `690cb3c074e3cb5a782e274642c36779240a5c93`; post-merge inventory passed; 32 files / 211 Unit; 261 E2E; Canvas performance 8592.8ms with childList 0 and long task 0ms; 111 visual; nineteen-entry build; integration rule hash `C37A121AD6D61031B69E54993A58E047A8991ACD31A95CE9609D983885BAADDD`; scope, ancestry, nine History plus two Works visual review, diff, and clean gates passed | cursor advanced to S4-B6 freshness and launch |
| 2026-07-16 | `S4-B6` | `plan-approved` → `in-progress` | freshness passed at integration head `87fdd1c6cec0d138204615335a4f86c4940a83d3`; B5C post-merge evidence retained 17 implemented + matched routes, 19 unique Vite inputs, 32 files / 211 Unit, 261 E2E, 111 visual, and nineteen-entry build; rule mirror passed; Canvas mobile baseline and Canvas Back to Works remained the two approved product gaps; 11 source entries lacked OG image; finalization branch/worktree did not exist; no owning-batch renderer or interaction gap was found | launch recorded; create the registered child branch/worktree and execute only S4-B6 with Inline Execution |
| 2026-07-16 | `S4-B6` | `in-progress` → `verified` | child Verification `258574dc74bedc599893e61abdfaa670adbd7250`; inventory, 19-entry audit, and 38-baseline matrix passed; final committed-HEAD gate passed 33 files / 218 Unit, 280 E2E, Canvas performance 8711.1ms with childList 0 and long task 68.0ms, 112 visual, and nineteen-entry build; rule hash `37561E8E1E4443DFEBE5D406CB1CEE15DC84A2A4087462271A1F798CA9BCF1C5`; exactly one Canvas mobile PNG was added; no earlier baseline changed; scope, forbidden scan, ancestry, Monitor-zero-diff, Verification content, and clean-worktree gates passed | Controller audit passed; non-fast-forward merge and the final post-merge gate are the only permitted next actions |
| 2026-07-16 | `S4-B6` | `verified` → `integrated`; Stage 4 complete | non-fast-forward merge `d61fa09b1dab2af3f481c88834e25756cf1beff6` with second parent `258574dc74bedc599893e61abdfaa670adbd7250`; post-merge inventory, 19-entry audit, and 38-baseline matrix passed; 33 files / 218 Unit; 280 E2E; Canvas performance 9083.8ms with childList 0 and long task 54.0ms; 112 visual; nineteen-entry build; final closure rerun passed inventory, 33 files / 218 Unit, 280 E2E, Canvas performance 8669.9ms with childList 0 and long task 0ms, 112 visual, and nineteen-entry build; integration rule hash `2765CF48DA112441F588C8FC0E74BCA2736C848D024FDA933858E1DDAB03C1B1`; merge ancestry, all registered Verification files, 17 implemented + matched routes, 19 entries, diff, and clean-worktree gates passed | Monitor set to `stage-four-complete`; preserve evidence, do not merge `main`, and do not begin Stage 5 |

## Monitor Completion Gate

This Monitor is operating correctly only while all of the following remain true:

- the Registry Summary and Detailed Registry agree;
- one strict queue order is preserved;
- no future product implementation starts early;
- `planned` rows with `not-created` documents remain non-executable;
- user approval gates are preserved for each new child Spec and Plan;
- only one managed child can be active;
- verified children are integrated before the next child starts;
- every integration has a full post-merge gate;
- Stage 5 remains unregistered;
- `main` remains outside automatic merge authority;
- state changes are evidence-backed and committed.
