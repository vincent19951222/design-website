import { describe, expect, it } from 'vitest';
import {
  calculateExitFrame,
  calculateExitGeometry,
  calculateExitProgress,
  clamp,
  easeInOutCubic,
} from '../../src/home/exit-transition.js';

describe('exit transition math', () => {
  it('clamps scroll progress to zero and one', () => {
    expect(calculateExitProgress({ top: 50, height: 3600, viewportHeight: 900 })).toBe(0);
    expect(calculateExitProgress({ top: -1350, height: 3600, viewportHeight: 900 })).toBe(0.5);
    expect(calculateExitProgress({ top: -4000, height: 3600, viewportHeight: 900 })).toBe(1);
    expect(clamp(-2)).toBe(0);
    expect(clamp(2)).toBe(1);
  });

  it('uses the approved cubic easing anchors', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBe(0.5);
    expect(easeInOutCubic(1)).toBe(1);
  });

  it('fits the viewport into the MacBook screen without stretching', () => {
    expect(
      calculateExitGeometry({
        viewport: { width: 1440, height: 900 },
        screenRect: { left: 480, top: 245, width: 480, height: 300 },
      }),
    ).toEqual({
      targetScale: 1 / 3,
      translateX: 0,
      translateY: -55,
    });
  });

  it('handles a portrait mobile viewport with blue letterboxing', () => {
    const geometry = calculateExitGeometry({
      viewport: { width: 390, height: 844 },
      screenRect: { left: 45, top: 280, width: 300, height: 188 },
    });
    expect(geometry.targetScale).toBeCloseTo(188 / 844, 6);
    expect(geometry.translateX).toBe(0);
    expect(geometry.translateY).toBe(-48);
  });

  it('renders deterministic shrink and Goodbye phases', () => {
    const geometry = { targetScale: 0.4, translateX: 40, translateY: -60 };
    expect(calculateExitFrame(0, geometry)).toMatchObject({
      scale: 1,
      x: 0,
      y: 0,
      desktopOpacity: 1,
      goodbyeOpacity: 0,
      phase: 'desktop',
    });
    expect(calculateExitFrame(0.5, geometry)).toMatchObject({
      scale: 0.4,
      x: 40,
      y: -60,
      phase: 'exiting',
    });
    expect(calculateExitFrame(1, geometry)).toMatchObject({
      scale: 0.4,
      x: 40,
      y: -60,
      desktopOpacity: 0,
      goodbyeOpacity: 1,
      phase: 'goodbye',
    });
  });

  it('uses a discrete crossfade under reduced motion', () => {
    expect(
      calculateExitFrame(0.1, { targetScale: 0.4, translateX: 40, translateY: -60 }, true),
    ).toMatchObject({ desktopOpacity: 1, goodbyeOpacity: 0 });
    expect(
      calculateExitFrame(0.25, { targetScale: 0.4, translateX: 40, translateY: -60 }, true),
    ).toMatchObject({ desktopOpacity: 0, goodbyeOpacity: 1 });
  });
});
