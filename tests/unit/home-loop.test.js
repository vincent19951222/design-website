import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  LOOP_TERMINAL_LINES,
  createLoopIntentTracker,
} from '../../src/home/home-loop.js';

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
