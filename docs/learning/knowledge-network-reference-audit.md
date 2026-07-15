# Knowledge Network Reference Audit

## Audit Context

- Source: `https://hiesther.me/tutorials/09-心理学书库知识网络.html`
- Audited viewports: 1440×900 and 390×844
- Purpose: structure, interaction-scale, and visual-relationship reference only
- Product-content policy: no personal copy, books, quotes, avatar, logo, screenshots, or brand assets are copied into the local product

## Availability

The public route returned successfully at its requested URL with the title “不二的书架 — 心理学书库知识网络”. It exposed two top-level modes: a branded bookshelf and a concept network. The local Stage 4 route intentionally implements only the approved knowledge-network experience.

## Desktop Findings

- The network is the dominant visual surface inside a restrained page shell.
- The current network shows roughly thirty-four concept nodes, with two primary color families, varied size, short labels, and light relationship lines.
- Selecting a node emphasizes its immediate relationships, reduces unrelated emphasis, and opens a floating lower-right detail panel containing related source material.
- The public page does not expose an approved category-filter contract suitable for direct reuse; the local product adds an original accessible category fieldset defined by the B5A Spec.
- The local interpretation replaces the floating overlay with a persistent side inspector so detail does not obscure the central graph.
- The audited interaction did not require editing, live data, free node dragging, or a complex zoom workflow to preserve the core relationship-exploration experience.

## Mobile Findings

- The public page compresses and clips the desktop graph inside the narrow viewport instead of presenting a semantic reflow.
- Labels overlap, edge density remains high, some content falls outside the readable area, and scanning order becomes unclear.
- The selected-node detail panel is wider than the useful mobile content area and obscures most of the graph.
- The local product deliberately replaces this behavior with a filtered semantic concept list and one expanded concept at a time.

## Approved Local Interpretation

- One original route with no bookshelf mode.
- Sixteen fixed learning-concept nodes, twelve generic learning resources, four categories, and twenty deterministic edges.
- HTML buttons above an SVG edge layer.
- Category filtering, one active concept, a side inspector, background pan, and Reset view on desktop.
- A semantic filtered list on mobile.
- No graph library, force simulation, zoom, node editing, persistence, or network data.

## Scope Conclusion

The fresh audit remains compatible with the approved B5A Spec. The page produced zero console errors during the audited desktop and mobile interactions. Public reference screenshots remain ignored local evidence and are not product assets.
