import { screenToWorld } from './geometry.js';
import { nextZIndex, removeCard, upsertCard } from './state.js';
import { createCardFromTemplate } from './templates.js';

export function bindCardController(root, elements, api) {
  let drag = null;
  let templatePointer = null;

  elements.templatePicker.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('[data-template-type]')) return;
    templatePointer = { x: event.clientX, y: event.clientY, moved: false };
  });

  elements.templatePicker.addEventListener('pointermove', (event) => {
    if (!templatePointer) return;
    templatePointer.moved =
      Math.hypot(event.clientX - templatePointer.x, event.clientY - templatePointer.y) > 5;
  });

  elements.templatePicker.addEventListener('click', (event) => {
    const option = event.target.closest('[data-template-type]');
    if (!option) return;
    if (templatePointer?.moved) {
      templatePointer = null;
      return;
    }
    templatePointer = null;

    const workspace = api.getWorkspace();
    const rect = elements.viewport.getBoundingClientRect();
    const center = screenToWorld(
      { x: rect.width / 2, y: rect.height / 2 },
      workspace.viewport,
    );
    const card = createCardFromTemplate(option.dataset.templateType, center);
    card.zIndex = nextZIndex(workspace);

    api.commitWorkspace(upsertCard(workspace, card), {
      entity: 'card',
      id: card.id,
      before: null,
      after: card,
    });
    api.setSelection({ type: 'card', id: card.id });
    elements.templatePicker.hidden = true;
    elements.addCardButton.classList.remove('is-active');
  });

  elements.cardsLayer.addEventListener('pointerdown', (event) => {
    if (drag) return;
    if (api.getInteractionMode() === 'connecting') return;
    if (event.button !== 0) return;
    if (
      event.target.closest(
        '[data-delete-card], [data-card-action="delete"], [data-resize-handle], [data-card-action="resize"], .editable, [contenteditable], input, [data-image-zone]',
      )
    ) {
      return;
    }

    const cardElement = event.target.closest('[data-card-id]');
    if (!cardElement) return;
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === cardElement.dataset.cardId);
    if (!card) return;

    const before = structuredClone(card);
    const raised = { ...card, zIndex: nextZIndex(workspace) };
    api.previewCard(raised);
    api.setSelection({ type: 'card', id: raised.id }, false);
    cardElement.setPointerCapture(event.pointerId);
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      before,
      raised,
    };
  });

  elements.cardsLayer.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.pointerId) return;

    const zoom = api.getWorkspace().viewport.zoom;
    api.previewCard({
      ...drag.raised,
      x: drag.raised.x + (event.clientX - drag.startX) / zoom,
      y: drag.raised.y + (event.clientY - drag.startY) / zoom,
    });
  });

  const finishDrag = (event) => {
    if (!drag) return;
    if (Number.isFinite(event.pointerId) && event.pointerId !== drag.pointerId) return;

    const finishedDrag = drag;
    drag = null;
    const after = api
      .getWorkspace()
      .cards.find((card) => card.id === finishedDrag.before.id);
    api.finishPreview({
      entity: 'card',
      id: finishedDrag.before.id,
      before: finishedDrag.before,
      after,
    });
  };

  elements.cardsLayer.addEventListener('pointerup', finishDrag);
  elements.cardsLayer.addEventListener('pointercancel', finishDrag);
  elements.cardsLayer.addEventListener('lostpointercapture', finishDrag);
  window.addEventListener('blur', finishDrag);

  elements.cardsLayer.addEventListener('click', (event) => {
    const deleteButton = event.target.closest(
      '[data-delete-card], [data-card-action="delete"]',
    );
    if (!deleteButton) return;

    const cardElement = deleteButton.closest('[data-card-id]');
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === cardElement?.dataset.cardId);
    if (!card || !window.confirm('确定删除这张卡片吗？')) return;

    const relatedConnectionsBefore = workspace.connections.filter(
      (connection) => connection.from === card.id || connection.to === card.id,
    );
    api.commitWorkspace(removeCard(workspace, card.id), {
      entity: 'card',
      id: card.id,
      before: card,
      after: null,
      relatedConnectionsBefore,
    });
    api.setSelection(null);
  });
}
