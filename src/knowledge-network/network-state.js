import { getNetworkConcept } from './network-data.js';
import { clampPan, getCategoryFocusOffset } from './network-geometry.js';

export const NETWORK_ACTIONS = Object.freeze({
  FILTER_CATEGORY: 'FILTER_CATEGORY',
  SELECT_CONCEPT: 'SELECT_CONCEPT',
  CLEAR_SELECTION: 'CLEAR_SELECTION',
  TOGGLE_CONCEPT: 'TOGGLE_CONCEPT',
  SET_PAN: 'SET_PAN',
  RESET_VIEW: 'RESET_VIEW',
  SET_VIEWPORT_MODE: 'SET_VIEWPORT_MODE',
});

export function createNetworkState(viewportMode = 'desktop') {
  return {
    categoryId: 'all',
    activeConceptId: null,
    pan: { x: 0, y: 0 },
    viewportMode: viewportMode === 'mobile' ? 'mobile' : 'desktop',
  };
}

export function selectVisibleConcepts(data, state) {
  if (state.categoryId === 'all') return [...data.concepts];
  return data.concepts.filter((concept) => concept.categoryId === state.categoryId);
}

export function selectVisibleEdges(data, state) {
  const visible = new Set(selectVisibleConcepts(data, state).map((concept) => concept.id));
  return data.edges.filter((edge) => visible.has(edge.sourceId) && visible.has(edge.targetId));
}

export function selectActiveConcept(data, state) {
  return state.activeConceptId ? getNetworkConcept(state.activeConceptId, data) : null;
}

export function selectNeighbors(data, conceptId) {
  return data.edges
    .filter((edge) => edge.sourceId === conceptId || edge.targetId === conceptId)
    .map((edge) => ({
      edge,
      concept: getNetworkConcept(edge.sourceId === conceptId ? edge.targetId : edge.sourceId, data),
    }))
    .filter((item) => item.concept)
    .sort((left, right) => left.concept.label.localeCompare(right.concept.label));
}

export function reduceNetworkState(state, action, data) {
  switch (action.type) {
    case NETWORK_ACTIONS.FILTER_CATEGORY: {
      const valid = action.categoryId === 'all' || data.categories.some((item) => item.id === action.categoryId);
      if (!valid) return state;
      const active = getNetworkConcept(state.activeConceptId, data);
      const activeConceptId = active && (action.categoryId === 'all' || active.categoryId === action.categoryId)
        ? active.id
        : null;
      return {
        ...state,
        categoryId: action.categoryId,
        activeConceptId,
        pan: state.viewportMode === 'mobile' ? { x: 0, y: 0 } : getCategoryFocusOffset(action.categoryId),
      };
    }
    case NETWORK_ACTIONS.SELECT_CONCEPT: {
      const concept = getNetworkConcept(action.conceptId, data);
      const visible = concept && (state.categoryId === 'all' || concept.categoryId === state.categoryId);
      return visible ? { ...state, activeConceptId: concept.id } : state;
    }
    case NETWORK_ACTIONS.TOGGLE_CONCEPT: {
      const concept = getNetworkConcept(action.conceptId, data);
      const visible = concept && (state.categoryId === 'all' || concept.categoryId === state.categoryId);
      if (!visible) return state;
      return { ...state, activeConceptId: state.activeConceptId === concept.id ? null : concept.id };
    }
    case NETWORK_ACTIONS.CLEAR_SELECTION:
      return state.activeConceptId === null ? state : { ...state, activeConceptId: null };
    case NETWORK_ACTIONS.SET_PAN:
      return state.viewportMode === 'desktop'
        ? { ...state, pan: clampPan(action.pan, action.bounds) }
        : state;
    case NETWORK_ACTIONS.RESET_VIEW:
      return state.viewportMode === 'desktop'
        ? { ...state, pan: clampPan(getCategoryFocusOffset(state.categoryId), action.bounds) }
        : state;
    case NETWORK_ACTIONS.SET_VIEWPORT_MODE:
      if (!['desktop', 'mobile'].includes(action.viewportMode) || action.viewportMode === state.viewportMode) return state;
      return {
        ...state,
        viewportMode: action.viewportMode,
        pan: action.viewportMode === 'mobile' ? { x: 0, y: 0 } : getCategoryFocusOffset(state.categoryId),
      };
    default:
      return state;
  }
}
