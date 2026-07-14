# Works Portfolio First Batch Verification

## Implementation

- Branch: `feature/works-portfolio-foundation`
- Worktree: `E:\Projects\design-website\.worktrees\works-portfolio-foundation`
- Implementation base: `60b13be` (`docs: plan works portfolio first batch`), based on completed Stage 3 commit `02d39c6`
- Final product and test implementation commit before this verification record: `da03208`
- Execution date: `2026-07-14`

## Public route audit

- Source: `https://hiesther.me/`
- Status: `captured`
- Viewports inspected: `1440×900` and `390×844`
- Sources inspected: Home navigation and desktop entries, OS Canvas, Design Skill and website-history folders, and Works cards and links
- Internal routes captured: `17`
- Availability: all `17` routes returned HTTP `200`
- Page types: article `5`, dashboard `3`, network `1`, design-showcase `4`, history `3`, canvas `1`
- Canvas state: `implemented / matched` at `/infinite-canvas.html`
- Generated inventory: `npm.cmd run portfolio:inventory:check` passed

## Functional acceptance

- `/works.html` renders the standalone Works index.
- `/#works` mounts the same Works renderer in embedded mode.
- OS Project Library emits the existing `home:navigation-intent` contract and reaches `/#works`.
- Browser Back returns from Works to a fresh Home revisit path.
- Embedded and standalone mastheads return to Home using normal navigation semantics.
- Implemented internal items use same-site links.
- Unimplemented internal items and explicit placeholders render as non-links with `整理中`.
- External items use `target="_blank"` and `rel="noopener noreferrer"`.
- Infinite Canvas remains the only enabled internal Works item in this batch.
- Repeated `#works` synchronization does not remount the active Works controller.
- Standalone and embedded Works report zero page errors and console errors.

## Responsive acceptance

- `1440×900`, `1280×720`, and `390×844` have zero document and body horizontal overflow.
- Mobile workflow columns collapse to one column.
- Mobile dimension cards collapse to one column.
- All four dimensions and all fourteen mock items remain present on mobile.
- The smallest interactive work item is at least `44px` high.

## Automated verification

### Unit

- Command: `npm.cmd test`
- Result: `18` files passed, `126` tests passed
- Duration: `990ms`

### E2E

- Non-performance command: `npx.cmd playwright test tests/e2e --grep-invert '@performance' --config=playwright.worktree.config.js --workers=4`
- Result: `125` tests passed
- Duration: `34.5s`
- Performance command: `npx.cmd playwright test tests/e2e/performance.spec.js --config=playwright.worktree.config.js --workers=1`
- Result: `1` test passed
- Duration: `10.9s`
- Canvas performance measurement: elapsed `8328.5ms`, cards-layer child-list mutations `0`, interaction long task `0.0ms`

The temporary isolated Playwright configuration used port `4174` because port `4173` was already owned by another existing worktree. The temporary configuration was removed after verification and was not committed.

### Visual

- Command: `npx.cmd playwright test tests/visual/home.visual.spec.js --config=playwright.worktree.config.js --workers=1`
- Result: `33` tests passed
- Duration: `27.1s`
- Reviewed Works baselines:
  - `works-1440x900-chromium-win32.png`
  - `works-1280x720-chromium-win32.png`
  - `works-390x844-chromium-win32.png`
  - `works-item-focus-1440x900-chromium-win32.png`
- Existing `home-window-folder-440x900-chromium-win32.png` was re-approved for the planned `Works Portfolio` copy change.
- Review result: title scale, subtitle tracking, aligned workflow columns, independent yellow rules, card spacing, focus restraint, mobile rhythm, and clipping all passed.

### Build

- Command: `npm.cmd run build`
- Result: passed
- Required entries:
  - `dist/index.html`
  - `dist/works.html`
  - `dist/infinite-canvas.html`

## Regression and scope audit

- Home Stage 3 intro, desktop, windows, exit, Goodbye, and restart-loop E2E are included in the `125` passing non-performance tests.
- Infinite Canvas unit, E2E, visual, and performance gates pass.
- No changes exist under `src/canvas/**` or `src/styles/canvas.css`.
- No `src/content/**`, `src/dashboards/**`, `src/knowledge-network/**`, `src/design-showcase/**`, `src/history-pages/**`, or `src/portfolio/reference-loader.js` modules were created.
- No detail page, full router, reference loader, CMS, backend, authentication, persistence expansion, or new OS/Canvas capability was implemented.
- `git diff --check` passed.
- `CLAUDE.md` and `AGENTS.md` SHA-256: `D702B4D4E25228C0544E5F9471AEBCBB97BB78EDA685E73CEF76BD18CE00780C`

## Environment note

The pre-existing `package-lock.json` is not fully synchronized with `package.json`; `npm ci` reports missing transitive lock entries for `@emnapi/core@1.11.1` and `@emnapi/runtime@1.11.1`. To avoid an unrelated lockfile rewrite, this worktree installed dependencies with `npm install --package-lock=false`. Product tests and builds pass with the declared dependency versions.

## Conclusion

Stage 4 first batch is accepted. The branch is intentionally not merged. The next Stage 4 scope is the separately approved static detail-page foundation.
