import { describe, expect, it } from 'vitest';
import { NETWORK_DATA } from '../../src/knowledge-network/network-data.js';
import {
  NETWORK_ACTIONS,
  createNetworkState,
  reduceNetworkState,
  selectActiveConcept,
  selectNeighbors,
  selectVisibleConcepts,
  selectVisibleEdges,
} from '../../src/knowledge-network/network-state.js';

describe('knowledge network state', () => {
  it('creates the approved default state', () => {
    expect(createNetworkState()).toEqual({
      categoryId: 'all',
      activeConceptId: null,
      pan: { x: 0, y: 0 },
      viewportMode: 'desktop',
    });
  });

  it('filters nodes and edges without mutating the source data', () => {
    const initial = createNetworkState();
    const next = reduceNetworkState(initial, {
      type: NETWORK_ACTIONS.FILTER_CATEGORY,
      categoryId: 'practice',
    }, NETWORK_DATA);
    expect(selectVisibleConcepts(NETWORK_DATA, next)).toHaveLength(4);
    expect(selectVisibleConcepts(NETWORK_DATA, next).every((item) => item.categoryId === 'practice')).toBe(true);
    expect(selectVisibleEdges(NETWORK_DATA, next).every((edge) => (
      ['deliberate-practice', 'feedback-loops', 'retrieval', 'teach-back'].includes(edge.sourceId)
      && ['deliberate-practice', 'feedback-loops', 'retrieval', 'teach-back'].includes(edge.targetId)
    ))).toBe(true);
    expect(initial).toEqual(createNetworkState());
  });

  it('clears an active concept when a filter hides it', () => {
    const selected = reduceNetworkState(createNetworkState(), {
      type: NETWORK_ACTIONS.SELECT_CONCEPT,
      conceptId: 'curiosity',
    }, NETWORK_DATA);
    const filtered = reduceNetworkState(selected, {
      type: NETWORK_ACTIONS.FILTER_CATEGORY,
      categoryId: 'practice',
    }, NETWORK_DATA);
    expect(filtered.activeConceptId).toBeNull();
  });

  it('selects on desktop, toggles on mobile, and preserves intent across modes', () => {
    const selected = reduceNetworkState(createNetworkState(), {
      type: NETWORK_ACTIONS.SELECT_CONCEPT,
      conceptId: 'metacognition',
    }, NETWORK_DATA);
    const mobile = reduceNetworkState(selected, {
      type: NETWORK_ACTIONS.SET_VIEWPORT_MODE,
      viewportMode: 'mobile',
    }, NETWORK_DATA);
    expect(mobile).toMatchObject({ activeConceptId: 'metacognition', pan: { x: 0, y: 0 } });
    const closed = reduceNetworkState(mobile, {
      type: NETWORK_ACTIONS.TOGGLE_CONCEPT,
      conceptId: 'metacognition',
    }, NETWORK_DATA);
    expect(closed.activeConceptId).toBeNull();
  });

  it('returns active details and stable neighbor relationships', () => {
    const state = { ...createNetworkState(), activeConceptId: 'metacognition' };
    expect(selectActiveConcept(NETWORK_DATA, state)?.label).toBe('Metacognition');
    expect(selectNeighbors(NETWORK_DATA, 'metacognition').map((item) => item.concept.id)).toEqual([
      'journaling', 'observation', 'synthesis',
    ]);
  });

  it('ignores invalid categories, concepts, modes, and actions', () => {
    const state = createNetworkState();
    expect(reduceNetworkState(state, { type: NETWORK_ACTIONS.FILTER_CATEGORY, categoryId: 'missing' }, NETWORK_DATA)).toBe(state);
    expect(reduceNetworkState(state, { type: NETWORK_ACTIONS.SELECT_CONCEPT, conceptId: 'missing' }, NETWORK_DATA)).toBe(state);
    expect(reduceNetworkState(state, { type: NETWORK_ACTIONS.SET_VIEWPORT_MODE, viewportMode: 'watch' }, NETWORK_DATA)).toBe(state);
    expect(reduceNetworkState(state, { type: 'UNKNOWN' }, NETWORK_DATA)).toBe(state);
  });
});
