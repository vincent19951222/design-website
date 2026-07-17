import '../styles/tokens.css';
import '../styles/tokens.personal.css';
import '@fontsource-variable/caveat';
import '@fontsource-variable/fira-code';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/noto-sans-sc';
import { HOME_STATES } from '../home/home.js';
import { mountHome } from '../home/main.js';
import '../works/works.css';
import { createWorksPage } from '../works/works.js';
import { mountSystemPage } from './system-page.js';
import { SITE_ROUTES, createSiteRouter } from './router.js';
import { createSiteShell, renderSiteShell } from './site-shell.js';
import { createPillNavigation, renderPillNavigation } from './pill-navigation.js';
import { createScrollController, scrollModeFor } from './scroll-policy.js';
import './site.css';

const root = document.querySelector('#app');
const elements = renderSiteShell(root);
const pillElements = renderPillNavigation(elements.navigationHost, SITE_ROUTES);
const scrollController = createScrollController();
let router = null;
let shell = null;
let homeState = HOME_STATES.INTRO_TYPING;
let scrollMode = null;

const pill = createPillNavigation({
  ...pillElements,
  onNavigate(route) {
    router.navigate(route);
  },
});

const unlockNavigation = () => {
  if (!pill.setUnlocked(true)) return false;
  elements.shell.classList.add('is-navigation-unlocked');
  return true;
};

const applyScrollMode = (route, state, { force = false } = {}) => {
  const nextMode = scrollModeFor(route, state);
  if (!force && nextMode === scrollMode) return false;
  scrollMode = nextMode;
  return scrollController.apply(nextMode);
};

const onHomeStateChange = (nextState) => {
  homeState = nextState;
  if (nextState !== HOME_STATES.INTRO_TYPING) unlockNavigation();
  if (shell?.getSnapshot().currentRoute === 'home') {
    applyScrollMode('home', homeState);
  }
};

const renderMountError = (route, error, slot) => {
  const main = document.createElement('main');
  main.className = 'site-mount-error';
  main.setAttribute('role', 'alert');
  const heading = document.createElement('h1');
  heading.textContent = `${route} could not be opened.`;
  const message = document.createElement('p');
  message.textContent = error instanceof Error ? error.message : 'Unknown mount error';
  const reload = document.createElement('a');
  reload.href = '/';
  reload.textContent = 'Reload the site';
  main.append(heading, message, reload);
  slot.replaceChildren(main);
};

shell = createSiteShell({
  slots: elements.slots,
  onMountError: renderMountError,
  factories: {
    home(slot) {
      const controller = mountHome(slot, { onStateChange: onHomeStateChange });
      if (import.meta.env.DEV) window.__homeApp = controller;
      return controller;
    },
    works(slot) {
      const controller = createWorksPage(slot, { mode: 'embedded' });
      if (import.meta.env.DEV) window.__worksApp = controller;
      return controller;
    },
    system(slot) {
      return mountSystemPage(slot, {
        onNavigate(route) {
          router.navigate(route);
        },
      });
    },
  },
});

const onRouteChange = (route) => {
  if (route !== 'home') unlockNavigation();
  shell.activate(route);
  pill.setRoute(route);
  elements.shell.dataset.siteCurrentRoute = route;
  elements.announcer.textContent = `${SITE_ROUTES.find((item) => item.id === route).label} page`;
  applyScrollMode(route, homeState, { force: true });
};

router = createSiteRouter({ onRouteChange });

const onNavigationIntent = (event) => {
  const route = event.detail?.route ?? event.detail?.target;
  if (route === 'home' || route === 'works' || route === 'system') router.navigate(route);
};

document.addEventListener('home:navigation-intent', onNavigationIntent);
document.addEventListener('site:navigation-intent', onNavigationIntent);
router.start();

const siteApp = {
  navigate: (route) => router.navigate(route),
  getSnapshot() {
    return {
      router: router.getSnapshot(),
      shell: shell.getSnapshot(),
      pill: pill.getSnapshot(),
      homeState,
      system: shell.getController('system')?.getSnapshot?.() ?? null,
    };
  },
  destroy() {
    document.removeEventListener('home:navigation-intent', onNavigationIntent);
    document.removeEventListener('site:navigation-intent', onNavigationIntent);
    router.destroy();
    pill.destroy();
    scrollController.destroy();
    shell.destroy();
  },
};

if (import.meta.env.DEV) window.__siteApp = siteApp;
window.addEventListener('pagehide', () => siteApp.destroy(), { once: true });
