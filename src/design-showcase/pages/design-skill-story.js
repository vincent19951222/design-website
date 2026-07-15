import { GROUP_NAV } from './learning-design-system.js';
export const stages = Object.freeze([
  Object.freeze({ id: 'observe', title: 'Observe' }), Object.freeze({ id: 'name', title: 'Name' }),
  Object.freeze({ id: 'compose', title: 'Compose' }), Object.freeze({ id: 'verify', title: 'Verify' }),
]);
export const initialState = Object.freeze({});
export const page = Object.freeze({ routeId: 'design-skill-story', eyebrow: 'DESIGN SYSTEM / STORY', title: 'Design Skill Story', summary: 'A static account of how a reusable interface skill moves from observation to evidence.', cover: '/assets/learning-placeholders/design-skill-story.svg', groupNav: GROUP_NAV, stages, initialState });
export function reducer(state) { return state; }
export function renderContent() { return null; }
