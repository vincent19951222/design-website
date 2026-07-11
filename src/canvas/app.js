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
import { loadWorkspace, saveWorkspace } from './persistence.js';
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
  let loaded;
  try {
    loaded = loadWorkspace(window.localStorage);
  } catch {
    loaded = {
      workspace: createSeedWorkspace(),
      recovered: false,
      error: 'read',
      backupSucceeded: false,
    };
  }
  let workspace = loaded.workspace;
  let selection = null;
  let interactionMode = 'idle';
  let dirty = false;
  let recoveryNeedsPersist =
    (loaded.error === 'corrupt' || loaded.error === 'unsupported') &&
    loaded.backupSucceeded === true;
  let saveTimer = null;
  let toastTimer = null;
  const history = createHistory(50);

  const render = () => {
    renderWorkspace(elements, workspace, selection);
    updateMinimap(elements, workspace);
  };
  const updateUndoButton = () => {
    elements.undoButton.disabled = history.size() === 0;
  };
  const setSaveStatus = (message) => {
    elements.saveStatus.innerHTML = `<span></span> ${message}`;
  };
  const showToast = (message) => {
    elements.toast.textContent = message;
    elements.toast.hidden = false;
    if (toastTimer !== null) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elements.toast.hidden = true;
      toastTimer = null;
    }, 2400);
  };
  const persistNow = ({ explicit = false } = {}) => {
    if (saveTimer !== null) {
      window.clearTimeout(saveTimer);
      saveTimer = null;
    }
    const result = saveWorkspace(window.localStorage, workspace);
    if (result.ok) {
      workspace = result.workspace;
      dirty = false;
      recoveryNeedsPersist = false;
      setSaveStatus('已保存');
      return;
    }
    if (explicit) dirty = true;
    setSaveStatus('尚未保存');
    showToast(
      result.error === 'quota' ? '存储空间不足，无法保存' : '保存失败，请稍后重试',
    );
  };
  const scheduleSave = () => {
    dirty = true;
    setSaveStatus('保存中…');
    if (saveTimer !== null) window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persistNow, 300);
  };
  const undo = () => {
    const next = history.undo(workspace);
    if (next === workspace) return;
    workspace = next;
    selection = null;
    renderWorkspace(elements, workspace, selection);
    updateMinimap(elements, workspace);
    updateUndoButton();
    scheduleSave();
  };
  render();

  if (loaded.error === 'corrupt') {
    setSaveStatus('尚未保存');
    showToast('存档损坏，已恢复默认内容');
  } else if (loaded.error === 'unsupported') {
    setSaveStatus('尚未保存');
    showToast('存档版本不受支持，已恢复默认内容');
  } else if (loaded.error === 'read') {
    setSaveStatus('尚未保存');
    showToast('存档读取失败，已恢复默认内容');
  }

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
      scheduleSave();
    },
  };

  const controllerApi = {
    getWorkspace: () => workspace,
    getSelection: () => selection,
    getInteractionMode: () => interactionMode,
    setInteractionMode(mode) {
      interactionMode = mode;
    },
    showToast,
    setSelection(next, rerender = true) {
      const nextSelection = next === null ? null : structuredClone(next);
      const selectionChanged =
        selection?.type !== nextSelection?.type || selection?.id !== nextSelection?.id;
      selection = nextSelection;
      if (rerender) {
        render();
        return;
      }
      if (!selectionChanged) return;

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
      scheduleSave();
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
      scheduleSave();
    },
    commitCardImage(card, command) {
      workspace = upsertCard(workspace, card);
      history.push(command);
      updateCardImage(elements, card);
      updateUndoButton();
      scheduleSave();
    },
    commitWorkspace(next, command) {
      workspace = normalizeWorkspace(structuredClone(next));
      history.push(command);
      render();
      updateUndoButton();
      scheduleSave();
    },
  };

  bindViewportController(elements, controllerApi);
  bindCardController(root, elements, controllerApi);
  bindConnectionController(root, elements, controllerApi);
  bindMinimap(elements, controllerApi);
  elements.undoButton.addEventListener('click', undo);
  elements.app.querySelector('[data-action="save"]').addEventListener('click', () => {
    persistNow({ explicit: true });
  });
  window.addEventListener('pagehide', () => {
    if (dirty || recoveryNeedsPersist) persistNow();
  });
  root.ownerDocument.addEventListener('keydown', (event) => {
    if (
      event.key.toLowerCase() !== 'z' ||
      (!event.ctrlKey && !event.metaKey) ||
      event.shiftKey
    ) {
      return;
    }
    const activeElement = root.ownerDocument.activeElement;
    if (
      activeElement?.isContentEditable ||
      activeElement?.closest('input, textarea, select, [contenteditable="true"]')
    ) {
      return;
    }
    event.preventDefault();
    undo();
  });
  updateUndoButton();
  if (import.meta.env.DEV) window.__canvasApp = publicApi;
  return publicApi;
}
