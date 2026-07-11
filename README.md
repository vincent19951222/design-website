# Infinite Canvas Learning Lab

A desktop-first, editorial paper canvas built with vanilla JavaScript. It supports movable and resizable DOM cards, SVG connections, zooming and panning, a minimap, undo history, and local persistence. The accepted desktop range starts at 1024px.

## Run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

## Verify

```sh
npm test
npm run test:e2e
npm run test:visual
npm run build
```

Visual regression covers the clean canvas at 1024x720, 1280x720, and 1440x900, plus the template picker at 1280x720.

### Visual regression environment

The approved pixel baselines use Playwright's bundled Chromium on Windows with the exact self-hosted Fontsource versions pinned in `package.json`. Linux and macOS font rasterization are not treated as pixel-identical; running visual regression on either platform requires explicitly generating, reviewing, and approving a platform-specific baseline.

## Architecture

- `src/canvas/state.js` defines the version 1 workspace, normalization, and card collection updates.
- `src/canvas/geometry.js` contains coordinate conversion, zoom, connection paths, and viewport fitting.
- `src/canvas/history.js` records reversible card and connection commands.
- `src/canvas/persistence.js` loads, validates, recovers, and saves the local workspace.
- `src/canvas/viewport-controller.js` handles canvas pan and zoom gestures.
- `src/canvas/card-controller.js` handles card creation, dragging, resizing, editing, images, visibility, and deletion.
- `src/canvas/connection-controller.js` handles connection creation, selection, and deletion.
- `src/canvas/minimap.js` renders the overview and synchronizes minimap navigation.
- `src/canvas/image-utils.js` validates and compresses image uploads.
- `src/canvas/render.js` owns the DOM and SVG render/update functions; `src/canvas/app.js` coordinates state, controllers, history, persistence, and rendering.

## Performance Check

Run the focused automated scenario with:

```sh
npx playwright test tests/e2e/performance.spec.js
```

The test loads a real version 1 workspace containing exactly 30 cards and 40 unique undirected connections. It repeatedly drags a connected card, zooms with the wheel, and pans on blank canvas for roughly ten seconds. It verifies that the cards layer is not rebuilt, connected visual and hit paths remain synchronized, connection geometry changes during dragging, state and DOM geometry agree, and no browser long task overlapping a direct-manipulation window exceeds 100ms. The full E2E script runs this performance case separately with one worker so other browser tests cannot distort the timing gate. Browsers without `longtask` support report that metric as unsupported while still running the DOM and response checks.

## Learning Boundary

This is a private, non-commercial clean-room learning project. All sample content is generic; it does not copy Esther's personal text, images, or other personal assets.
