import { LEARNING_SYSTEM_REGISTRATION } from './learning-system.js';
import { LOCAL_TOOL_BUILDER_REGISTRATION } from './local-tool-builder.js';

const DASHBOARD_PAGES = new Map([
  [LEARNING_SYSTEM_REGISTRATION.page.routeId, LEARNING_SYSTEM_REGISTRATION],
  [LOCAL_TOOL_BUILDER_REGISTRATION.page.routeId, LOCAL_TOOL_BUILDER_REGISTRATION],
]);

export function getDashboardPage(routeId) {
  return DASHBOARD_PAGES.get(routeId) ?? null;
}
