import { describe, expect, it } from 'vitest';
import {
  calculateRepulsion,
  deriveStarMotion,
  getStarBasePoint,
  renderStarFrame,
} from '../../src/home/desktop-stars.js';

describe('desktop star math', () => {
  it('returns no repulsion outside the radius', () => {
    expect(calculateRepulsion(
      { x: 100, y: 100 },
      { x: 220, y: 100, active: true, pointerType: 'mouse' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 0, y: 0 });
  });

  it('uses squared falloff away from the pointer', () => {
    expect(calculateRepulsion(
      { x: 148, y: 100 },
      { x: 100, y: 100, active: true, pointerType: 'pen' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 5.5, y: 0 });
  });

  it('uses a finite deterministic fallback when positions overlap', () => {
    const result = calculateRepulsion(
      { x: 100, y: 100 },
      { x: 100, y: 100, active: true, pointerType: 'mouse' },
      { radius: 96, maxOffset: 22, fallbackAngle: Math.PI / 2 },
    );
    expect(result.x).toBeCloseTo(0, 5);
    expect(result.y).toBeCloseTo(22, 5);
  });

  it('disables proximity for touch', () => {
    expect(calculateRepulsion(
      { x: 100, y: 100 },
      { x: 101, y: 100, active: true, pointerType: 'touch' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 0, y: 0 });
  });

  it('derives stable parameters from only the star index', () => {
    expect(deriveStarMotion(4)).toEqual(deriveStarMotion(4));
    expect(deriveStarMotion(4)).not.toEqual(deriveStarMotion(5));
  });

  it('maps percentage positions through the latest surface size', () => {
    expect(getStarBasePoint({ x: 25, y: 75 }, { width: 800, height: 400 }))
      .toEqual({ x: 200, y: 300 });
    expect(getStarBasePoint({ x: 25, y: 75 }, { width: 400, height: 200 }))
      .toEqual({ x: 100, y: 150 });
  });

  it('renders the same frame for the same inputs', () => {
    const input = {
      timeMs: 2400,
      star: { x: 25, y: 75, opacity: 0.7 },
      motion: deriveStarMotion(3),
      surface: { width: 800, height: 400 },
      pointer: { x: 200, y: 220, active: true, pointerType: 'mouse' },
      radius: 96,
      maxOffset: 22,
    };
    expect(renderStarFrame(input)).toEqual(renderStarFrame(input));
  });
});
