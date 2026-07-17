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
- Stage 4 first batch is complete: route inventory, portfolio registry, Works index, `/works.html`, the minimal `/#works` bridge, and the existing OS navigation intent are implemented and verified.
- Stage 4 second batch is complete: the shared static article foundation, safe content blocks, development-only local reference fallback, and the Domain Basics baseline article are implemented and verified.
- Stage 4 fourth batch is complete: Learning System, Local Tool Builder, and Personal Learning Dashboard are implemented with shared accessible controls, page-specific state, responsive layouts, Works links, and matched visual baselines.
- Stage 4 B5A Knowledge Network is complete: the original deterministic concept graph, accessible mobile concept list, Works link, metadata, responsive behavior, and matched visual baselines are implemented and verified.
- Stage 4 fifth batch B is complete: Learning Design System, Components Preview, ReadMe Cards, and Design Skill Story are implemented with a shared scoped Showcase shell, approved switches, responsive layouts, corrected Works entry, and matched visual baselines.
- Stage 4 fifth batch C is complete: both interface archive routes and the accessible four-variant Hero Type Playground are implemented and visually matched.
- Stage 4 batches one through six are complete: all 17 inventory routes and 19 static entries are implemented, matched, SEO-complete, covered by the final visual matrix, and verified through the complete regression gate.
- Stage 5 is complete: `/`, `/#works`, and `/#system` form one persistent integrated experience with accessible Pill Navigation, lazy state-preserving Infinite Canvas iframe loading, shared foundational tokens, responsive and reduced-motion behavior, and complete regression verification.
- The five-stage Learning Rebuild reference version is complete. Do not begin personal content, asset, brand, or information-architecture changes on `main`; create `feature/personal-design` from the user-approved merged Stage 5 commit.
- Do not create article, dashboard, knowledge-network, design-showcase, history, or local reference-loader modules outside their approved Stage 4 batches.
- Do not implement the full phase-five router, CMS features, backend services, authentication, or new OS Home and Infinite Canvas capabilities during Stage 4.
- Stage 4 uses committed generic mock content and may load optional local reference overrides only from a Git-ignored development directory.
- Use Vanilla JavaScript, Vite, DOM rendering, CSS transforms, Vitest, and Playwright.
- Keep generic learning content; do not copy Esther's personal text, images, or brand assets.
- Prioritize 1440×900 and 1280×720, with an operable path at 390×844.
