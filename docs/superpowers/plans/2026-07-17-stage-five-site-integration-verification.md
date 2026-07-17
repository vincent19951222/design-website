# Stage Five Site Integration Verification

## Scope and launch baseline

- Authority Spec: `docs/superpowers/specs/2026-07-17-stage-five-site-integration-design.md` at `8a40b56f2ee5849286e634fdf34cccf2441f31cb`.
- Authority Plan and Stage 5 implementation base: `aa33b73b1915443ab57b4ccde5d9bf86032ae382` (`docs: plan stage five site integration`). This is also the final branch merge-base with `main`.
- Task 9 recovery base: `6ef2a04751c8f474370fab7fa7e3333680cb6688` (`test: approve Stage Five integrated visuals`).
- Final verified code/test child before this evidence commit: `743389cbfc77e4df8c241c5ddd2a2b200339ffb1` (`test: stabilize Home iframe fallback gate`).
- Branch: `feature/site-integration`.
- Worktree: `E:\Projects\design-website\.worktrees\site-integration`.
- Canonical main-site routes are `/`, `/#works`, and `/#system`. `/#home` and unknown hashes normalize to `/` through `replaceState`.
- Task 9 did not merge `main` and did not create `feature/personal-design`. The branch audit listed only the checked-out `feature/site-integration` worktree and the existing `main` worktree.
- The untracked `docs/learning/personalization-start.md` recovered at Task 9 start was audited against the Plan's exact text and retained for this evidence commit.

## Route and persistent lifecycle result

- Focused integration E2E passed 16/16 in 20.4s (external elapsed `00:00:22.1147369`).
- Direct `/` mounted Home only; Works DOM and the System iframe were absent until requested.
- Direct `/#works` mounted Works without Home and made no System Canvas request.
- Direct `/#system` mounted System without Home or Works and requested one `/infinite-canvas.html?embed=site` iframe.
- `/#home` and an unknown hash both normalized to `/`.
- Home, Works, and System mount once and remain mounted. Browser Back/Forward passed without remounting.
- Home desktop state, an open window, moved icon position, and Stars lifecycle persisted across Home -> Works -> Home. Hidden Home stopped Stars and returning Home resumed them.
- Source audit confirmed persistent slot records use `mounted`, `active`, controller `setActive(active)`, inactive `hidden`/`inert`/`aria-hidden`, mount-failure isolation, and destroy-once cleanup.

## Pill Navigation and scroll-policy result

- Pill Navigation remained hidden and inert during first-visit `introTyping`, unlocked at `introReady`, and did not relock.
- Home, Works, and System use real links; focused E2E verified active `aria-current="page"`, keyboard activation, route history, and current-route updates.
- At 390px, every Pill link measured at least 44px high. The System Pill did not overlap the Canvas zoom dock.
- Focused E2E verified Home Intro/Launch locked parent scroll, Home Desktop and Works scrollable, and System parent scroll locked.
- Unit coverage exhaustively mapped all approved Home states and verified the two-frame top reset.

## System iframe and Canvas embed result

- System made exactly one Canvas iframe request on first activation. After System -> Works -> System, the same iframe element retained `data-identity="persistent-system"` and the changed Canvas zoom state.
- Error fallback, real standalone `/infinite-canvas.html` link, and Retry on the same iframe passed; Retry did not create a second iframe.
- Embedded Back to Works navigated the parent exactly once and left the iframe mounted.
- Invalid route/origin messages did not navigate.
- Source and Unit audits confirmed the parent accepts only a plain-object message whose origin equals `window.location.origin`, source equals the owned iframe `contentWindow`, type equals `site:navigate`, and route equals `works`.
- The Canvas bridge emits only `{ type: 'site:navigate', route: 'works' }` to `window.location.origin`; it is enabled only for `embed=site` and leaves the standalone link unchanged.

## Token and personalization-boundary result

- Focused Stage 5 Unit tests passed 8 files / 28 tests in 326ms (external elapsed `00:00:01.8472483`). The Plan expected 27 focused tests, but Task 8 added the scope regression `scopes the medium-width Canvas layout to Site embed mode`, so the truthful focused count is 28.
- Token tests confirmed every approved shared token exists once, `tokens.personal.css` remains visually inactive, Site and standalone Canvas load tokens in the approved order, and safe Home/Works/Canvas foundations map to the shared layer.
- `docs/learning/personalization-start.md` keeps personal work behind a reviewed Stage 5 merge, begins with `src/styles/tokens.personal.css`, preserves product behavior/accessibility/performance contracts, and forbids copied private content or brand assets.
- The Plan's wildcard argument `src/styles/tokens*.css` produced Windows path syntax error 123, so the security scan was rerun with `src/styles/tokens.css` and `src/styles/tokens.personal.css` as explicit arguments. The corrected scan found no `hiesther.me`, `Esther`, `eval(`, `new Function`, `fetch(`, or `http(s)://` match in the Stage 5 integration, token, embed-bridge, or personalization files.
- Dependency-policy scan found no React, Vue, Router library, Redux, Zustand, canonical metadata, or JSON-LD addition.

