import { README_CATEGORIES, README_STATES } from '../design-tokens.js';
import { GROUP_NAV } from './learning-design-system.js';
export const cards = Object.freeze([
  Object.freeze({ id: 'quick-start', category: 'starter', eyebrow: 'START HERE', title: 'Quick Start', summary: 'Turn one learning question into a small testable practice.', meta: '5 min read', actionLabel: 'Open guide', accent: 'yellow' }),
  Object.freeze({ id: 'setup-notes', category: 'starter', eyebrow: 'SETUP', title: 'Workspace Notes', summary: 'A compact checklist for preparing a focused local workspace.', meta: 'Checklist', actionLabel: 'Review setup', accent: 'green' }),
  Object.freeze({ id: 'field-guide', category: 'guide', eyebrow: 'GUIDE', title: 'Field Guide', summary: 'Observe the interface, name the pattern, and record the evidence.', meta: '8 min read', actionLabel: 'Read field guide', accent: 'coral' }),
  Object.freeze({ id: 'review-loop', category: 'guide', eyebrow: 'PRACTICE', title: 'Review Loop', summary: 'A repeatable loop for checking behavior, layout, and accessibility.', meta: '4 steps', actionLabel: 'View loop', accent: 'yellow' }),
  Object.freeze({ id: 'token-reference', category: 'reference', eyebrow: 'REFERENCE', title: 'Token Reference', summary: 'Colors, type, spacing, radii, and states in one readable place.', meta: 'Reference', actionLabel: 'Browse tokens', accent: 'green' }),
  Object.freeze({ id: 'state-matrix', category: 'reference', eyebrow: 'REFERENCE', title: 'State Matrix', summary: 'Default, hover, focus, selected, disabled, and error expectations.', meta: '6 states', actionLabel: 'Open matrix', accent: 'coral' }),
]);
export const initialState = Object.freeze({ activeCategory: 'all', previewState: 'default' });
export const page = Object.freeze({ routeId: 'readme-cards', eyebrow: 'DESIGN SYSTEM / CARDS', title: 'ReadMe Cards', summary: 'Readable project cards for starting, guiding, and referencing a learning practice.', cover: '/assets/learning-placeholders/readme-card-anatomy.svg', groupNav: GROUP_NAV, initialState });
export function reducer(state, action) {
  if (action.type === 'select-category' && README_CATEGORIES.includes(action.value)) return { ...state, activeCategory: action.value };
  if (action.type === 'select-preview-state' && README_STATES.includes(action.value)) return { ...state, previewState: action.value };
  return state;
}
export function renderContent() { return null; }
