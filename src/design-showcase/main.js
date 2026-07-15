import '@fontsource-variable/caveat'; import '@fontsource-variable/fira-code'; import '@fontsource-variable/fraunces'; import '@fontsource-variable/noto-sans-sc';
import './design-showcase.css';
import './learning-design-system.css';
import './components-preview.css';
import './readme-cards.css';
import './design-skill-story.css';
import { getPortfolioRoute, PORTFOLIO_ROUTES } from '../portfolio/route-registry.js'; import { validateShowcasePage } from './showcase-page.js'; import { createShowcaseShell, renderShowcaseError } from './showcase-shell.js'; import { bindShowcaseInteractions } from './showcase-interactions.js'; import { getShowcasePage } from './pages/index.js';
export function mountShowcasePage(root, { routeId, documentRef = document } = {}) {
  const route = getPortfolioRoute(routeId); const module = getShowcasePage(routeId);
  if (!route || !module) return renderShowcaseError(root, { documentRef, message: 'The requested route is not registered.' });
  const errors = validateShowcasePage(module.page, route, PORTFOLIO_ROUTES); if (errors.length) return renderShowcaseError(root, { documentRef, message: errors[0] });
  const shell = createShowcaseShell(root, { documentRef, page: module.page, routeId }); let state = { ...module.initialState }; let cleanupRender = () => {};
  const render = () => { cleanupRender(); shell.contentRoot.replaceChildren(); cleanupRender = module.renderContent(shell.contentRoot, { documentRef, state, announce: shell.announce }) || (() => {}); };
  const dispatch = (action) => { const next = module.reducer(state, action); if (next === state) return; state = next; render(); };
  render(); const unbind = bindShowcaseInteractions(root, { dispatch }); return { dispatch, getSnapshot: () => ({ routeId, state: { ...state } }), destroy() { unbind(); cleanupRender(); shell.destroy(); } };
}
const root = document.querySelector('#app'); const app = mountShowcasePage(root, { routeId: document.body.dataset.routeId }); if (import.meta.env.DEV) window.__designShowcaseApp = app;
