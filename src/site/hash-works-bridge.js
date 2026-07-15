export function routeFromHash(hash) {
  return hash === '#works' ? 'works' : 'home';
}

const META = Object.freeze({
  home: {
    title: 'Learning OS Home',
    description: 'A playful local learning operating system with projects, notes, and an independent Infinite Canvas.',
  },
  works: {
    title: 'Learning Portfolio',
    description: 'A portfolio of learning systems, interactive tools, visual experiments, and practical notes.',
  },
});

export function createHashWorksBridge({
  root,
  windowRef = window,
  documentRef = document,
  mountHome,
  mountWorks,
  dev = false,
}) {
  let started = false;
  let destroyed = false;
  let currentRoute = null;
  let currentController = null;

  const expose = (route, controller) => {
    if (!dev) return;
    windowRef.__homeApp = route === 'home' ? controller : undefined;
    windowRef.__worksApp = route === 'works' ? controller : undefined;
  };

  const applyMeta = (route) => {
    documentRef.title = META[route].title;
    const description = documentRef.querySelector('meta[name="description"]');
    if (description) description.content = META[route].description;
  };

  const sync = () => {
    if (destroyed) return false;
    const nextRoute = routeFromHash(windowRef.location.hash);
    if (nextRoute === currentRoute) return false;
    currentController?.destroy();
    currentController = nextRoute === 'works'
      ? mountWorks(root, { mode: 'embedded' })
      : mountHome(root);
    currentRoute = nextRoute;
    windowRef.scrollTo?.({ top: 0, left: 0, behavior: 'auto' });
    applyMeta(nextRoute);
    expose(nextRoute, currentController);
    return true;
  };

  const onHashChange = () => sync();
  const onNavigationIntent = (event) => {
    if (event.detail?.target !== 'works') return;
    windowRef.location.hash = 'works';
  };

  return {
    start() {
      if (destroyed || started) return false;
      started = true;
      windowRef.addEventListener('hashchange', onHashChange);
      documentRef.addEventListener('home:navigation-intent', onNavigationIntent);
      sync();
      return true;
    },
    sync,
    getSnapshot() {
      return { started, destroyed, currentRoute };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      currentController?.destroy();
      currentController = null;
      currentRoute = null;
      windowRef.removeEventListener('hashchange', onHashChange);
      documentRef.removeEventListener('home:navigation-intent', onNavigationIntent);
      if (dev) {
        windowRef.__homeApp = undefined;
        windowRef.__worksApp = undefined;
      }
    },
  };
}
