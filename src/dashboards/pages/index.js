import { LEARNING_SYSTEM_REGISTRATION } from './learning-system.js';

const DASHBOARD_PAGES = new Map([
  [LEARNING_SYSTEM_REGISTRATION.page.routeId, LEARNING_SYSTEM_REGISTRATION],
]);

export function getDashboardPage(routeId) {
  return DASHBOARD_PAGES.get(routeId) ?? null;
}
