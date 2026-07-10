# Infinite Canvas Learning Replica Design

**Date:** 2026-07-10
**Status:** Approved design, awaiting written-spec review
**Scope:** First subproject of the larger `hiesther.me` interaction-learning project

## 1. Purpose

Build a private, non-commercial learning replica of the interaction model behind `https://hiesther.me/#system`.

The implementation must reproduce the important user-facing behavior without copying the original source code. It will use generic example content and a similar information structure so the interaction principles remain easy to study. After understanding the mechanics, the owner can replace the visual system and content with an original personal design.

This specification covers only the infinite-canvas subproject. The OS-style homepage, portfolio area, and final site integration will receive separate specifications and implementation plans after this subproject works independently.

## 2. Source Audit Summary

The target website is a static, single-document site with hash-based tabs. Its `#system` tab loads a separate `infinite-canvas.html` file inside an iframe.

The infinite canvas is not rendered with the HTML Canvas API. Its core model is:

- DOM elements for cards and editable content.
- CSS transforms for viewport pan and zoom.
- SVG paths for connections between cards.
- Browser storage for local persistence.

The public Esther Design System supplies visual rules, templates, and components, but it is not the architecture of the website. It uses the CC BY-NC-SA 4.0 license. This project is private and non-commercial, but the implementation will still use generic content and clean-room code rather than copying the source.

## 3. Confirmed Product Decisions

- Use Vanilla JavaScript with Vite for the first implementation.
- Keep the code organized so geometry, state, history, and persistence can later move into a React application.
- Implement the complete desktop feature set rather than a reduced proof of concept.
- Prioritize desktop browsers at widths of 1024 pixels and above.
- Treat mobile and tablet interaction as a later adaptation phase.
- Use generic example cards instead of Esther's personal content.
- Use DOM cards, CSS transforms, and SVG connections.
- Preserve the target interaction idea while correcting incomplete or misleading behavior in the original implementation.

## 4. Goals

The completed subproject must let a user:

- Pan and zoom an effectively unbounded workspace.
- Create cards from six templates.
- Select, move, resize, edit, hide, reveal, and delete cards.
- Upload or drag images into image cards.
- Connect cards with live SVG Bézier paths.
- Navigate through a layer list and minimap.
- Undo completed editing actions.
- Refresh the page and recover the complete saved workspace.
- Understand the implementation by reading small, focused modules.

## 5. Non-Goals

The first subproject will not include:

- React, Next.js, Vue, or a whiteboard framework.
- Accounts, cloud storage, collaboration, or sharing.
- Multiplayer cursors or conflict resolution.
- Freehand drawing or shape-authoring tools.
- Rich-text editing beyond editable card fields.
- Redo history.
- Mobile feature parity.
- The OS homepage, portfolio pages, or final site navigation.

## 6. Architecture

The application has three layers.

### 6.1 State Layer

`canvasState` is the serializable source of truth. It contains the viewport, cards, connections, and durable card properties.

```js
{
  schemaVersion: 1,
  updatedAt: "2026-07-10T00:00:00.000Z",
  viewport: {
    panX: 0,
    panY: 0,
    zoom: 1
  },
  cards: [
    {
      id: "card-1",
      type: "basic",
      x: 320,
      y: 180,
      width: 320,
      height: 220,
      zIndex: 1,
      hidden: false,
      content: {},
      appearance: {}
    }
  ],
  connections: [
    {
      id: "connection-1",
      from: "card-1",
      to: "card-2",
      color: "blue"
    }
  ]
}
```

Temporary interface state, such as the open template picker and current pointer operation, is not persisted.

### 6.2 Interaction and Geometry Layer

The engine owns:

- Screen-to-world and world-to-screen coordinate conversion.
- Pointer-centered zoom calculations.
- Canvas panning.
- Card dragging and resizing.
- Connection endpoint and Bézier control-point calculations.
- Interaction-mode transitions.
- Undo command creation and application.

Geometry functions must be pure wherever practical so they can be unit tested and reused during a future React migration.

### 6.3 DOM and SVG View Layer

The view layer renders:

