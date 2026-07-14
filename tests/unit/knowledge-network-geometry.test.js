import { describe, expect, it } from 'vitest';
import {
  GRAPH_VIEWBOX,
  clampPan,
  createEdgePath,
  getCategoryFocusOffset,
  mapConceptPoint,
} from '../../src/knowledge-network/network-geometry.js';

describe('knowledge network geometry', () => {
  it('maps normalized points into the fixed SVG viewBox', () => {
    expect(GRAPH_VIEWBOX).toEqual({ width: 1000, height: 700 });
    expect(mapConceptPoint({ x: 0.25, y: 0.5 })).toEqual({ x: 250, y: 350 });
  });

  it('creates deterministic straight edge paths', () => {
    expect(createEdgePath({ x: 0.1, y: 0.2 }, { x: 0.7, y: 0.8 }))
      .toBe('M 100 140 L 700 560');
  });

  it('returns approved category focus offsets without exposing mutable state', () => {
    expect(getCategoryFocusOffset('all')).toEqual({ x: 0, y: 0 });
    expect(getCategoryFocusOffset('practice')).toEqual({ x: -90, y: 55 });
    const offset = getCategoryFocusOffset('practice');
    offset.x = 999;
    expect(getCategoryFocusOffset('practice')).toEqual({ x: -90, y: 55 });
  });

  it('clamps pan to keep at least thirty-five percent visible', () => {
    expect(clampPan({ x: 1000, y: -1000 }, { width: 800, height: 600 }))
      .toEqual({ x: 520, y: -390 });
    expect(clampPan({ x: Number.NaN, y: Infinity }, { width: 800, height: 600 }))
      .toEqual({ x: 0, y: 0 });
  });

  it('uses safe zero output for invalid dimensions', () => {
    expect(clampPan({ x: 30, y: 40 }, { width: 0, height: -1 })).toEqual({ x: 0, y: 0 });
  });
});
