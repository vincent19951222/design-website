const DASHBOARD_PAGES = new Map();

export function getDashboardPage(routeId) {
  return DASHBOARD_PAGES.get(routeId) ?? null;
}

export function registerDashboardPage(registration) {
  DASHBOARD_PAGES.set(registration.page.routeId, registration);
}
