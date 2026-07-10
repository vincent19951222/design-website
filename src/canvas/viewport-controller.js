import { fitViewport, zoomAtPoint } from './geometry.js';

export function bindViewportController(elements, api) {
  let gesture = null;

  elements.viewport.addEventListener('pointerdown', (event) => {
    if (
      event.button !== 0 ||
      event.target.closest(
        '.canvas-card, .connection, .canvas-connection, .template-picker, .zoom-dock, .canvas-toast, button, input, [contenteditable]',
      )
    ) {
      return;
    }

    const before = structuredClone(api.getWorkspace().viewport);
    gesture = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      before,
    };
    elements.viewport.setPointerCapture(event.pointerId);
  });

  elements.viewport.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;

    api.updateViewport({
      ...gesture.before,
      panX: gesture.before.panX + event.clientX - gesture.startX,
      panY: gesture.before.panY + event.clientY - gesture.startY,
    });
  });

  const finishGesture = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;

    const current = structuredClone(api.getWorkspace().viewport);
    api.commitViewport(gesture.before, current);
    gesture = null;
  };

  elements.viewport.addEventListener('pointerup', finishGesture);
  elements.viewport.addEventListener('pointercancel', finishGesture);
  window.addEventListener('blur', () => {
    gesture = null;
  });

  elements.viewport.addEventListener(
    'wheel',
    (event) => {
      if (event.deltaY === 0) return;

      event.preventDefault();
      const before = structuredClone(api.getWorkspace().viewport);
      const rect = elements.viewport.getBoundingClientRect();
      const pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      const factor = event.deltaY < 0 ? 1.08 : 0.92;
      const next = zoomAtPoint(before, pointer, before.zoom * factor);
      api.updateViewport(next);
      api.commitViewport(before, next);
    },
    { passive: false },
  );

  const zoomFromCenter = (factor) => {
    const before = structuredClone(api.getWorkspace().viewport);
    const rect = elements.viewport.getBoundingClientRect();
    const center = { x: rect.width / 2, y: rect.height / 2 };
    const next = zoomAtPoint(before, center, before.zoom * factor);
    api.updateViewport(next);
    api.commitViewport(before, next);
  };

  elements.app.querySelector('[data-action="zoom-in"]').addEventListener('click', () => {
    zoomFromCenter(1.15);
  });
  elements.app.querySelector('[data-action="zoom-out"]').addEventListener('click', () => {
    zoomFromCenter(1 / 1.15);
  });
  elements.app.querySelector('[data-action="zoom-fit"]').addEventListener('click', () => {
    const before = structuredClone(api.getWorkspace().viewport);
    const rect = elements.viewport.getBoundingClientRect();
    const cards = api.getWorkspace().cards.filter((card) => !card.hidden);
    const next = fitViewport(cards, { width: rect.width, height: rect.height });
    api.updateViewport(next);
    api.commitViewport(before, next);
  });
}
