import { applyViewport, renderShell, renderWorkspace } from './render.js';
import { clampZoom } from './geometry.js';
import { createSeedWorkspace, normalizeWorkspace } from './state.js';
import { bindViewportController } from './viewport-controller.js';

export function createCanvasApp(root) {
  const elements = renderShell(root);
  let workspace = createSeedWorkspace();
  let selection = null;

  const render = () => renderWorkspace(elements, workspace, selection);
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
      render();
    },
  };

  const controllerApi = {
    getWorkspace: () => workspace,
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
    },
    // Viewport movement is intentionally excluded from Ctrl+Z history.
    commitViewport() {},
  };

  bindViewportController(elements, controllerApi);
  if (import.meta.env.DEV) window.__canvasApp = publicApi;
  return publicApi;
}
