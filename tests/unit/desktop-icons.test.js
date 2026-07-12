import { describe, expect, it } from 'vitest';
import { clampIconPosition, exceedsDragThreshold } from '../../src/home/desktop-icons.js';

describe('desktop icon drag math', () => {
  it('starts dragging at the 4px threshold', () => {
    expect(exceedsDragThreshold({ x: 0, y: 0 }, { x: 3, y: 0 })).toBe(false);
    expect(exceedsDragThreshold({ x: 0, y: 0 }, { x: 4, y: 0 })).toBe(true);
    expect(exceedsDragThreshold({ x: 0, y: 0 }, { x: 3, y: 3 })).toBe(true);
  });

  it('keeps icons inside the padded surface', () => {
    const bounds = { width: 300, height: 200 };
    const icon = { width: 64, height: 72 };
    expect(clampIconPosition({ x: -20, y: -10 }, bounds, icon)).toEqual({ x: 8, y: 8 });
    expect(clampIconPosition({ x: 500, y: 500 }, bounds, icon)).toEqual({
      x: 228,
      y: 120,
    });
  });

  it('returns the only operable position when the icon exceeds the surface', () => {
    expect(
      clampIconPosition(
        { x: 40, y: 40 },
        { width: 50, height: 50 },
        { width: 64, height: 72 },
      ),
    ).toEqual({ x: 8, y: 8 });
  });
});
