import { applyViewport, renderShell, renderWorkspace } from './render.js';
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

  const api = {
    getState: () => structuredClone(workspace),
    getSelection: () => (selection === null ? null : structuredClone(selection)),
    getWorkspace: () => workspace,
    updateViewport(viewport) {
      workspace = structuredClone({ ...workspace, viewport });
      applyViewport(elements, workspace.viewport);
    },
    // Viewport movement is intentionally excluded from Ctrl+Z history.
    commitViewport() {},
    replaceState(nextWorkspace) {
      workspace = normalizeWorkspace(structuredClone(nextWorkspace));
      render();
    },
  };

  bindViewportController(elements, api);
  if (import.meta.env.DEV) window.__canvasApp = api;
  return api;
}
