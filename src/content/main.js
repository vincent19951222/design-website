import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './content.css';
import { validateContentPage } from './content-page.js';
import { createContentErrorPage, createContentPage } from './content-shell.js';
import { getContentPage } from './pages/index.js';
import { PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';
import { loadReferencePage } from '../portfolio/reference-loader.js';

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
const basePage = getContentPage(routeId);
let app;
if (!basePage) {
  app = createContentErrorPage(root, 'The requested route has no registered article data.');
} else {
  const page = await loadReferencePage({
    routeId,
    basePage,
    isDevelopment: import.meta.env.DEV,
    search: window.location.search,
  });
  const errors = validateContentPage(page, PORTFOLIO_ROUTES);
  app = errors.length
    ? createContentErrorPage(root, 'The article data could not be validated.')
    : createContentPage(root, { page, routes: PORTFOLIO_ROUTES });
  document.title = `${page.title} — Learning Portfolio`;
}
if (import.meta.env.DEV) window.__contentApp = app;
