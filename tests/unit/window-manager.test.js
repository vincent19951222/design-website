import { describe, expect, it } from 'vitest';
import {
  calculateInitialWindowRect,
  clampWindowRect,
  createIframeLoadState,
  createWindowManager,
  createWindowState,
  exceedsWindowDragThreshold,
  moveWindowRect,
  resizeWindowRect,
} from '../../src/home/window-manager.js';

describe('window geometry', () => {
  it('applies desktop size caps and cascade offsets', () => {
    expect(calculateInitialWindowRect({
      surfaceWidth: 1440, surfaceHeight: 868,
      preferredWidth: 900, preferredHeight: 700, sequence: 0,
    })).toEqual({ x: 370, y: 174, width: 700, height: 520 });
    expect(calculateInitialWindowRect({
      surfaceWidth: 1440, surfaceHeight: 868,
      preferredWidth: 900, preferredHeight: 700, sequence: 1,
    })).toEqual({ x: 396, y: 200, width: 700, height: 520 });
  });

  it('uses the mobile minimum and small cascade', () => {
    expect(calculateInitialWindowRect({
      surfaceWidth: 390, surfaceHeight: 800,
      preferredWidth: 560, preferredHeight: 400, sequence: 1, mobile: true,
    })).toEqual({ x: 8, y: 210, width: 374, height: 400 });
  });

  it('constrains moves and resizes to the surface', () => {
    const rect = { x: 100, y: 80, width: 560, height: 400 };
    expect(moveWindowRect(rect, { x: -500, y: 900 }, { width: 1000, height: 700 }))
      .toEqual({ x: 8, y: 292, width: 560, height: 400 });
    expect(resizeWindowRect(rect, { x: -500, y: -500 }, { width: 1000, height: 700 }))
      .toEqual({ x: 100, y: 80, width: 320, height: 220 });
  });

  it('starts titlebar movement only at the 4px threshold', () => {
    expect(exceedsWindowDragThreshold({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(false);
    expect(exceedsWindowDragThreshold({ x: 10, y: 10 }, { x: 14, y: 10 })).toBe(true);
  });

  it('shrinks before positioning after a viewport resize', () => {
    expect(clampWindowRect(
      { x: 900, y: 600, width: 700, height: 520 },
      { width: 390, height: 800 },
      { mobile: true },
    )).toEqual({ x: 8, y: 272, width: 374, height: 520 });
  });
});

describe('window state', () => {
  it('deduplicates, raises focus, and closes cleanly', () => {
    const state = createWindowState();
    const first = state.open({ id: 'one', dedupeKey: 'template:one' });
    const duplicate = state.open({ id: 'duplicate', dedupeKey: 'template:one' });
    const second = state.open({ id: 'two', dedupeKey: 'template:two' });
    expect(duplicate.instance.id).toBe(first.instance.id);
    expect(duplicate.created).toBe(false);
    expect(second.instance.zIndex).toBeGreaterThan(first.instance.zIndex);
    state.focus(first.instance.id);
    expect(first.instance.zIndex).toBeGreaterThan(second.instance.zIndex);
    expect(state.close(first.instance.id).id).toBe(first.instance.id);
    expect(state.getByDedupeKey('template:one')).toBeNull();
  });

  it('selects the highest remaining window after closing the active window', () => {
    const state = createWindowState();
    const one = state.open({ id: 'one', dedupeKey: 'one' }).instance;
    const two = state.open({ id: 'two', dedupeKey: 'two' }).instance;
    state.focus(one.id);
    state.close(one.id);
    expect(state.getActive().id).toBe(two.id);
  });

  it('destroy is idempotent and clears every index', () => {
    const state = createWindowState();
    state.open({ id: 'one', dedupeKey: 'one' });
    state.destroy();
    state.destroy();
    expect(state.values()).toEqual([]);
    expect(state.getActive()).toBeNull();
  });
});

describe('iframe loading state', () => {
  it('shows a timeout fallback and clears its watchdog on destroy', () => {
    let scheduled = null;
    const states = [];
    const controller = createIframeLoadState({
      onState: (state) => states.push(state),
      setTimer: (callback) => {
        scheduled = () => {
          scheduled = null;
          callback();
        };
        return 17;
      },
      clearTimer: (id) => {
        if (id === 17) scheduled = null;
      },
    });
    expect(states).toEqual(['loading']);
    scheduled();
    expect(states).toEqual(['loading', 'error']);
    controller.loaded();
    expect(states).toEqual(['loading', 'error', 'loaded']);
    controller.destroy();
    expect(scheduled).toBeNull();
  });
});

describe('window manager lifecycle', () => {
  it('removes every listener and ignores input after destroy', () => {
    const makeTarget = () => {
      const target = new EventTarget();
      target.clientWidth = 1000;
      target.clientHeight = 700;
      target.hasAttribute = () => true;
      target.setAttribute = () => {};
      return target;
    };
    const surface = makeTarget();
    const layer = makeTarget();
    const viewport = makeTarget();
    viewport.requestAnimationFrame = (callback) => {
      callback();
      return 1;
    };
    viewport.cancelAnimationFrame = () => {};
    viewport.setTimeout = setTimeout;
    viewport.clearTimeout = clearTimeout;
    const manager = createWindowManager({ surface, layer, viewport, baseUrl: 'http://local.test/' });
    manager.destroy();
    manager.destroy();
    const openIntent = new Event('home:desktop-open-intent');
    Object.defineProperty(openIntent, 'detail', { value: { id: 'learning-notes' } });
    surface.dispatchEvent(openIntent);
    viewport.dispatchEvent(new Event('resize'));
    layer.dispatchEvent(new Event('pointermove'));
    expect(manager.getWindows()).toEqual([]);
  });
});
