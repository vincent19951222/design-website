import { renderShell, renderWorkspace } from './render.js';
import { createSeedWorkspace, normalizeWorkspace } from './state.js';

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
    replaceState(nextWorkspace) {
      workspace = normalizeWorkspace(structuredClone(nextWorkspace));
      render();
    },
  };

  if (import.meta.env.DEV) window.__canvasApp = api;
  return api;
}
