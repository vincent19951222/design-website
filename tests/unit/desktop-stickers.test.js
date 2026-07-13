import { describe, expect, it } from 'vitest';
import {
  clampStickerPosition,
  exceedsStickerDragThreshold,
  getStickerStartPosition,
} from '../../src/home/desktop-stickers.js';

describe('desktop sticker geometry', () => {
  it('starts at the 4px threshold', () => {
    expect(exceedsStickerDragThreshold({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(false);
    expect(exceedsStickerDragThreshold({ x: 10, y: 10 }, { x: 14, y: 10 })).toBe(true);
  });

  it.each([
    ['left/top', { left: 40, top: 60, right: null, bottom: null }],
    ['left/bottom', { left: 40, top: 228, right: null, bottom: 12 }],
    ['right/top', { left: 448, top: 60, right: 12, bottom: null }],
    ['right/bottom', { left: 448, top: 228, right: 12, bottom: 12 }],
  ])('converts %s visual placement to left/top', (_name, position) => {
    expect(getStickerStartPosition({
      surfaceRect: { left: 100, top: 50, width: 600, height: 400 },
      stickerRect: {
        left: 100 + position.left,
        top: 50 + position.top,
        width: 140,
        height: 160,
      },
    })).toEqual({ x: position.left, y: position.top });
  });

  it('keeps the sticker inside an 8px inset', () => {
    expect(clampStickerPosition(
      { x: -40, y: 500 },
      { width: 600, height: 400 },
      { width: 140, height: 160 },
    )).toEqual({ x: 8, y: 232 });
  });

  it('returns a finite 8px origin when the surface is smaller', () => {
    expect(clampStickerPosition(
      { x: 50, y: 50 },
      { width: 80, height: 60 },
      { width: 140, height: 160 },
    )).toEqual({ x: 8, y: 8 });
  });
});
