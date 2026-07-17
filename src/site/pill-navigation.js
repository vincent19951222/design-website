export function renderPillNavigation(root, routes) {
  const documentRef = root.ownerDocument;
  const nav = documentRef.createElement('nav');
  nav.className = 'site-pill';
  nav.dataset.sitePill = '';
  nav.setAttribute('aria-label', 'Primary');
  nav.hidden = true;
  nav.inert = true;
  const list = documentRef.createElement('div');
  list.className = 'site-pill__list';
  for (const route of routes) {
    const link = documentRef.createElement('a');
    link.className = 'site-pill__link';
    link.href = route.href;
    link.dataset.siteRoute = route.id;
    link.innerHTML = `<span class="site-pill__number">${route.number}</span><span>${route.label}</span>`;
    list.append(link);
  }
  nav.append(list);
  root.replaceChildren(nav);
  return { nav, links: [...nav.querySelectorAll('[data-site-route]')] };
}

export function createPillNavigation({
  nav,
  links,
  onNavigate = () => {},
} = {}) {
  let unlocked = false;
  let route = null;
  let destroyed = false;

  const onClick = (event) => {
    event.preventDefault();
    onNavigate(event.currentTarget.dataset.siteRoute);
  };
  links.forEach((link) => link.addEventListener('click', onClick));

  return {
    setUnlocked(nextUnlocked) {
      if (destroyed || unlocked || !nextUnlocked) return false;
      unlocked = true;
      nav.hidden = false;
      nav.inert = false;
      nav.dataset.unlocked = 'true';
      return true;
    },
    setRoute(nextRoute) {
      if (destroyed || route === nextRoute) return false;
      route = nextRoute;
      links.forEach((link) => {
        if (link.dataset.siteRoute === route) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      });
      return true;
    },
    getSnapshot() {
      return { unlocked, route };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      links.forEach((link) => link.removeEventListener('click', onClick));
    },
  };
}
