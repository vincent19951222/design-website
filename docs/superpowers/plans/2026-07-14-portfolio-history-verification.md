# Portfolio History and Hero Experiments Verification

## Scope

S4-B5C implements the two static interface archives and the accessible four-variant Hero Type Playground. It activates the three registered history routes, their Works links, inventory rows, and Vite inputs without adding Stage 5 routing, persistence, editing, export, copied personal content, or changes to predecessor product modules.

The approved visual scope contains nine new History snapshots and exactly two refreshed Works snapshots. The Works refresh changes only the three history rows from placeholder presentation and `筹备中` to the existing active-link presentation and `Open`.

## Launch evidence

- S4-B5B Verification commit: `318620e267fa55ff77f1ee744520ce0628d7e820`.
- S4-B5B integration dependency: `9c9b1ca23860a6291df9341b5b6eb1e32f5a7f13`.
- S4-B5C recorded base: `abc783d40728d43ff1c25a3fe9ba335351d5478f`.
- S4-B5C launch: `017a49b8f919cd0e262a0e60022b61ebb002f075`; its base-to-launch diff contains only `docs/superpowers/plans/2026-07-14-stage-four-execution-monitor.md`.
- Tasks 1–8 completed at `eed6af6a256f5a735d864d11d13ba0ae220e257d`.
- Refreshed Spec `dd989e7a59b6293a12c2ae2aae5e1629c9e61f86` and Plan `22eb0ab9596fbc00aad018f43ce99b9dc1bf2fa3` were explicitly approved and imported as child commits `ae64030` and `7bd415f` after Monitor resume launch `d0929b0119746c4b4f26c9a4b6bf28603053e85f`.
- Task 8A baseline commit: `a0b748c6771431ff8091d4b9703eca45f73a9b7f`.

## Implemented routes

All three routes retain `dataModule: null` and are `implemented + matched`:

- `interface-archive-v1` → `/interface-archive-v1.html`.
- `interface-archive-v2` → `/interface-archive-v2.html`.
- `hero-type-playground` → `/hero-type-playground.html` with `primaryInteractions: ['variant switch']`.

The generated inventory agrees with the registry. Existing Works resolution exposes all three entries as interactive internal links without changing `src/works/works-data.js`.

## Interaction evidence

Hero variants are exactly `editorial`, `index`, `signal`, and `quiet`. The initial and refresh state is `editorial`; clicking a variant updates the stage and `aria-pressed` state without persistence.

Keyboard coverage proves looping `ArrowLeft`, `ArrowRight`, `ArrowUp`, and `ArrowDown` behavior, `Home`, `End`, and focus movement to the selected control. Reduced-motion coverage proves switching remains complete with a `0s` transition duration. V1 and V2 expose no false form controls.

## Responsive and accessibility evidence

E2E coverage exercised every history page at 1440×900, 1280×720, and 390×844. Document and body horizontal overflow were zero at every viewport, and every visible link or button was at least 44px high.

All pages expose three group-navigation links, one correct `aria-current="page"`, a real `/#works` return link, clean page and console error capture, and an owned unknown-route fallback. The Hero control group is keyboard operable, reduced-motion compatible, and non-persistent. Infinite Canvas remains available after the history group.

## Visual approval

The nine new Windows Chromium History snapshots were manually reviewed:

- `interface-archive-v1-1440x900-chromium-win32.png`
- `interface-archive-v1-390x844-chromium-win32.png`
- `interface-archive-v2-1440x900-chromium-win32.png`
- `interface-archive-v2-390x844-chromium-win32.png`
- `hero-playground-editorial-1440x900-chromium-win32.png`
- `hero-playground-index-1440x900-chromium-win32.png`
- `hero-playground-signal-1440x900-chromium-win32.png`
- `hero-playground-quiet-1440x900-chromium-win32.png`
- `hero-playground-editorial-390x844-chromium-win32.png`

The two explicitly refreshed Works snapshots were also manually reviewed:

- `works-390x844-chromium-win32.png`
- `works-item-focus-1440x900-chromium-win32.png`

Before update, both Works cases reproduced exactly 4,231 changed pixels. The diff was limited to the V1, V2, and Hero rows changing from gray placeholder styling and `筹备中` to active styling and `Open`. The mobile full-page layout remained unclipped and overflow-free; the desktop focus remained on Infinite Canvas. No Home visual test logic, threshold, coverage, product code, or other baseline changed.

Task 8A focused Works Visual passed 2/2. During the first two complete Task 8A Visual attempts, one existing unrelated case timed out in a different suite each time; both isolated reruns passed. The unchanged third attempt passed 111/111. The final Task 9 Visual gate then passed 111/111 directly.

## Automated gate results

- Inventory: `npm.cmd run portfolio:inventory:check` exited 0.
- Unit: `npm.cmd test` exited 0; 32 test files and 211 tests passed in 2.25s.
- Non-performance E2E: `npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers=4` exited 0; 261/261 passed in 2.3m.
- Canvas performance: 1/1 passed in 15.2s; measured interaction elapsed 8978.1ms, cards-layer childList mutations 0, and interaction long task 0.0ms.
- Visual: `npm.cmd run test:visual` exited 0; 111/111 passed in 1.1m.
- Build: `npm.cmd run build` exited 0 in 5.06s.

## Build and inventory

Vite built exactly 19 HTML entries, including:

- `dist/interface-archive-v1.html`
- `dist/interface-archive-v2.html`
- `dist/hero-type-playground.html`

The three input keys are `interfaceArchiveV1`, `interfaceArchiveV2`, and `heroTypePlayground`. The generated internal route inventory is current and its check command exits 0.

## Scope audit

The base-to-launch diff contains only the Monitor. The launch-to-child implementation diff is limited to the approved audit, refreshed Spec and Plan, three HTML entries, `src/history-pages/**`, registry, Vite, generated inventory, approved tests, nine new History snapshots, and two approved Works snapshot replacements.

- Forbidden predecessor product path matches: 0.
- Persistence/editor/export capability matches in `src/history-pages`: 0.
- Public Hero scroll, A–E anchor, flip, typewriter, or terminal recreation matches: 0.
- Personal-content markers in product files: 0.
- `src/works/works-data.js` changes: 0.
- `tests/visual/home.visual.spec.js` changes: 0.
- Other existing snapshot replacements: 0.

## Rule mirror

`CLAUDE.md` is authoritative and records S4-B5C complete with finalization next. `AGENTS.md` was generated through `scripts/sync-agent-rules.ps1`.

- `CLAUDE.md` SHA-256: `C71C4DE5BA75361DAD713D23F563F1B4999A8BE4C42654D44BD7E416F13DED47`
- `AGENTS.md` SHA-256: `C71C4DE5BA75361DAD713D23F563F1B4999A8BE4C42654D44BD7E416F13DED47`

## Git evidence

Implementation branch: `feature/portfolio-history`.

The commit containing this Verification document is the final child Verification commit and must remain the branch HEAD presented to the Controller. All earlier implementation, test, refreshed-document, and baseline commits are its ancestors. The child worktree must be clean after that commit and after the final evidence rerun.

## Monitor handoff

The Stage 4 Monitor remains the sole integration owner. The Controller must audit this evidence, register the exact Verification commit, perform a non-fast-forward merge into `feature/works-portfolio`, and pass the complete post-merge gate before marking S4-B5C integrated or launching S4-B6.

Merge status: not merged; Stage 4 Monitor owns integration.
