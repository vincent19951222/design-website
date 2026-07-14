import { DOMAIN_BASICS_PAGE } from './domain-basics.js';

const PAGES = new Map([
  [DOMAIN_BASICS_PAGE.routeId, DOMAIN_BASICS_PAGE],
]);

export function getContentPage(routeId) {
  return PAGES.get(routeId) ?? null;
}
