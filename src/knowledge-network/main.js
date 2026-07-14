import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './knowledge-network.css';
import { NETWORK_DATA } from './network-data.js';
import { createNetworkErrorPage, createNetworkPage } from './network-page.js';

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
let app;

if (!root) {
  app = { destroy() {}, getSnapshot: () => ({ status: 'missing-root' }) };
} else if (routeId !== NETWORK_DATA.id) {
  app = createNetworkErrorPage(root, 'The knowledge-network data is unavailable.');
} else {
  try {
    app = createNetworkPage(root, { data: NETWORK_DATA, windowRef: window });
  } catch {
    app = createNetworkErrorPage(root, 'The knowledge-network data could not be validated.');
  }
}

document.title = 'Knowledge Library Network — Learning Portfolio';
if (import.meta.env.DEV) window.__knowledgeNetworkApp = app;
