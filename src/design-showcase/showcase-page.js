const MARKUP_PATTERN = /<\/?(?:script|style|iframe|object|embed|[a-z][^>]*)>/i;
function collectText(value, result = []) {
  if (typeof value === 'string') result.push(value);
  else if (Array.isArray(value)) value.forEach((entry) => collectText(entry, result));
  else if (value && typeof value === 'object') Object.values(value).forEach((entry) => collectText(entry, result));
  return result;
}
export function validateShowcasePage(page, route, routes) {
  const errors = [];
  if (!page || !route) return ['page and route are required'];
  if (route.pageType !== 'design-showcase') errors.push('route must be design-showcase');
  if (page.routeId !== route.id) errors.push('page routeId must match route id');
  if (!String(page.cover || '').startsWith('/assets/')) errors.push('page cover must use /assets/');
  if (!Array.isArray(page.groupNav) || page.groupNav.length !== 4) errors.push('groupNav must contain four routes');
  for (const item of page.groupNav || []) {
    const target = routes.find(({ id }) => id === item.routeId);
    if (!target || target.pageType !== 'design-showcase' || item.href !== target.localRoute) { errors.push('groupNav href must match its registered local route'); break; }
  }
  if (collectText(page).some((text) => MARKUP_PATTERN.test(text))) errors.push('page text must not contain markup');
  return errors;
}
