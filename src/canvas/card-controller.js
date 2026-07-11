import { cardCenter, screenToWorld } from './geometry.js';
import { compressImageFile } from './image-utils.js';
import { nextZIndex, removeCard, upsertCard } from './state.js';
import { createCardFromTemplate } from './templates.js';

export function bindCardController(root, elements, api) {
  let drag = null;
  let resize = null;
  let editing = null;
  let activeImageCardId = null;
  let imageRequestSequence = 0;
  const latestImageRequests = new Map();
  let templatePointer = null;

  const finishEditing = () => editing?.element.blur();
  const deleteCard = (card) => {
    if (!window.confirm('确定删除这张卡片吗？')) return;
    const workspace = api.getWorkspace();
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
  };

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
    const resizeHandle = event.target.closest(
      '[data-resize-handle], [data-card-action="resize"]',
    );
    if (resizeHandle) {
      event.stopPropagation();
      if (drag || resize || event.button !== 0) return;
      finishEditing();
      const cardElement = resizeHandle.closest('[data-card-id]');
      const card = api
        .getWorkspace()
        .cards.find((item) => item.id === cardElement?.dataset.cardId);
      if (!card) return;

      const before = structuredClone(card);
      api.setSelection({ type: 'card', id: card.id }, false);
      resizeHandle.setPointerCapture(event.pointerId);
      resize = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        before,
      };
      return;
    }

    if (drag || resize) return;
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
    finishEditing();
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
    if (resize && event.pointerId === resize.pointerId) {
      const workspace = api.getWorkspace();
      const current = workspace.cards.find((card) => card.id === resize.before.id);
      if (!current) return;
      const zoom = workspace.viewport.zoom;
      api.previewCard({
        ...current,
        width: Math.max(180, resize.before.width + (event.clientX - resize.startX) / zoom),
        height: Math.max(120, resize.before.height + (event.clientY - resize.startY) / zoom),
      });
      return;
    }
    if (!drag || event.pointerId !== drag.pointerId) return;

    const workspace = api.getWorkspace();
    const current = workspace.cards.find((card) => card.id === drag.before.id);
    if (!current) return;
    const zoom = workspace.viewport.zoom;
    api.previewCard({
      ...current,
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
      beforePatch: {
        x: finishedDrag.before.x,
        y: finishedDrag.before.y,
        zIndex: finishedDrag.before.zIndex,
      },
      after,
    });
  };

  const finishResize = (event) => {
    if (!resize) return;
    if (Number.isFinite(event.pointerId) && event.pointerId !== resize.pointerId) return;

    const finishedResize = resize;
    resize = null;
    const after = api
      .getWorkspace()
      .cards.find((card) => card.id === finishedResize.before.id);
    api.finishPreview(
      {
        entity: 'card',
        id: finishedResize.before.id,
        before: finishedResize.before,
        beforePatch: {
          width: finishedResize.before.width,
          height: finishedResize.before.height,
        },
        after,
      },
      { refreshLayers: false },
    );
  };

  for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    elements.cardsLayer.addEventListener(eventName, finishDrag);
    elements.cardsLayer.addEventListener(eventName, finishResize);
  }

  elements.cardsLayer.addEventListener('dblclick', (event) => {
    const fieldElement = event.target.closest('.editable');
    if (!fieldElement || editing || drag || resize) return;
    const cardElement = fieldElement.closest('[data-card-id]');
    const card = api
      .getWorkspace()
      .cards.find((item) => item.id === cardElement?.dataset.cardId);
    if (!card) return;

    editing = {
      cardId: card.id,
      field: fieldElement.dataset.field,
      before: structuredClone(card),
      element: fieldElement,
    };
    api.setInteractionMode('editing-text');
    fieldElement.contentEditable = 'true';
    fieldElement.focus();
  });

  elements.cardsLayer.addEventListener('focusout', (event) => {
    if (!editing || event.target !== editing.element) return;
    const finishedEditing = editing;
    editing = null;
    event.target.contentEditable = 'false';
    const current = api
      .getWorkspace()
      .cards.find((card) => card.id === finishedEditing.cardId);
    if (current) {
      const after = {
        ...current,
        content: {
          ...current.content,
          [finishedEditing.field]: event.target.textContent,
        },
      };
      api.previewCard(after);
      api.finishPreview(
        {
          entity: 'card',
          id: after.id,
          before: finishedEditing.before,
          beforePatch: {
            content: {
              [finishedEditing.field]: finishedEditing.before.content?.[
                finishedEditing.field
              ],
            },
          },
          after,
        },
        { refreshLayers: false },
      );
    }
    api.setInteractionMode('idle');
  });

  elements.cardsLayer.addEventListener('input', (event) => {
    if (!editing || event.target !== editing.element) return;
    const current = api
      .getWorkspace()
      .cards.find((card) => card.id === editing.cardId);
    if (!current) return;
    api.previewCard({
      ...current,
      content: {
        ...current.content,
        [editing.field]: event.target.textContent,
      },
    });
  });

  elements.cardsLayer.addEventListener('change', (event) => {
    const fieldElement = event.target.closest('input[data-field]');
    const cardElement = fieldElement?.closest('[data-card-id]');
    const field = fieldElement?.dataset.field;
    const current = api
      .getWorkspace()
      .cards.find((card) => card.id === cardElement?.dataset.cardId);
    if (!fieldElement || !field || !current || current.content?.[field] === fieldElement.value) {
      return;
    }

    const after = {
      ...current,
      content: {
        ...current.content,
        [field]: fieldElement.value,
      },
    };
    api.previewCard(after);
    api.finishPreview(
      {
        entity: 'card',
        id: after.id,
        before: current,
        beforePatch: { content: { [field]: current.content?.[field] } },
        after,
      },
      { refreshLayers: false },
    );
  });

  elements.cardsLayer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && editing?.element === event.target) {
      event.preventDefault();
      event.target.blur();
    }
  });

  window.addEventListener('blur', (event) => {
    finishDrag(event);
    finishResize(event);
    finishEditing();
  });

  elements.cardsLayer.addEventListener('click', (event) => {
    const imageZone = event.target.closest('[data-image-zone]');
    if (imageZone) {
      activeImageCardId = imageZone.closest('[data-card-id]')?.dataset.cardId ?? null;
      if (activeImageCardId) elements.imageInput.click();
      return;
    }

    const deleteButton = event.target.closest(
      '[data-delete-card], [data-card-action="delete"]',
    );
    if (!deleteButton) return;

    const cardElement = deleteButton.closest('[data-card-id]');
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === cardElement?.dataset.cardId);
    if (card) deleteCard(card);
  });

  elements.layerList.addEventListener('click', (event) => {
    const actionElement = event.target.closest('[data-layer-action]');
    const row = actionElement?.closest('[data-layer-id]');
    if (!actionElement || !row) return;
    const workspace = api.getWorkspace();
    const card = workspace.cards.find((item) => item.id === row.dataset.layerId);
    if (!card) return;

    const action = actionElement.dataset.layerAction;
    if (action === 'focus') {
      const rect = elements.viewport.getBoundingClientRect();
      const center = cardCenter(card);
      const zoom = workspace.viewport.zoom;
      api.updateViewport({
        panX: rect.width / 2 - center.x * zoom,
        panY: rect.height / 2 - center.y * zoom,
        zoom,
      });
      api.setSelection({ type: 'card', id: card.id });
      api.refreshMinimap();
      return;
    }
    if (action === 'name') return;
    if (action === 'visibility') {
      const after = { ...card, hidden: !card.hidden };
      api.commitWorkspace(upsertCard(workspace, after), {
        entity: 'card',
        id: card.id,
        before: card,
        beforePatch: { hidden: card.hidden },
        after,
      });
      return;
    }
    if (action === 'delete') deleteCard(card);
  });

  root.ownerDocument.addEventListener('keydown', (event) => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    const activeElement = root.ownerDocument.activeElement;
    if (
      activeElement?.isContentEditable ||
      activeElement?.closest('input, textarea, select, [contenteditable="true"]')
    ) {
      return;
    }
    const selection = api.getSelection();
    if (selection?.type !== 'card') return;
    const card = api
      .getWorkspace()
      .cards.find((item) => item.id === selection.id);
    if (!card) return;
    event.preventDefault();
    deleteCard(card);
  });

  elements.layerList.addEventListener('dblclick', (event) => {
    const name = event.target.closest('[data-layer-action="name"]');
    const row = name?.closest('[data-layer-id]');
    if (!name || !row) return;
    const cardId = row.dataset.layerId;
    const card = api.getWorkspace().cards.find((item) => item.id === cardId);
    if (!card) return;

    const original = card.layerName;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      name.removeEventListener('keydown', onKeydown);
      name.contentEditable = 'false';
      const layerName = name.textContent.trim() || original;
      name.textContent = layerName;
      const workspace = api.getWorkspace();
      const current = workspace.cards.find((item) => item.id === cardId);
      if (!current || layerName === original) return;
      const after = { ...current, layerName };
      api.commitWorkspace(upsertCard(workspace, after), {
        entity: 'card',
        id: cardId,
        before: { ...current, layerName: original },
        beforePatch: { layerName: original },
        after,
      });
    };
    const onKeydown = (keyEvent) => {
      if (keyEvent.key === 'Enter') {
        keyEvent.preventDefault();
        name.blur();
      } else if (keyEvent.key === 'Escape') {
        keyEvent.preventDefault();
        name.textContent = original;
        name.blur();
      }
    };

    name.contentEditable = 'true';
    name.addEventListener('keydown', onKeydown);
    name.addEventListener('blur', finish, { once: true });
    name.focus();
  });

  const applyImage = async (cardId, file) => {
    const startingCard = api.getWorkspace().cards.find((item) => item.id === cardId);
    if (!startingCard) return;
    const previousImageDataUrl = startingCard.content?.imageDataUrl ?? '';
    const requestId = ++imageRequestSequence;
    latestImageRequests.set(cardId, requestId);
    try {
      const imageDataUrl = await compressImageFile(file);
      if (latestImageRequests.get(cardId) !== requestId) return;
      const workspace = api.getWorkspace();
      const current = workspace.cards.find((item) => item.id === cardId);
      if (!current) return;
      const after = {
        ...current,
        content: { ...current.content, imageDataUrl },
      };
      const before = {
        ...current,
        content: { ...current.content, imageDataUrl: previousImageDataUrl },
      };
      api.commitCardImage(after, {
        entity: 'card',
        id: current.id,
        before,
        beforePatch: { content: { imageDataUrl: previousImageDataUrl } },
        after,
      });
    } catch (error) {
      if (latestImageRequests.get(cardId) === requestId) {
        api.showToast(error.message);
      }
    } finally {
      if (latestImageRequests.get(cardId) === requestId) {
        latestImageRequests.delete(cardId);
      }
    }
  };

  elements.imageInput.addEventListener('change', async () => {
    const cardId = activeImageCardId;
    const file = elements.imageInput.files?.[0];
    activeImageCardId = null;
    elements.imageInput.value = '';
    if (cardId && file) await applyImage(cardId, file);
  });

  elements.cardsLayer.addEventListener('dragover', (event) => {
    if (event.target.closest('[data-image-zone]')) event.preventDefault();
  });

  elements.cardsLayer.addEventListener('drop', async (event) => {
    const imageZone = event.target.closest('[data-image-zone]');
    if (!imageZone) return;
    event.preventDefault();
    const cardId = imageZone.closest('[data-card-id]')?.dataset.cardId;
    const file = event.dataTransfer?.files?.[0];
    if (cardId && file) await applyImage(cardId, file);
  });
}
