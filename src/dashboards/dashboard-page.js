function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function findExecutableField(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findExecutableField(item);
      if (found) return found;
    }
    return null;
  }
  if (!isObject(value)) return null;
  for (const [key, child] of Object.entries(value)) {
    if (/^on/i.test(key) || ['html', 'script', 'style'].includes(key.toLowerCase())) return key;
    const found = findExecutableField(child);
    if (found) return found;
  }
  return null;
}

export function validateDashboardPage(page, routes) {
  if (!isObject(page)) return ['page must be an object'];
  const errors = [];
  const route = routes.find((candidate) => candidate.id === page.routeId);
  if (!route || route.pageType !== 'dashboard') {
    errors.push('routeId must reference a registered dashboard route');
  }
  for (const field of ['eyebrow', 'title', 'summary']) {
    if (typeof page[field] !== 'string' || page[field].trim() === '') {
      errors.push(field + ' must be a non-empty string');
    }
  }
  if (!isObject(page.cover)) {
    errors.push('cover must be an object');
  } else {
    if (typeof page.cover.src !== 'string' || !page.cover.src.startsWith('/assets/')) {
      errors.push('cover.src must use a project asset');
    }
    if (typeof page.cover.alt !== 'string' || page.cover.alt.trim() === '') {
      errors.push('cover.alt must be a non-empty string');
    }
  }
  if (!isObject(page.initialState)) errors.push('initialState must be an object');
  const executableField = findExecutableField(page);
  if (executableField) errors.push('page data contains an executable field: ' + executableField);
  return errors;
}
