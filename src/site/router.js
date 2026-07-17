export const SITE_ROUTES = Object.freeze([
  Object.freeze({
    id: 'home',
    hash: '',
    href: '/',
    number: '01',
    label: 'Home',
    title: 'Learning OS Home',
    description: 'A playful local learning operating system with projects, notes, and an independent Infinite Canvas.',
  }),
  Object.freeze({
    id: 'works',
    hash: '#works',
    href: '/#works',
    number: '02',
    label: 'Works',
    title: 'Learning Portfolio',
    description: 'A portfolio of learning systems, interactive tools, visual experiments, and practical notes.',
  }),
  Object.freeze({
    id: 'system',
    hash: '#system',
    href: '/#system',
    number: '03',
    label: 'System',
    title: 'Infinite Canvas System — Learning Portfolio',
    description: 'A persistent spatial learning system for arranging notes, images, ideas, and connections.',
  }),
]);

const ROUTES_BY_ID = new Map(SITE_ROUTES.map((route) => [route.id, route]));

export function parseSiteRoute(hash = '') {
  if (hash === '') return { route: 'home', normalize: false };
  if (hash === '#works') return { route: 'works', normalize: false };
  if (hash === '#system') return { route: 'system', normalize: false };
  return { route: 'home', normalize: true };
}

function setContent(documentRef, selector, content) {
  const element = documentRef.querySelector(selector);
  if (element) element.content = content;
}

export function createSiteRouter({
  windowRef = window,
  documentRef = document,
  onRouteChange = () => {},
} = {}) {
  let started = false;
  let destroyed = false;
  let currentRoute = null;

  const applyMetadata = (routeId) => {
    const route = ROUTES_BY_ID.get(routeId);
    documentRef.title = route.title;
    setContent(documentRef, 'meta[name="description"]', route.description);
    setContent(documentRef, 'meta[property="og:title"]', route.title);
    setContent(documentRef, 'meta[property="og:description"]', route.description);
  };

  const sync = () => {
    if (destroyed) return false;
    const parsed = parseSiteRoute(windowRef.location.hash);
    if (parsed.normalize) windowRef.history.replaceState(null, '', '/');
    const nextRoute = parsed.route;
    if (nextRoute === currentRoute) return false;
    const previousRoute = currentRoute;
    currentRoute = nextRoute;
    applyMetadata(nextRoute);
    onRouteChange(nextRoute, previousRoute);
    return true;
  };

  const onHistoryChange = () => sync();

  return {
    start() {
      if (destroyed || started) return false;
      started = true;
      windowRef.addEventListener('hashchange', onHistoryChange);
      windowRef.addEventListener('popstate', onHistoryChange);
      sync();
      return true;
    },
    sync,
    navigate(routeId) {
      if (destroyed || !ROUTES_BY_ID.has(routeId) || routeId === currentRoute) return false;
      windowRef.history.pushState(null, '', ROUTES_BY_ID.get(routeId).href);
      return sync();
    },
    getSnapshot() {
      return { started, destroyed, currentRoute };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      windowRef.removeEventListener('hashchange', onHistoryChange);
      windowRef.removeEventListener('popstate', onHistoryChange);
    },
  };
}
