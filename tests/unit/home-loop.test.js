import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LOOP_TERMINAL_LINES,
  createHomeLoop,
  createLoopIntentTracker,
} from '../../src/home/home-loop.js';

function createFakeNode(documentRef) {
  const listeners = new Map();
  return {
    ownerDocument: documentRef,
    hidden: false,
    disabled: false,
    children: [],
    className: '',
    textContent: '',
    classList: {
      add: vi.fn(),
      remove: vi.fn(),
    },
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    append(...nodes) {
      this.children.push(...nodes);
    },
    replaceChildren(...nodes) {
      this.children = [...nodes];
    },
    setAttribute: vi.fn(),
    focus: vi.fn(),
    closest: vi.fn(() => null),
    dispatch(type, event = {}) {
      listeners.get(type)?.({ currentTarget: this, target: this, ...event });
    },
  };
}

function createLoopHarness() {
  const windowListeners = new Map();
  let frame = null;
  const documentRef = { createElement: null };
  documentRef.createElement = vi.fn(() => createFakeNode(documentRef));
  const sticky = createFakeNode(documentRef);
  const goodbyeContent = createFakeNode(documentRef);
  const terminal = createFakeNode(documentRef);
  const terminalLines = createFakeNode(documentRef);
  const backButton = createFakeNode(documentRef);
  const returnButton = createFakeNode(documentRef);
  const overlay = createFakeNode(documentRef);
  const liveRegion = createFakeNode(documentRef);
  const windowRef = {
    setTimeout,
    clearTimeout,
    requestAnimationFrame: vi.fn((callback) => {
      frame = callback;
      return 17;
    }),
    cancelAnimationFrame: vi.fn(() => {
      frame = null;
    }),
    addEventListener: vi.fn((type, handler) => windowListeners.set(type, handler)),
    removeEventListener: vi.fn((type) => windowListeners.delete(type)),
  };
  return {
    sticky,
    goodbyeContent,
    terminal,
    terminalLines,
    backButton,
    returnButton,
    overlay,
    liveRegion,
    windowRef,
    windowListeners,
    runFrame() {
      const current = frame;
      frame = null;
      current?.();
    },
  };
}

describe('loop intent tracker', () => {
  it('fires once after 96px of positive wheel input', () => {
    const tracker = createLoopIntentTracker();
    expect(tracker.addWheel(40, 0)).toBe(false);
    expect(tracker.addWheel(55, 100)).toBe(false);
    expect(tracker.addWheel(1, 200)).toBe(true);
    expect(tracker.addWheel(200, 250)).toBe(false);
  });

  it('expires old wheel input and resets on reverse input', () => {
    const tracker = createLoopIntentTracker();
    expect(tracker.addWheel(80, 0)).toBe(false);
    expect(tracker.addWheel(20, 700)).toBe(false);
    expect(tracker.addWheel(-10, 710)).toBe(false);
    expect(tracker.getSnapshot().wheelDistance).toBe(0);
  });

  it('fires once after a 48px upward touch gesture', () => {
    const tracker = createLoopIntentTracker();
    tracker.startTouch(500, 0);
    expect(tracker.moveTouch(460, 100)).toBe(false);
    expect(tracker.moveTouch(452, 150)).toBe(true);
    expect(tracker.moveTouch(400, 200)).toBe(false);
  });

  it('resets all state for a new loop', () => {
    const tracker = createLoopIntentTracker();
    tracker.addWheel(96, 0);
    tracker.reset();
    expect(tracker.getSnapshot()).toEqual({
      locked: false,
      wheelDistance: 0,
      touchStartY: null,
      lastInputAt: null,
    });
  });
});

describe('loop terminal data', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('uses the approved generic restart content', () => {
    expect(LOOP_TERMINAL_LINES.map((line) => line.text)).toEqual([
      'learning-os restart --fresh',
      'closing previous workspace — done',
      'clearing transient desktop state — done',
      'mounting a new learning session — done',
      'ready — press Enter to return',
    ]);
  });
});

describe('home loop controller', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('deduplicates request, terminal completion, confirm, and return completion', async () => {
    const onRequest = vi.fn();
    const onGoodbyeCovered = vi.fn();
    const onTerminalComplete = vi.fn();
    const onConfirm = vi.fn();
    const onReturnCovered = vi.fn();
    const onComplete = vi.fn();
    const harness = createLoopHarness();
    const loop = createHomeLoop({
      ...harness,
      onRequest,
      onGoodbyeCovered,
      onTerminalComplete,
      onConfirm,
      onReturnCovered,
      onComplete,
    });
    loop.setGoodbyeActive(true);
    expect(loop.request()).toBe(true);
    expect(loop.request()).toBe(false);
    await vi.runAllTimersAsync();
    expect(onRequest).toHaveBeenCalledTimes(1);
    expect(onGoodbyeCovered).toHaveBeenCalledTimes(1);
    expect(onTerminalComplete).toHaveBeenCalledTimes(1);
    expect(loop.confirm()).toBe(true);
    expect(loop.confirm()).toBe(false);
    await vi.advanceTimersByTimeAsync(220);
    harness.runFrame();
    await vi.advanceTimersByTimeAsync(180);
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onReturnCovered).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('cancels a pending handoff frame during destroy', async () => {
    const harness = createLoopHarness();
    const loop = createHomeLoop(harness);
    loop.setGoodbyeActive(true);
    loop.request();
    loop.finishTyping();
    loop.confirm();
    await vi.advanceTimersByTimeAsync(220);
    expect(harness.windowRef.requestAnimationFrame).toHaveBeenCalledTimes(1);
    loop.destroy();
    expect(harness.windowRef.cancelAnimationFrame).toHaveBeenCalledWith(17);
  });

  it('ignores restart input while the Home route is inactive', () => {
    const onRequest = vi.fn();
    const harness = createLoopHarness();
    const loop = createHomeLoop({ ...harness, onRequest });
    loop.setGoodbyeActive(true);
    loop.setActive(false);
    expect(loop.request()).toBe(false);
    harness.windowListeners.get('wheel')({ deltaY: 120, timeStamp: 10 });
    expect(onRequest).not.toHaveBeenCalled();
    loop.setActive(true);
    expect(loop.request()).toBe(true);
  });
});
