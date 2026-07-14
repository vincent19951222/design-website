const SECTION_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function articleRouteExists(routes, routeId) {
  return routes.some((route) => route.id === routeId && route.pageType === 'article');
}

export function validateContentPage(page, routes) {
  const errors = [];
  if (!page || !articleRouteExists(routes, page.routeId)) {
    errors.push('routeId must reference a registered article route');
  }
  for (const field of ['eyebrow', 'title', 'summary']) {
    if (typeof page?.[field] !== 'string' || page[field].trim() === '') {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  if (!page?.cover || typeof page.cover.src !== 'string' || typeof page.cover.alt !== 'string') {
    errors.push('cover must define src and alt strings');
  }
  if (!Array.isArray(page?.sections) || page.sections.length === 0) {
    errors.push('sections must be a non-empty array');
  } else {
    const ids = new Set();
    page.sections.forEach((section, index) => {
      if (!SECTION_ID.test(section.id ?? '')) errors.push(`section[${index}].id must use kebab-case`);
      if (ids.has(section.id)) errors.push(`duplicate section id: ${section.id}`);
      ids.add(section.id);
      if (typeof section.title !== 'string' || section.title.trim() === '') {
        errors.push(`section[${index}].title must be a non-empty string`);
      }
      if (!Array.isArray(section.blocks)) errors.push(`section[${index}].blocks must be an array`);
    });
  }
  for (const field of ['previousRoute', 'nextRoute']) {
    if (page?.[field] !== null && !articleRouteExists(routes, page?.[field])) {
      errors.push(`${field} must reference an article route or be null`);
    }
  }
  return errors;
}