- The fixed toolbar.
- The fixed layer panel and minimap.
- The dot-grid viewport.
- The transformed world container.
- DOM cards.
- SVG connections.
- The template picker, zoom dock, help text, and status toasts.

The world container is the only large region that receives the viewport transform. Cards and SVG connections share the same world coordinate system.

## 7. Rendering and Performance Strategy

Dragging and zooming must feel immediate. The application will therefore use a pragmatic hybrid model:

- During `pointermove`, update the affected DOM transform, SVG paths, and in-memory state directly.
- On `pointerup`, commit the final action to undo history and schedule persistence.
- Do not rebuild the complete card DOM on every pointer frame.
- Structural changes such as create and delete use focused render functions.
- Update only affected connections while a card moves or resizes.

The first performance target is smooth interaction with approximately 30 cards and 40 connections on a normal laptop.

## 8. Page Layout

```text
┌─────────────────────────────────────────────────────────────┐
│ Toolbar: brand | add | connect | undo | save               │
├──────────────┬──────────────────────────────────────────────┤
│ Layer panel  │                                              │
│              │                Canvas viewport               │
│ Layer list   │                                              │
│ Visibility   │       SVG connections + DOM cards            │
│ Focus/delete │                                              │
│              │                                              │
│ Minimap      │                              Zoom/save dock  │
└──────────────┴──────────────────────────────────────────────┘
```

- Toolbar height remains fixed.
- Layer panel remains fixed and outside the transformed world.
- The canvas viewport consumes the remaining window area.
- The zoom dock remains fixed in the lower-right corner.
- New cards are created at the center of the current viewport.
- Card coordinates are not restricted to a fixed world rectangle.
- The grid is calculated from pan and zoom so it remains visually crisp.

## 9. Interaction State Model

The interface uses one mutually exclusive interaction mode:

- `idle`
- `panning`
- `dragging-card`
- `resizing-card`
- `editing-text`
- `connecting`

Selection is independent from the interaction mode and may reference either one card or one connection.

Pointer handling uses this priority:

1. Resize handle.
2. Active connection mode.
3. Editable field.
4. Card drag surface.
5. Empty canvas pan surface.

`Escape` returns the interface to a safe idle mode. `pointercancel` and window-focus loss must also terminate the current gesture safely.

## 10. Complete Feature Set

### 10.1 Viewport

- Pan by dragging empty canvas space.
- Zoom around the pointer location with the mouse wheel.
- Clamp zoom between 15% and 300%.
- Provide zoom-in, zoom-out, and fit-to-view controls.
- Keep cards and connections aligned at every zoom level.

### 10.2 Card Templates

Provide six templates:

1. Basic text card.
2. Quote card.
3. Image card.
4. Sticky note.
5. Dark card.
6. Link card.

Every template must map to a serializable content object rather than arbitrary saved DOM markup.

### 10.3 Card Operations

- Create a card at the viewport center.
- Select and raise a card to the active layer.
- Drag a card in world coordinates.
- Resize a card with minimum dimensions.
- Double-click editable fields to enter text-edit mode.
- Delete a card after confirmation.
- Hide and reveal a card from the layer panel.
- Rename the corresponding layer item.

### 10.4 Images

- Accept image files through a picker or drag and drop.
- Reject unsupported file types.
- Resize images to a maximum edge of approximately 1600 pixels.
- Compress to WebP or JPEG before persistence.
- Allow an existing image to be replaced.

### 10.5 Connections

- Toggle an explicit connection mode.
- Start from one card and show a temporary line toward the pointer.
- Complete the connection on a different card.
- Reject self-connections and duplicate connections.
- Recalculate edge points and Bézier paths when connected cards move or resize.
- Allow a connection to be selected and deleted with the Delete key.
- Deleting a connection must be undoable.

### 10.6 Layers and Minimap

- List all cards in z-order.
- Click a layer to center its card in the viewport.
- Rename, hide, reveal, or delete a card from its layer row.
- Show card bounds and the current viewport in the minimap.
- Click the minimap to navigate.

### 10.7 Shortcuts

- `Ctrl/Cmd + Z`: undo.
- `Delete` or `Backspace`: delete the selected card or connection when not editing text.
- `Escape`: exit editing or connection mode and clear transient interaction state.

