import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLaunchProgress } from '../../src/home/launch-transition.js';

describe('launch progress', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reports all twelve steps and completes once', async () => {
    const steps = [];
    const onComplete = vi.fn();
    const progress = createLaunchProgress({
      onStep: (step) => steps.push(step),
      onComplete,
    });
    progress.start();
    progress.start();
    await vi.runAllTimersAsync();
    expect(steps).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('does not complete after cancellation', async () => {
    const onComplete = vi.fn();
    const progress = createLaunchProgress({ onStep: vi.fn(), onComplete });
    progress.start();
    progress.cancel();
    await vi.runAllTimersAsync();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
