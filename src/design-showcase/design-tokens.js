const freezeList = (values) => Object.freeze([...values]);
export const COMPONENT_CATEGORIES = freezeList(['actions', 'inputs', 'feedback', 'navigation']);
export const PREVIEW_THEMES = freezeList(['paper', 'ink']);
export const PREVIEW_SIZES = freezeList(['compact', 'comfortable']);
export const README_CATEGORIES = freezeList(['all', 'starter', 'guide', 'reference']);
export const README_STATES = freezeList(['default', 'hover', 'focus']);
export const DESIGN_TOKENS = Object.freeze({
  colors: Object.freeze({ paper: '#f3efe5', surface: '#fffdf8', cream: '#f5edda', ink: '#112a50', muted: '#6f7681', line: '#d8d1c4', yellow: '#f1c84a', coral: '#dc765f', green: '#5f806d' }),
  type: Object.freeze({ display: 'Fraunces Variable', body: 'Noto Sans SC Variable', mono: 'Fira Code Variable', annotation: 'Caveat Variable' }),
  spacing: freezeList([4, 8, 12, 16, 24, 32, 48, 64]),
  radii: freezeList([6, 12, 18]),
  shadows: freezeList(['0 1px 0 rgba(17, 42, 80, 0.08)', '0 12px 30px rgba(17, 42, 80, 0.10)']),
});
