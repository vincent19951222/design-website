export const GROUP_NAV = Object.freeze([
  Object.freeze({ routeId: 'learning-design-system', label: 'Overview', href: '/design-system/' }),
  Object.freeze({ routeId: 'components-preview', label: 'Components', href: '/design-system/components-preview.html' }),
  Object.freeze({ routeId: 'readme-cards', label: 'ReadMe Cards', href: '/design-system/readme-cards.html' }),
  Object.freeze({ routeId: 'design-skill-story', label: 'Design Story', href: '/design-system/design-skill-story.html' }),
]);
export const principles = Object.freeze(['Name the pattern', 'Keep the evidence', 'Compose with restraint', 'Verify in context']);
export const initialState = Object.freeze({});
export const page = Object.freeze({ routeId: 'learning-design-system', eyebrow: 'LEARNING DESIGN SYSTEM', title: 'Learning Design System', summary: 'A small field guide for turning observed interface patterns into reusable learning tools.', cover: '/assets/learning-placeholders/design-system-map.svg', groupNav: GROUP_NAV, principles, initialState });
export function reducer(state) { return state; }
export function renderContent() { return null; }
