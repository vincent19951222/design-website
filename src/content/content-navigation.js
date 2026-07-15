function descriptor(route) {
  if (!route) return null;
  const implemented = route.implementationStatus === 'implemented';
  return {
    id: route.id,
    title: route.title,
    href: implemented ? route.localRoute : null,
    disabled: !implemented,
  };
}

export function getArticleNavigation(page, routes) {
  const findArticle = (routeId) => routes.find((route) => (
    route.id === routeId && route.pageType === 'article'
  ));
  return {
    previous: descriptor(findArticle(page.previousRoute)),
    next: descriptor(findArticle(page.nextRoute)),
  };
}

export function selectCurrentSection(entries, fallbackId) {
  const visible = entries
    .filter((entry) => entry.isIntersecting)
    .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top));
  return visible[0]?.target?.id ?? fallbackId;
}

export function createSectionTracker({
  sectionIds,
  links,
  sectionElements,
  observerFactory,
}) {
  let observer = null;
  let currentId = sectionIds[0] ?? null;

  function mark(id) {
    currentId = id ?? currentId;
    links.forEach((link, linkId) => {
      if (linkId === currentId) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  return {
    start() {
      mark(currentId);
      if (!observerFactory) return;
      observer = observerFactory((entries) => mark(selectCurrentSection(entries, currentId)), {
        rootMargin: '-18% 0px -62% 0px',
        threshold: [0, 0.2, 0.6],
      });
      sectionIds.forEach((id) => {
        const section = sectionElements.get(id);
        if (section) observer.observe(section);
      });
    },
    destroy() {
      observer?.disconnect();
      observer = null;
      links.forEach((link) => link.removeAttribute('aria-current'));
    },
  };
}
