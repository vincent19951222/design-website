import { describe, expect, it } from 'vitest';
import { getShowcasePage } from '../../src/design-showcase/pages/index.js';
import { stages } from '../../src/design-showcase/pages/design-skill-story.js';

describe('Showcase pages registry', () => {
  it('returns the four explicit page modules', () => {
    const ids = ['learning-design-system', 'components-preview', 'readme-cards', 'design-skill-story'];
    expect(ids.map((id) => getShowcasePage(id)?.page.routeId)).toEqual(ids);
  });
  it('returns null for an unknown route', () => expect(getShowcasePage('missing')).toBeNull());
  it('keeps static reducers side-effect free', () => {
    for (const id of ['learning-design-system', 'design-skill-story']) {
      const module = getShowcasePage(id);
      expect(module.reducer(module.initialState, { type: 'anything' })).toBe(module.initialState);
    }
  });
  it('keeps the approved story stage order', () => {
    expect(stages.map(({ id }) => id)).toEqual(['observe', 'name', 'compose', 'verify']);
    expect(Object.isFrozen(stages)).toBe(true);
  });
});
