import { describe, expect, it, vi } from 'vitest';
import {
  calculateZoomGeometry,
  createZoomTransition,
  interpolateZoomGeometry,
  measureZoomGeometry,
} from '../../src/home/zoom-transition.js';

describe('zoom geometry', () => {
  it('uses the scale that covers both viewport axes', () => {
    const result = calculateZoomGeometry({
      screenRect: { left: 100, top: 80, width: 400, height: 200 },
      wrapperRect: { left: 50, top: 30, width: 500, height: 300 },
      viewportWidth: 1000,
      viewportHeight: 600,
    });
    expect(result).toEqual({ scale: 3, translateX: 200, translateY: 120 });
  });

  it('accounts for a screen center offset from the wrapper center', () => {
    const result = calculateZoomGeometry({
      screenRect: { left: 120, top: 70, width: 400, height: 200 },
      wrapperRect: { left: 50, top: 30, width: 500, height: 300 },
      viewportWidth: 1000,
      viewportHeight: 600,
    });
    expect(result.scale).toBe(3);
    expect(result.translateX).toBe(140);
    expect(result.translateY).toBe(150);
  });

  it('interpolates a stable midpoint and clamps progress', () => {
    const geometry = { scale: 3, translateX: 200, translateY: 120 };
    expect(interpolateZoomGeometry(geometry, 0.5)).toEqual({
      scale: 2,
      translateX: 100,
      translateY: 60,
      progress: 0.5,
    });
    expect(interpolateZoomGeometry(geometry, 2).progress).toBe(1);
  });

  it('reads fresh rects after Resize instead of caching geometry', () => {
    const screen = { getBoundingClientRect: vi.fn() };
    const wrapper = { getBoundingClientRect: vi.fn() };
    const viewport = { innerWidth: 1000, innerHeight: 600 };
    wrapper.getBoundingClientRect.mockReturnValue({
      left: 0,
      top: 0,
      width: 500,
      height: 300,
    });
    screen.getBoundingClientRect
      .mockReturnValueOnce({ left: 50, top: 50, width: 400, height: 200 })
      .mockReturnValueOnce({ left: 40, top: 40, width: 500, height: 250 });
    expect(measureZoomGeometry({ screen, wrapper, viewport }).scale).toBe(3);
    expect(measureZoomGeometry({ screen, wrapper, viewport }).scale).toBe(2.4);
    expect(screen.getBoundingClientRect).toHaveBeenCalledTimes(2);
  });
});

describe('zoom transition', () => {
  it('starts once and recalculates the target after Resize', () => {
    const listeners = new Map();
    const viewport = {
      innerWidth: 1000,
      innerHeight: 600,
      addEventListener: vi.fn((name, handler) => listeners.set(name, handler)),
      removeEventListener: vi.fn(),
      requestAnimationFrame: (handler) => {
        handler();
        return 1;
      },
      cancelAnimationFrame: vi.fn(),
      setTimeout: vi.fn(() => 1),
      clearTimeout: vi.fn(),
    };
    const rootStyle = { setProperty: vi.fn(), removeProperty: vi.fn() };
    const wrapperStyle = { transform: '' };
    const classes = { add: vi.fn(), remove: vi.fn() };
    const wrapper = {
      style: wrapperStyle,
      getBoundingClientRect: vi.fn(() => ({
        left: 0,
        top: 0,
        width: 500,
        height: 300,
      })),
    };
    const screen = {
      getBoundingClientRect: vi.fn(() => ({
        left: 50,
        top: 50,
        width: 400,
        height: 200,
      })),
    };
    const transition = createZoomTransition({
      root: { classList: classes, style: rootStyle },
      wrapper,
      screen,
      viewport,
      onCovered: vi.fn(),
      onComplete: vi.fn(),
    });
    expect(transition.start()).toBe(true);
    expect(transition.start()).toBe(false);
    viewport.innerWidth = 800;
    listeners.get('resize')();
    expect(screen.getBoundingClientRect).toHaveBeenCalledTimes(2);
  });
});
