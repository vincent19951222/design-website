import { describe, expect, it, vi } from 'vitest';
import {
  HOME_EVENTS,
  HOME_STATES,
  VISITED_KEY,
  readVisited,
  transitionHomeState,
  transitionHomeStateWithEffect,
  writeVisited,
} from '../../src/home/home.js';

describe('home state', () => {
  it('moves from typing to ready only through intro completion events', () => {
    expect(transitionHomeState(HOME_STATES.INTRO_TYPING, HOME_EVENTS.SKIP_INTRO)).toBe(
      HOME_STATES.INTRO_READY,
    );
    expect(transitionHomeState(HOME_STATES.INTRO_TYPING, HOME_EVENTS.INTRO_COMPLETE)).toBe(
      HOME_STATES.INTRO_READY,
    );
    expect(transitionHomeState(HOME_STATES.INTRO_TYPING, HOME_EVENTS.LAUNCH)).toBe(
      HOME_STATES.INTRO_TYPING,
    );
  });

  it('starts only from ready and ignores repeated launch events', () => {
    expect(transitionHomeState(HOME_STATES.INTRO_READY, HOME_EVENTS.LAUNCH)).toBe(
      HOME_STATES.LAUNCHING,
    );
    expect(transitionHomeState(HOME_STATES.LAUNCHING, HOME_EVENTS.LAUNCH)).toBe(
      HOME_STATES.LAUNCHING,
    );
  });

  it('notifies exactly once for a legal transition', () => {
    const onStateChange = vi.fn();
    expect(
      transitionHomeStateWithEffect(
        HOME_STATES.INTRO_READY,
        HOME_EVENTS.LAUNCH,
        onStateChange,
      ),
    ).toBe(HOME_STATES.LAUNCHING);
    expect(onStateChange).toHaveBeenCalledWith(
      HOME_STATES.LAUNCHING,
      HOME_STATES.INTRO_READY,
    );
  });

  it('does not notify for a repeated or illegal event', () => {
    const onStateChange = vi.fn();
    expect(
      transitionHomeStateWithEffect(
        HOME_STATES.LAUNCHING,
        HOME_EVENTS.LAUNCH,
        onStateChange,
      ),
    ).toBe(HOME_STATES.LAUNCHING);
    expect(onStateChange).not.toHaveBeenCalled();
  });

  it('keeps the current state for unknown events', () => {
    expect(transitionHomeState(HOME_STATES.INTRO_READY, 'unknown')).toBe(
      HOME_STATES.INTRO_READY,
    );
  });

  it('allows launch completion and zoom completion only in order', () => {
    expect(transitionHomeState(HOME_STATES.LAUNCHING, HOME_EVENTS.LAUNCH_COMPLETE)).toBe(
      HOME_STATES.ZOOMING_IN,
    );
    expect(transitionHomeState(HOME_STATES.ZOOMING_IN, HOME_EVENTS.ZOOM_COMPLETE)).toBe(
      HOME_STATES.DESKTOP,
    );
    expect(transitionHomeState(HOME_STATES.INTRO_READY, HOME_EVENTS.LAUNCH_COMPLETE)).toBe(
      HOME_STATES.INTRO_READY,
    );
    expect(transitionHomeState(HOME_STATES.LAUNCHING, HOME_EVENTS.ZOOM_COMPLETE)).toBe(
      HOME_STATES.LAUNCHING,
    );
  });

  it('ignores repeated completion events', () => {
    expect(transitionHomeState(HOME_STATES.ZOOMING_IN, HOME_EVENTS.LAUNCH_COMPLETE)).toBe(
      HOME_STATES.ZOOMING_IN,
    );
    expect(transitionHomeState(HOME_STATES.DESKTOP, HOME_EVENTS.ZOOM_COMPLETE)).toBe(
      HOME_STATES.DESKTOP,
    );
  });

  it('allows the reversible exit and one-way loop sequence', () => {
    expect(transitionHomeState(HOME_STATES.DESKTOP, HOME_EVENTS.EXIT_START)).toBe(
      HOME_STATES.EXITING,
    );
    expect(transitionHomeState(HOME_STATES.EXITING, HOME_EVENTS.EXIT_REWIND)).toBe(
      HOME_STATES.DESKTOP,
    );
    expect(transitionHomeState(HOME_STATES.EXITING, HOME_EVENTS.EXIT_COMPLETE)).toBe(
      HOME_STATES.GOODBYE,
    );
    expect(transitionHomeState(HOME_STATES.GOODBYE, HOME_EVENTS.EXIT_REWIND)).toBe(
      HOME_STATES.EXITING,
    );
    expect(transitionHomeState(HOME_STATES.GOODBYE, HOME_EVENTS.LOOP_REQUEST)).toBe(
      HOME_STATES.LOOP_TYPING,
    );
    expect(
      transitionHomeState(HOME_STATES.LOOP_TYPING, HOME_EVENTS.LOOP_TERMINAL_COMPLETE),
    ).toBe(HOME_STATES.LOOP_READY);
    expect(transitionHomeState(HOME_STATES.LOOP_READY, HOME_EVENTS.LOOP_CONFIRM)).toBe(
      HOME_STATES.LOOPING_BACK,
    );
    expect(transitionHomeState(HOME_STATES.LOOPING_BACK, HOME_EVENTS.LOOP_COMPLETE)).toBe(
      HOME_STATES.DESKTOP,
    );
  });

  it('ignores duplicate and out-of-order exit-loop events', () => {
    expect(transitionHomeState(HOME_STATES.DESKTOP, HOME_EVENTS.EXIT_COMPLETE)).toBe(
      HOME_STATES.DESKTOP,
    );
    expect(transitionHomeState(HOME_STATES.GOODBYE, HOME_EVENTS.EXIT_COMPLETE)).toBe(
      HOME_STATES.GOODBYE,
    );
    expect(transitionHomeState(HOME_STATES.LOOP_TYPING, HOME_EVENTS.LOOP_REQUEST)).toBe(
      HOME_STATES.LOOP_TYPING,
    );
    expect(
      transitionHomeState(HOME_STATES.LOOP_READY, HOME_EVENTS.LOOP_TERMINAL_COMPLETE),
    ).toBe(HOME_STATES.LOOP_READY);
    expect(transitionHomeState(HOME_STATES.LOOPING_BACK, HOME_EVENTS.LOOP_CONFIRM)).toBe(
      HOME_STATES.LOOPING_BACK,
    );
  });
});

describe('home visit persistence', () => {
  it('reads and writes the versioned visit flag', () => {
    const storage = {
      getItem: vi.fn(() => '1'),
      setItem: vi.fn(),
    };
    expect(readVisited(storage)).toBe(true);
    expect(writeVisited(storage)).toBe(true);
    expect(storage.getItem).toHaveBeenCalledWith(VISITED_KEY);
    expect(storage.setItem).toHaveBeenCalledWith(VISITED_KEY, '1');
  });

  it('falls back safely when storage throws', () => {
    const storage = {
      getItem() {
        throw new Error('blocked');
      },
      setItem() {
        throw new Error('blocked');
      },
    };
    expect(readVisited(storage)).toBe(false);
    expect(writeVisited(storage)).toBe(false);
  });
});
