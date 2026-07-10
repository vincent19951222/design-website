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

- The first implementation covers only the infinite canvas.
- Use Vanilla JavaScript, DOM cards, CSS transforms, and SVG connections.
- Keep generic learning content; do not copy Esther's personal text or images.
- Desktop widths of 1024px and above are the first acceptance target.
