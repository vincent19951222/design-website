import { describe, expect, it, vi } from 'vitest';
import {
  calculateExitFrame,
  calculateExitGeometry,
  calculateExitProgress,
  clamp,
  createExitTransition,
  easeInOutCubic,
} from '../../src/home/exit-transition.js';

function createStyle() {
  const values = new Map();
  return {
    setProperty: vi.fn((name, value) => values.set(name, value)),
    removeProperty: vi.fn((name) => values.delete(name)),
    getPropertyValue: (name) => values.get(name) ?? '',
  };
}

function createExitHarness() {
  const listeners = new Map();
  const root = { classList: { add: vi.fn(), remove: vi.fn() }, style: createStyle() };
  const scene = {
    hidden: true,
    getBoundingClientRect: vi.fn(() => ({ top: 0, height: 3600 })),
  };
  const screen = {
    getBoundingClientRect: vi.fn(() => ({ left: 480, top: 245, width: 480, height: 300 })),
  };
  const desktopHost = { style: createStyle() };
  let frame = null;
  const windowRef = {
    innerWidth: 1440,
    innerHeight: 900,
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    requestAnimationFrame: vi.fn((handler) => {
      frame = handler;
      return 7;
    }),
    cancelAnimationFrame: vi.fn(),
  };
  return {
    root,
    scene,
    screen,
    desktopHost,
    windowRef,
    listeners,
    runFrame() {
      const current = frame;
      frame = null;
      current?.();
    },
  };
}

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

describe('exit transition controller', () => {
  it('coalesces scroll into one frame and emits boundary changes once', () => {
    const harness = createExitHarness();
    const onStart = vi.fn();
    const onRewind = vi.fn();
    const onComplete = vi.fn();
    const transition = createExitTransition({ ...harness, onStart, onRewind, onComplete });
    transition.activate();
    harness.scene.getBoundingClientRect.mockReturnValue({ top: -900, height: 3600 });
    harness.listeners.get('scroll')();
    harness.listeners.get('scroll')();
    expect(harness.windowRef.requestAnimationFrame).toHaveBeenCalledTimes(1);
    harness.runFrame();
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(transition.getSnapshot()).toMatchObject({ active: true, phase: 'exiting' });
    transition.seek(1);
    transition.seek(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    transition.seek(0.5);
    expect(onRewind).toHaveBeenCalledWith('exiting');
    transition.seek(0);
    expect(onRewind).toHaveBeenLastCalledWith('desktop');
  });

  it('remeasures after Resize and clears all temporary state on destroy', () => {
    const harness = createExitHarness();
    const transition = createExitTransition({ ...harness });
    transition.activate();
    transition.seek(0.5);
    harness.windowRef.innerWidth = 390;
    harness.windowRef.innerHeight = 844;
    harness.screen.getBoundingClientRect.mockReturnValue({
      left: 45,
      top: 280,
      width: 300,
      height: 188,
    });
    harness.listeners.get('resize')();
    harness.runFrame();
    expect(transition.getSnapshot().geometry.targetScale).toBeCloseTo(188 / 844, 6);
    transition.destroy();
    transition.destroy();
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'scroll',
      expect.any(Function),
    );
    expect(harness.root.classList.remove).toHaveBeenCalledWith('is-exit-enabled');
  });

  it('disconnects global listeners while the Home route is inactive', () => {
    const harness = createExitHarness();
    const transition = createExitTransition({ ...harness });
    transition.activate();
    expect(harness.listeners.has('scroll')).toBe(true);
    transition.setActive(false);
    expect(harness.listeners.has('scroll')).toBe(false);
    expect(transition.getSnapshot()).toMatchObject({ active: true, siteActive: false });
    transition.setActive(true);
    expect(harness.listeners.has('scroll')).toBe(true);
    expect(transition.getSnapshot()).toMatchObject({ active: true, siteActive: true });
  });
});
