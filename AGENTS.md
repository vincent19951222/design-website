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
- The active approved implementation scope is the OS home fourth batch: interactive stars and draggable desktop stickers.
- Implement only the approved fourth-batch specification and plan; advanced exit, Goodbye, routing, and later integration remain out of scope.
- Do not implement exit scrolling, zoomingOut, Goodbye, looping, Works pages, routing, or phase-five integration in this batch.
- Use Vanilla JavaScript, Vite, DOM rendering, CSS transforms, Vitest, and Playwright.
- Keep generic learning content; do not copy Esther's personal text, images, or brand assets.
- Prioritize 1440×900 and 1280×720, with an operable path at 390×844.