## Responsive and reduced-motion result

- Focused E2E verified `/`, `/#works`, and `/#system` behavior and no uncontrolled document/body overflow at 1440x900, 1280x720, 390x844, and 844x390.
- The same checks verified the embedded Canvas document/body at all four viewports.
- The 390x844 path verified 44px Pill targets and no Pill/Canvas zoom-dock collision.
- Reduced Motion reached Home, System Canvas, and Works without relying on transitions.
- Task 8 required two product fixes before visual approval: `ebbed2bbc9c4e1e4c045a393f91bca99e5110806` scoped medium-width responsive styles to embedded Canvas, and `965a5a34ee7f8cfc775eecee1b88a4fd1f4e8e07` preserved standalone Canvas mobile controls.

## Unit result

- Command: `npm.cmd test`.
- Result: 40/40 files and 244/244 tests passed.
- Vitest duration: 1.47s; external elapsed `00:00:02.2741570`.
- The Plan's 243 estimate is superseded by the Task 8 Canvas embed scope regression, which also raises the focused Stage 5 count from 27 to 28.

## E2E and Canvas performance result

- The Plan's unquoted PowerShell argument was corrected to `npx.cmd playwright test tests/e2e --grep-invert '@performance' --workers=4`; quoting prevents PowerShell from interpreting `@performance` as syntax.
- Full non-performance E2E result: 296/296 passed using 4 workers in 2.2m; external elapsed `00:02:13.5021060`.
- Recovery evidence supplied at Task 9 start showed three earlier full runs at 295/296, 294/296, and 295/296, consistently failing the Home iframe fallback test at its former line 222 while the case passed with one worker.
- The authorized test-only fix waits for the initial real iframe load to set status `data-state="loaded"` and hidden before manually dispatching `error`. This excludes a queued real `load` from hiding the artificial failure fallback.
- Before editing, the local 10-repeat/4-worker sample happened to pass 10/10 in 13.0s (external elapsed `00:00:14.5441425`), consistent with an intermittent race rather than disproving the supplied full-suite failures.
- After editing, the target passed 10/10 with 4 workers in 11.3s (external elapsed `00:00:12.6958854`); the complete `home-windows.spec.js` passed 17/17 in 25.3s (external elapsed `00:00:26.6765058`); and the final 296-test/4-worker gate also passed the case.
- The isolated test fix was committed as `743389cbfc77e4df8c241c5ddd2a2b200339ffb1 test: stabilize Home iframe fallback gate`; it contains no product behavior or personalization guide changes.
- Canvas performance result: 1/1 passed in 11.1s; external elapsed `00:00:14.3285254`.
- Literal performance metrics: interaction elapsed 8654.7ms, cards-layer `childList=0`, interaction maximum long task 0.0ms.

## Visual regression result

- Focused Site visual result: 7/7 passed in 7.0s; external elapsed `00:00:08.5433234`.
- The seven committed Site baselines are:
  - `site-works-1440x900-chromium-win32.png`
  - `site-works-1280x720-chromium-win32.png`
  - `site-works-390x844-chromium-win32.png`
  - `site-system-loading-1440x900-chromium-win32.png`
  - `site-system-1440x900-chromium-win32.png`
  - `site-system-1280x720-chromium-win32.png`
  - `site-system-390x844-chromium-win32.png`
- Full visual command: `npm.cmd run test:visual`, using bundled Chromium on Windows and the unchanged suite thresholds.
- First full run: 118 passed and one screenshot-capture timeout in 1.4m (external elapsed `00:01:24.4123599`); `interface-archive-v1-1440x900` timed out while taking the screenshot, not on a pixel mismatch. Its isolated rerun passed 1/1 in 6.3s (external elapsed `00:00:08.4948878`).
- Second full run: 117 passed and two concurrent screenshot timeouts in 1.4m (external elapsed `00:01:22.4453035`); the same history screenshot and the long full-page Learning Design System screenshot timed out. The Design System case passed 1/1 in 1.7s when isolated (external elapsed `00:00:03.4232944`).
- Final unchanged full run: 119/119 passed using 8 workers in 37.0s; external elapsed `00:00:38.0169997`.
- No visual test, timeout, threshold, or baseline was changed to obtain the final pass.
- The Home `introTyping` MacBook baselines were unchanged. Approved Pill-visible Home updates cover terminal-ready/progress/zoom, Desktop at three viewports plus selected/dragged/star/sticker states, normal/iframe/folder/layered/dragged/resized/mobile windows, Exit 25/50, Goodbye at three viewports, and loop-ready.
- Standalone Works and standalone Canvas baselines were not changed by Stage 5.

