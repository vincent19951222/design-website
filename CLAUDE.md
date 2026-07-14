# Project Agent Rules

## Working Style

- State assumptions before implementation when a decision changes scope.
- Prefer the smallest implementation that satisfies the approved specification.
- Make surgical changes and do not refactor unrelated code.
- Every feature or bug fix starts with a failing test and ends with verification.
- User experience has higher priority than technical elegance.

## Rule Mirroring

- `CLAUDE.md` is the only authoritative source for project agent rules.
- `AGENTS.md` is generated from `CLAUDE.md` by `scripts/sync-agent-rules.ps1`.
- Never edit `AGENTS.md` directly.
- Run the sync script after every rule change.

## Project Scope

- The completed Infinite Canvas remains available as an independent entry.
- The OS home second batch is complete: the MacBook zoom transition, the static desktop shell, and basic desktop icon interaction.
- The OS home third batch is complete: normal windows, iframe windows, folder windows, and the shared window manager.
- The OS home fourth batch is complete: interactive stars and draggable desktop stickers.
- The OS home fifth batch is complete: reversible exit scrolling, Goodbye, and the fresh-session Back to Start loop.
- OS Home Stage 3 batches one through five are complete; do not begin new OS Home scope without a separately approved specification and plan.
- The Stage 4 umbrella design and first-batch implementation plan are approved. The active implementation scope is route inventory, portfolio registry, Works index, `/works.html`, the minimal `/#works` bridge, and the existing OS navigation intent.
- Do not create detail-page templates or implement article, dashboard, knowledge-network, design-showcase, history, or local reference-loader modules in the Stage 4 first batch.
- Do not implement the full phase-five router, CMS features, backend services, authentication, or new OS Home and Infinite Canvas capabilities during Stage 4.
- Stage 4 uses committed generic mock content and may load optional local reference overrides only from a Git-ignored development directory.
- Use Vanilla JavaScript, Vite, DOM rendering, CSS transforms, Vitest, and Playwright.
- Keep generic learning content; do not copy Esther's personal text, images, or brand assets.
- Prioritize 1440×900 and 1280×720, with an operable path at 390×844.
