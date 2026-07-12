import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createTerminalSequence, TERMINAL_LINES } from '../../src/home/terminal.js';

describe('terminal sequence', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reveals every line in data order and completes once', async () => {
    const revealed = [];
    const onComplete = vi.fn();
    const sequence = createTerminalSequence({
      lines: TERMINAL_LINES,
      onReveal: (line, index) => revealed.push([line.text, index]),
      onComplete,
    });
    sequence.start();
    await vi.runAllTimersAsync();
    expect(revealed.map((item) => item[0])).toEqual(TERMINAL_LINES.map((line) => line.text));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('reveals all remaining lines and completes once when skipped repeatedly', () => {
    const onReveal = vi.fn();
    const onComplete = vi.fn();
    const sequence = createTerminalSequence({ lines: TERMINAL_LINES, onReveal, onComplete });
    sequence.start();
    sequence.finish();
    sequence.finish();
    expect(onReveal).toHaveBeenCalledTimes(TERMINAL_LINES.length);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('cancels without completing', async () => {
    const onComplete = vi.fn();
    const sequence = createTerminalSequence({
      lines: TERMINAL_LINES,
      onReveal: vi.fn(),
      onComplete,
    });
    sequence.start();
    sequence.cancel();
    await vi.runAllTimersAsync();
    expect(onComplete).not.toHaveBeenCalled();
  });
});