## Stage 4 compatibility and production build result

- `npm.cmd run portfolio:inventory:check` passed; external elapsed `00:00:00.5530981`.
- `npm.cmd run portfolio:stage-four:report` passed with 19 entries and 38 core baselines; external elapsed `00:00:00.6275011`.
- `npm.cmd run portfolio:stage-four:check` passed with 19 entries and 38 core baselines; external elapsed `00:00:00.6805266`. The entry checker validates a 19-entry manifest, 19 Vite inputs, all 19 source HTML files, route status, metadata, and Works resolution.
- The generated inventory reports 17 routes; an explicit row count returned `IMPLEMENTED_MATCHED_ROWS=17`.
- `npm.cmd run build` passed with Vite 8.1.5, 133 transformed modules, and a 3.08s build; external elapsed `00:00:04.6131353`.
- `node scripts/check-stage-four-entries.mjs --dist` passed with 19 entries; explicit dist count was 19; external elapsed `00:00:00.2984730`.
- Explicit source HTML count was 19. `/#system` remains a hash route served by `index.html`, not a twentieth HTML entry.
- Independent `/works.html`, `/infinite-canvas.html`, and all other Stage 4 entries remained covered by the 296-test E2E gate and 119-test visual gate.

## Content, security, and scope policy

- `git diff --check` from the Stage 5 merge-base passed.
- Changed paths were limited to approved Stage 5 integration seams: shared tokens, Site modules, Home lifecycle/approved visuals, Works embedding, Canvas embed bridge/styles, Stage 5 tests, and the authorized Home iframe E2E stabilization.
- Corrected explicit-path content/security scan returned no prohibited personal/reference content or unsafe code match.
- Framework/dependency scan returned no prohibited match.
- Message audit found one Canvas `postMessage` producer and the restricted same-origin parent validator; there is no generic RPC or arbitrary URL navigation.
- Lifecycle source audit confirmed three route IDs, mount-once records, optional `setActive`, a one-request System flag, owned iframe source validation, and the approved scroll mapping.
- `CLAUDE.md` was edited as the authority and `AGENTS.md` was generated with `scripts/sync-agent-rules.ps1`.
- Final rule hashes are identical:
  - `CLAUDE.md`: `1E0E77DE2CDFAA26A6E78CEB85B311534EBA2781D0F0F4A6E730A49EAF5C5809`
  - `AGENTS.md`: `1E0E77DE2CDFAA26A6E78CEB85B311534EBA2781D0F0F4A6E730A49EAF5C5809`

## Git evidence

- `4540334e2d88b7e3cafe7d2dad9e240b1be6545f feat: add stage five foundational tokens`
- `bbfb9681cd316a7b0e683f024321823a749b5aaf test: define stage five site routing`
- `584e86cb639ad13648e3f81cc55137058d6ea0cc test: add persistent site page controllers`
- `0b90c5bc3fa84a286dbe26a1157f685d7d41b439 feat: add Home route lifecycle`
- `53427d98829f0be345b065067e9122eef8b79ef2 feat: add site navigation policies`
- `5a7ac089478c8e6917f53d1045ad32466f53bca1 feat: add persistent Canvas system embed`
- `aa3bd83e646e6373813b21c8e49e3a08bf386029 feat: integrate the Stage Five site shell`
- `ebbed2bbc9c4e1e4c045a393f91bca99e5110806 fix: scope Canvas responsive embed styles`
- `965a5a34ee7f8cfc775eecee1b88a4fd1f4e8e07 fix: preserve standalone Canvas mobile controls`
- `6ef2a04751c8f474370fab7fa7e3333680cb6688 test: approve Stage Five integrated visuals`
- `743389cbfc77e4df8c241c5ddd2a2b200339ffb1 test: stabilize Home iframe fallback gate`
- This document, synchronized rules, and personalization guide are committed with subject `docs: verify stage five completion`. Its resulting commit hash is reported in the final handoff; embedding a commit's own hash in its tracked content would change that hash.
- No merge to `main` was performed. `feature/personal-design` does not exist.

## Remaining risks

- The 8-worker visual command experienced two transient screenshot-capture timeouts before the unchanged third full run passed 119/119. Both affected cases passed alone, and there was no pixel mismatch. The remaining risk is Windows/browser resource contention in future highly concurrent visual runs, not an observed product or baseline defect.
- User preview and merge approval remain external completion actions. This task intentionally stops on the clean `feature/site-integration` branch.
