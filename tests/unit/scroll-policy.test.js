import { describe, expect, it, vi } from 'vitest';
import { createScrollController, scrollModeFor } from '../../src/site/scroll-policy.js';

describe('site scroll policy', () => {
  it('locks only pre-desktop Home and the System parent', () => {
    for (const state of ['introTyping', 'introReady', 'launching', 'zoomingIn']) {
      expect(scrollModeFor('home', state)).toBe('locked');
    }
    for (const state of [
      'desktop', 'exiting', 'goodbye', 'loopTyping', 'loopReady', 'loopingBack',
    ]) {
      expect(scrollModeFor('home', state)).toBe('scrollable');
    }
    expect(scrollModeFor('works', 'introTyping')).toBe('scrollable');
    expect(scrollModeFor('system', 'desktop')).toBe('locked');
  });

  it('applies classes and performs the approved two-frame top reset', () => {
    const classes = new Set();
    const classList = {
      toggle: vi.fn((name, active) => active ? classes.add(name) : classes.delete(name)),
    };
    const frames = [];
    const windowRef = {
      requestAnimationFrame: vi.fn((callback) => { frames.push(callback); return frames.length; }),
      cancelAnimationFrame: vi.fn(),
      scrollTo: vi.fn(),
    };
    const controller = createScrollController({
      windowRef,
      documentRef: { documentElement: { classList }, body: { classList } },
    });
    controller.apply('locked');
    expect(classes.has('site-scroll-locked')).toBe(true);
    frames.shift()();
    frames.shift()();
    expect(windowRef.scrollTo).toHaveBeenCalledTimes(2);
    expect(windowRef.scrollTo).toHaveBeenLastCalledWith({
      top: 0, left: 0, behavior: 'auto',
    });
  });
});