## 11. Intentional Improvements Over the Reference

The reimplementation will not preserve visible defects from the reference:

- The layer eye control will actually hide and reveal cards.
- Persistence will include created cards, deleted cards, connections, viewport, z-order, visibility, content, and appearance.
- Connections will have an explicit selection and deletion path.
- Pointer Events will unify mouse and future touch handling instead of maintaining unrelated gesture implementations.
- Uploaded images will be compressed before storage.

These changes preserve the expected user experience while making the learning implementation internally coherent.

## 12. Undo Model

Each completed operation creates one reversible command with a type, target, and before/after payload.

Undoable operations include:

- Card creation.
- Card movement.
- Card resizing.
- Text editing.
- Image replacement.
- Visibility changes.
- Card deletion, including associated connections.
- Connection creation and deletion.

Continuous pointer movement becomes one history entry on `pointerup`. Text editing becomes one entry when editing ends. The history holds at most 50 entries and is not persisted across reloads. Redo is intentionally excluded.

## 13. Persistence

- Save to a versioned localStorage key.
- Schedule automatic saving approximately 300 milliseconds after a committed state change.
- Provide an explicit save button for immediate saving and visible feedback.
- Restore the last valid workspace on load.
- Load a generic seed workspace when no saved state exists.
- Do not persist transient selection, open popovers, or undo history.

The serializer must write data objects, not `outerHTML`, so saved state remains testable and migratable.

## 14. Error Handling

- Invalid saved JSON: retain the raw value when possible, load the seed workspace, and show a recovery message.
- Unsupported schema version: do not guess; show a reset/recovery message.
- Connections referencing missing cards: remove them during validation.
- Unsupported or undecodable images: reject them and show the reason.
- Storage quota failure: keep the current session usable and show an unsaved/error state.
- Interrupted gestures: restore a valid idle interaction mode.
- Invalid card dimensions or coordinates: normalize them during state validation.

The application is fully local, so it has no network-error state in this subproject.

## 15. Testing Strategy

### 15.1 Unit Tests

Cover:

- Screen/world coordinate conversion.
- Pointer-centered zoom.
- Zoom clamping.
- Card edge intersection and connection curves.
- State validation and orphan-connection removal.
- Undo command application.
- Serialization and restoration.

### 15.2 Browser Interaction Tests

Cover:

- Pan and zoom.
- Create each template.
- Drag, resize, edit, hide, reveal, and delete a card.
- Upload and replace an image.
- Create and delete a connection.
- Navigate through layers and minimap.
- Undo each destructive action.
- Refresh and restore a complete workspace.
- Ensure text editing does not drag a card.
- Ensure card dragging does not pan the canvas.

### 15.3 Visual QA

Verify at:

- 1024 × 720.
- 1280 × 720.
- 1440 × 900.

Check card readability, fixed-control placement, selection visibility, grid clarity, minimap legibility, and the absence of clipped critical controls.

## 16. Acceptance Criteria

The subproject is complete when all of the following are true:

- A user can start from the seed workspace or create a workspace from cards.
- All six templates can be created and edited.
- Pan, zoom, drag, resize, and connection interactions remain aligned and conflict-free.
- Every destructive editing operation can be undone once it is completed.
- A full workspace survives a browser refresh without losing cards, content, images, connections, visibility, z-order, or viewport.
- Corrupt or invalid data cannot leave the interface in a broken state.
- The interface remains usable at the three desktop QA sizes.
- Approximately 30 cards and 40 connections can be manipulated without obvious interaction lag on a normal laptop.

## 17. Later React Migration

After the Vanilla version is understood and stable:

- Keep state schemas, validators, geometry functions, undo commands, and persistence modules.
- Replace DOM render functions with React components.
- Replace imperative structural rendering with component state and hooks.
- Keep imperative pointer-frame updates only where profiling shows they remain necessary.

React migration is a separate project, not part of this implementation plan.

## 18. Larger Project Sequence

After the infinite canvas is complete:

1. Specify and implement the OS-style homepage state machine.
2. Specify and implement the portfolio/blog content structure.
3. Integrate the three site areas with shared navigation and visual tokens.
4. Replace generic study visuals with an original personal design system.
