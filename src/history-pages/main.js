import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './history.css';
import './interface-archive-v1.css';
import './interface-archive-v2.css';
import './hero-playground.css';
import { renderArchiveV1 } from './archive-v1.js';
import { renderArchiveV2 } from './archive-v2.js';
import { renderHeroPlayground } from './hero-playground.js';
import { HISTORY_ROUTE_IDS } from './history-data.js';
import { renderHistoryShell, renderHistoryUnavailable } from './history-shell.js';

export const HISTORY_RENDERERS = Object.freeze({
  'interface-archive-v1': renderArchiveV1,
  'interface-archive-v2': renderArchiveV2,
  'hero-type-playground': renderHeroPlayground,
});

if (import.meta.env.DEV && Object.keys(HISTORY_RENDERERS).some((id) => !HISTORY_ROUTE_IDS.includes(id))) {
  throw new Error('History renderer map contains an unapproved route');
}

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
const renderer = HISTORY_RENDERERS[routeId];
let destroy = () => {};

if (!root || !renderer) {
  if (root) renderHistoryUnavailable(root);
} else {
  renderHistoryShell({
    root,
    routeId,
    renderContent(main) {
      destroy = renderer(main);
    },
  });
}

window.addEventListener('pagehide', () => destroy(), { once: true });
