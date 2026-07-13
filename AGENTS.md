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
- The active planning scope is the OS home fifth batch: 18.13 exit scrolling and 18.14 Goodbye plus the Back to Start loop.
- Fifth-batch product implementation must not begin until its specification and executable plan are committed and explicitly approved for coding.
- Do not implement Works pages, routing, phase-five integration, desktop persistence, or new window, icon, star, or sticker capabilities in this batch.
- Use Vanilla JavaScript, Vite, DOM rendering, CSS transforms, Vitest, and Playwright.
- Keep generic learning content; do not copy Esther's personal text, images, or brand assets.
- Prioritize 1440×900 and 1280×720, with an operable path at 390×844.
