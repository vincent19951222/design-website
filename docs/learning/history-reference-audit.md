# Stage Four History Reference Audit

## Audit conditions

The three public routes were inspected on 2026-07-15 with Windows Chromium at 1440×900 and 390×844. Each route returned HTTP 200 and kept its requested final URL. The audit recorded structure, typography, color, responsive behavior, interaction shape, resource dependencies, and console failures. Temporary full-page screenshots remain only in the Git-ignored reference directory and are not linked from this document.

## Interface Archive V1

### Availability

`https://hiesther.me/website-ver1.html` returned HTTP 200 without a redirect. The page loaded its primary structure, while one custom display-font request returned 404 and the browser used its fallback stack.

### Desktop composition

At 1440×900 the document was 5,011px tall with seven full-width regions. A dark terminal-led opening was followed by a light narrative region, a full yellow statement region, a light projects region, a warm collection strip, and a dark contact and footer ending. The opening occupied one viewport and the later regions used large vertical gaps rather than a dense card grid.

### Mobile composition

At 390×844 the document was 5,633px tall. Every top-level region measured 390px wide and document overflow was 0px. The desktop sequence remained intact in one natural column. Large linked blocks became touch-friendly full-width targets, while the two compact footer links remained about 26px high.

### Type, color, and spacing relationships

The loaded stacks included Noto Sans SC, Caveat, Inter, Huiwen Mincho, and Xiaolai. The dominant relationship was near-black and deep navy against warm off-white, with yellow as the only large accent field. The page used no image elements, buttons, or form inputs; its visible interaction was limited to nine links. Editorial whitespace and strong full-width color changes carried more hierarchy than borders or elevated cards.

### Approved local interpretation

The local V1 archive will keep the warm paper, deep blue type, yellow marking, handwritten note, and asymmetric editorial rhythm. It will replace the public terminal and personal narrative with original generic learning content, use the approved shared History navigation, and avoid copying source text, links, or identity assets.

### Scope conclusion

The reference remains suitable for a static editorial archive. The approved S4-B5C scope remains valid.

## Interface Archive V2

### Availability

`https://hiesther.me/website-ver2.html` returned HTTP 200 without a redirect. Its embedded Canvas request returned 404, so the iframe displayed the public site's own unavailable state while the parent page continued to render.

### Desktop composition

At 1440×900 the document was 5,400px tall. Its main layers were a transition overlay, a 900px terminal-device Hero, a 900px dark Canvas region, a 3,600px exit narrative, and a 900px loop overlay. The visible page alternated a precise device frame, a failed embedded state, a compact three-column capability summary, and a long return sequence.

### Mobile composition

At 390×844 the document was 5,064px tall and document overflow was 0px. Every main layer collapsed to the viewport width. The reference exposed one 32×32 close button, two compact 15px-high links, and one 46px-high return link; the local page will use the stricter approved 44px minimum for every visible control.

### Type, color, and spacing relationships

The loaded stacks included Caveat, Fira Code, Inter, and Noto Sans SC. Cream and deep ink formed the primary contrast, while muted yellow and cyan acted as small system signals. The composition used one iframe, one button, three links, no form inputs, and no image elements. System labels, thin rules, and ordered columns supplied structure without glow or glass effects.

### Approved local interpretation

The local V2 archive will use the approved dark ink canvas, cream type, restrained yellow and cyan signals, modular grid, and Fira Code labels. It will remain a static archive with original content. It will not restore the iframe, terminal launch, exit scroll sequence, or return loop.

### Scope conclusion

The failed public iframe does not block the approved original static fallback. The approved S4-B5C scope remains valid.

## Hero Type Playground

### Availability

`https://hiesther.me/hero-playground.html` returned HTTP 200 without a redirect. The main page rendered, while one custom display-font request returned 404 and fell back to the available font stack.

### Direction count and page navigation

The public page displayed five simultaneous directions labeled A through E after an introductory region. Its navigation contained six page anchors: one for the introduction and one for each direction. The initial DOM contained seven links, zero buttons, zero form inputs, zero editable controls, and no image elements. It was therefore a long comparison page rather than a discrete variant switch.

### Simultaneous compositions and dynamic behaviors

Direction A used a conversation arrangement, B used a left-right split, C used a full-screen title that shrank with scroll, D used a hover-flip card, and E used a terminal typing sequence. These compositions were all present in the same document. The public inline script contained scroll, flip, and typing behavior; none of those behaviors were controlled by an accessible variant button group.

### Desktop composition

At 1440×900 the document was 6,300px tall. The introduction, A, B, D, and E each occupied 900px, while C occupied 1,800px for its scroll-linked sequence. Warm off-white and yellow alternated across the first five regions, with the terminal direction closing on deep ink. Large whitespace and type scale made each direction read as a separate full-viewport study.

### Mobile composition

At 390×844 the document was 6,226px tall and document overflow was 0px. The introduction expanded to 1,162px, A, B, D, and E each occupied 844px, and C occupied 1,688px. The six navigation anchors were approximately 26px high and the final content link was 40px high, both below the approved local 44px control minimum.

### Approved local interpretation

The public five-direction structure is factual visual and information-architecture evidence only. The local page will expose exactly `editorial`, `index`, `signal`, and `quiet` in one fixed live stage with real buttons, `aria-pressed`, click and keyboard switching, focus following, a deterministic `editorial` default, and no persistence. It will not recreate the A-E anchors, long scroll sequence, flip card, or terminal typing behavior.

### Scope conclusion

The approved four-variant local contract is the explicit reference-only interpretation selected by the user. The approved S4-B5C scope remains valid.

## Cross-page conclusions

The references share warm off-white, deep ink, yellow accents, strong typographic contrast, full-width sections, and generous vertical rhythm. V1 reads as a freer editorial sequence, V2 adds system labels and ordered columns, and the Hero page demonstrates that each typographic direction should be materially distinct. None of the pages requires copied imagery for the approved local interpretation. Public font and iframe failures reinforce the decision to use project-owned dependencies and deterministic local fallbacks.

## Asset and content policy

The implementation will use only original generic learning content, project-owned font packages, and CSS-generated lines, fields, and blocks. Public screenshots, personal copy, names, contact details, external links, logos, portraits, emojis, and brand graphics will not enter product files or visual baselines. The public URLs may appear only as source evidence in this audit.
