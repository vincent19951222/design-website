import { renderShell, renderWorkspace } from './render.js';
import { createSeedWorkspace } from './state.js';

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
    getState: () => workspace,
    getSelection: () => selection,
    replaceState(nextWorkspace, nextSelection = null) {
      workspace = nextWorkspace;
      selection = nextSelection;
      render();
    },
  };

  if (import.meta.env.DEV) window.__canvasApp = api;
  return api;
}
