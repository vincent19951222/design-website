# Personalization Starting Point

The Stage 5 reference integration is the stable learning baseline. Personal work begins only after this branch is reviewed and merged to `main`, then `feature/personal-design` is created from that merged commit.

## Safe sequence

1. Edit only `src/styles/tokens.personal.css` and compare the same interactions under a new palette.
2. Replace generic written content without changing layout or route behavior.
3. Replace project-owned placeholder images and stickers with original personal assets.
4. Change the display, body, and monospace font variables together with visual regression.
5. Adjust card, window, icon, and Canvas template language one subsystem at a time.
6. Change information architecture only after content and visual layers are stable.

## Reference boundary

- Do not edit `src/styles/tokens.css` for personal preferences.
- Do not fork the Home state machine, Site Router, window manager, or Canvas engine for visual-only changes.
- Keep `/`, `/#works`, `/#system`, `/works.html`, and `/infinite-canvas.html` operational while personalizing.
- Preserve keyboard, touch, reduced-motion, responsive, and performance contracts.
- Add original content and assets only; do not copy another person's private writing, portraits, logos, or brand materials.

## First personal commit

The first commit on `feature/personal-design` should modify only `src/styles/tokens.personal.css` and its approved visual baselines. This isolates brand-layer learning from product behavior.
