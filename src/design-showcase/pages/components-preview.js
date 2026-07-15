import { COMPONENT_CATEGORIES, PREVIEW_SIZES, PREVIEW_THEMES } from '../design-tokens.js';
import { GROUP_NAV } from './learning-design-system.js';
export const initialState = Object.freeze({ activeCategory: 'actions', activeTheme: 'paper', activeSize: 'comfortable' });
export const page = Object.freeze({ routeId: 'components-preview', eyebrow: 'DESIGN SYSTEM / COMPONENTS', title: 'Components Preview', summary: 'Compare useful interface patterns without turning the showcase into a component factory.', cover: '/assets/learning-placeholders/components-preview-board.svg', groupNav: GROUP_NAV, initialState });
export function reducer(state, action) {
  if (action.type === 'select-category' && COMPONENT_CATEGORIES.includes(action.value)) return { ...state, activeCategory: action.value };
  if (action.type === 'select-theme' && PREVIEW_THEMES.includes(action.value)) return { ...state, activeTheme: action.value };
  if (action.type === 'select-size' && PREVIEW_SIZES.includes(action.value)) return { ...state, activeSize: action.value };
  return state;
}
export function renderContent() { return null; }
