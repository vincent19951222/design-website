import { bindCardController } from './card-controller.js';
import { bindConnectionController } from './connection-controller.js';
import { clampZoom } from './geometry.js';
import { createHistory } from './history.js';
import {
  bindMinimap,
  updateMinimap,
  updateMinimapCard,
  updateMinimapViewport,
} from './minimap.js';
import {
  applyViewport,
  renderLayers,
  renderShell,
  renderWorkspace,
  updateCardConnections,
  updateCardImage,
} from './render.js';
import { createSeedWorkspace, normalizeWorkspace, upsertCard } from './state.js';
import { bindViewportController } from './viewport-controller.js';

export function createCanvasApp(root) {
  const elements = renderShell(root);
  let workspace = createSeedWorkspace();
  let selection = null;
  let interactionMode = 'idle';
  const history = createHistory(50);

  const render = () => {
    renderWorkspace(elements, workspace, selection);
    updateMinimap(elements, workspace);
  };
  const updateUndoButton = () => {
    elements.undoButton.disabled = history.size() === 0;
  };
  render();

  elements.addCardButton.addEventListener('click', () => {
    elements.templatePicker.hidden = !elements.templatePicker.hidden;
    elements.addCardButton.classList.toggle('is-active', !elements.templatePicker.hidden);
  });

  const publicApi = {
    getState: () => structuredClone(workspace),
    getSelection: () => (selection === null ? null : structuredClone(selection)),
    replaceState(nextWorkspace) {
      workspace = normalizeWorkspace(structuredClone(nextWorkspace));
      history.clear();
      selection = null;
      updateUndoButton();
      render();
    },
  };

  const controllerApi = {
    getWorkspace: () => workspace,
    getSelection: () => selection,
    getInteractionMode: () => interactionMode,
    setInteractionMode(mode) {
      interactionMode = mode;
    },
    showToast(message) {
      elements.toast.textContent = message;
      elements.toast.hidden = false;
    },
    setSelection(next, rerender = true) {
      selection = next === null ? null : structuredClone(next);
      if (rerender) {
        render();
        return;
      }

      for (const cardElement of elements.cardsLayer.querySelectorAll('[data-card-id]')) {
        cardElement.classList.toggle(
          'is-selected',
          selection?.type === 'card' && selection.id === cardElement.dataset.cardId,
        );
      }
      for (const path of elements.connectionsSvg.querySelectorAll('[data-connection-id]')) {
        path.classList.toggle(
          'is-selected',
          selection?.type === 'connection' && selection.id === path.dataset.connectionId,
        );
      }
      renderLayers(elements, workspace, selection);
    },
    updateViewport(viewport) {
      workspace = {
        ...workspace,
        viewport: {
          panX: Number.isFinite(viewport.panX) ? viewport.panX : workspace.viewport.panX,
          panY: Number.isFinite(viewport.panY) ? viewport.panY : workspace.viewport.panY,
          zoom: Number.isFinite(viewport.zoom) ? clampZoom(viewport.zoom) : workspace.viewport.zoom,
        },
      };
      applyViewport(elements, workspace.viewport);
      updateMinimapViewport(elements, workspace);
    },
    refreshMinimap() {
      updateMinimap(elements, workspace);
    },
    // Viewport movement is intentionally excluded from Ctrl+Z history.
    commitViewport() {},
    previewCard(card) {
      workspace = upsertCard(workspace, card);
      const cardElement = elements.cardsLayer.querySelector(
        `[data-card-id="${CSS.escape(card.id)}"]`,
      );
      if (cardElement) {
        cardElement.style.left = `${card.x}px`;
        cardElement.style.top = `${card.y}px`;
        cardElement.style.width = `${card.width}px`;
        cardElement.style.height = `${card.height}px`;
        cardElement.style.zIndex = String(card.zIndex);
      }
      updateCardConnections(elements, workspace, card.id);
      updateMinimapCard(elements, workspace, card.id);
    },
    finishPreview(command, { refreshLayers = true } = {}) {
      history.push(command);
      if (refreshLayers) renderLayers(elements, workspace, selection);
      updateMinimap(elements, workspace);
      updateUndoButton();
    },
    commitCardImage(card, command) {
      workspace = upsertCard(workspace, card);
      history.push(command);
      updateCardImage(elements, card);
      updateUndoButton();
    },
    commitWorkspace(next, command) {
      workspace = normalizeWorkspace(structuredClone(next));
      history.push(command);
      render();
      updateUndoButton();
    },
  };

  bindViewportController(elements, controllerApi);
  bindCardController(root, elements, controllerApi);
  bindConnectionController(root, elements, controllerApi);
  bindMinimap(elements, controllerApi);
  updateUndoButton();
  if (import.meta.env.DEV) window.__canvasApp = publicApi;
  return publicApi;
}
