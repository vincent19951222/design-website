import { describe, expect, it } from 'vitest';
import {
  cardEdgePoint,
  clampZoom,
  connectionPath,
  fitViewport,
  screenToWorld,
  worldToScreen,
  zoomAtPoint,
} from '../../src/canvas/geometry.js';

describe('canvas geometry', () => {
  it('converts between screen and world coordinates', () => {
    const viewport = { panX: 100, panY: 50, zoom: 2 };
    expect(screenToWorld({ x: 300, y: 250 }, viewport)).toEqual({ x: 100, y: 100 });
    expect(worldToScreen({ x: 100, y: 100 }, viewport)).toEqual({ x: 300, y: 250 });
  });

  it('keeps the world point under the pointer fixed while zooming', () => {
    const before = { panX: 80, panY: 40, zoom: 1 };
    const pointer = { x: 400, y: 300 };
    const world = screenToWorld(pointer, before);
    const after = zoomAtPoint(before, pointer, 2);
    expect(worldToScreen(world, after).x).toBeCloseTo(pointer.x);
    expect(worldToScreen(world, after).y).toBeCloseTo(pointer.y);
  });

  it('clamps zoom from 15% to 300%', () => {
    expect(clampZoom(0.01)).toBe(0.15);
    expect(clampZoom(4)).toBe(3);
  });

  it('returns the rectangle edge facing the target', () => {
    const card = { x: 100, y: 100, width: 200, height: 100 };
    expect(cardEdgePoint(card, { x: 500, y: 150 })).toEqual({ x: 300, y: 150 });
  });

  it('creates a cubic SVG path between cards', () => {
    const path = connectionPath(
      { x: 0, y: 0, width: 100, height: 100 },
      { x: 300, y: 100, width: 100, height: 100 },
    );
    expect(path.startsWith('M ')).toBe(true);
    expect(path.includes(' C ')).toBe(true);
  });

  it('fits card bounds inside the viewport', () => {
    const viewport = fitViewport(
      [
        { x: 0, y: 0, width: 200, height: 100 },
        { x: 800, y: 500, width: 200, height: 100 },
      ],
      { width: 1000, height: 700 },
      80,
    );
    expect(viewport.zoom).toBeGreaterThanOrEqual(0.15);
    expect(viewport.zoom).toBeLessThanOrEqual(1);
  });
});
