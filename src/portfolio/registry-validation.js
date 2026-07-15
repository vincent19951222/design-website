export const PORTFOLIO_PAGE_TYPES = Object.freeze([
  'article',
  'dashboard',
  'network',
  'design-showcase',
  'history',
  'canvas',
]);

export const IMPLEMENTATION_STATUSES = Object.freeze([
  'not-started',
  'in-progress',
  'implemented',
]);

export const VISUAL_STATUSES = Object.freeze([
  'no-baseline',
  'baseline-captured',
  'matched',
]);

function duplicateErrors(routes, field) {
  const seen = new Set();
  const errors = [];
  routes.forEach((route) => {
    const value = route[field];
    if (seen.has(value)) errors.push(`duplicate ${field}: ${value}`);
    seen.add(value);
  });
  return errors;
}

export function validatePortfolioRoutes(routes) {
  if (!Array.isArray(routes) || routes.length === 0) {
    return ['routes must be a non-empty array'];
  }

  const errors = [
    ...duplicateErrors(routes, 'id'),
    ...duplicateErrors(routes, 'sourceRoute'),
    ...duplicateErrors(routes, 'localRoute'),
  ];

  routes.forEach((route, index) => {
    const prefix = `route[${index}]`;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route.id)) {
      errors.push(`${prefix}.id must use lowercase kebab-case`);
    }
    if (typeof route.localRoute !== 'string' || !route.localRoute.startsWith('/')) {
      errors.push(`${prefix}.localRoute must start with /`);
    }
    if (!PORTFOLIO_PAGE_TYPES.includes(route.pageType)) {
      errors.push(`${prefix}.pageType is invalid: ${route.pageType}`);
    }
    if (!IMPLEMENTATION_STATUSES.includes(route.implementationStatus)) {
      errors.push(`${prefix}.implementationStatus is invalid: ${route.implementationStatus}`);
    }
    if (!VISUAL_STATUSES.includes(route.visualStatus)) {
      errors.push(`${prefix}.visualStatus is invalid: ${route.visualStatus}`);
    }
    if (route.dataModule !== null && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route.dataModule)) {
      errors.push(`${prefix}.dataModule must use lowercase kebab-case or be null`);
    }
    const requiresDataModule = ['article', 'dashboard', 'network', 'design-showcase'].includes(route.pageType)
      && route.implementationStatus !== 'not-started';
    if (requiresDataModule && !route.dataModule) {
      errors.push(`${prefix}.started ${route.pageType} must define dataModule`);
    }
    ['primaryInteractions', 'requiredAssets', 'referenceScreenshots'].forEach((field) => {
      if (!Array.isArray(route[field])) errors.push(`${prefix}.${field} must be an array`);
    });
    if (route.pageType === 'canvas' && route.localRoute !== '/infinite-canvas.html') {
      errors.push(`${prefix}.canvas route must be /infinite-canvas.html`);
    }
  });

  return errors;
}
