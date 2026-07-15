import { DOMAIN_BASICS_PAGE } from './domain-basics.js';
import { DEPLOYMENT_NOTES_PAGE } from './deployment-notes.js';
import { LIVE_SHARING_NOTES_PAGE } from './live-sharing-notes.js';
import { CREATOR_WORKFLOW_NOTES_PAGE } from './creator-workflow-notes.js';
import { ARCHITECTURE_TO_AI_PAGE } from './architecture-to-ai.js';

const PAGES = new Map([
  [DOMAIN_BASICS_PAGE.routeId, DOMAIN_BASICS_PAGE],
  [DEPLOYMENT_NOTES_PAGE.routeId, DEPLOYMENT_NOTES_PAGE],
  [LIVE_SHARING_NOTES_PAGE.routeId, LIVE_SHARING_NOTES_PAGE],
  [CREATOR_WORKFLOW_NOTES_PAGE.routeId, CREATOR_WORKFLOW_NOTES_PAGE],
  [ARCHITECTURE_TO_AI_PAGE.routeId, ARCHITECTURE_TO_AI_PAGE],
]);

export function getContentPage(routeId) {
  return PAGES.get(routeId) ?? null;
}
