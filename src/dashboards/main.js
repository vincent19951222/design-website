import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import './dashboards.css';
import { validateDashboardPage } from './dashboard-page.js';
import { createDashboardError, createDashboardShell } from './dashboard-shell.js';
import { getDashboardPage } from './pages/index.js';
import { PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';

const root = document.querySelector('#app');
const routeId = document.body.dataset.routeId;
const registration = getDashboardPage(routeId);
let app;

if (!registration) {
  app = createDashboardError(root, 'The requested route has no registered dashboard data.');
} else {
  const errors = validateDashboardPage(registration.page, PORTFOLIO_ROUTES);
  if (errors.length) {
    app = createDashboardError(root, 'The dashboard data could not be validated.');
  } else {
    const shell = createDashboardShell(root, registration.page);
    let state = registration.createInitialState();
    let cleanup = () => {};
    const dispatch = (action) => {
      state = registration.reducer(state, action);
      cleanup();
      cleanup = registration.renderContent({
        root: shell.refs.main,
        live: shell.refs.live,
        state,
        dispatch,
      });
    };
    try {
      dispatch({ type: 'INIT' });
      app = {
        dispatch,
        getSnapshot: () => ({ ...shell.getSnapshot(), state }),
        destroy() {
          cleanup();
          shell.destroy();
        },
      };
      document.title = registration.page.title + ' — Learning Portfolio';
    } catch {
      cleanup();
      shell.destroy();
      app = createDashboardError(root, 'The dashboard could not be initialized.');
    }
  }
}

if (import.meta.env.DEV) window.__dashboardApp = app;
