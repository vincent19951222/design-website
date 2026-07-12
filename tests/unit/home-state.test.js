import { describe, expect, it, vi } from 'vitest';
import {
  HOME_EVENTS,
  HOME_STATES,
  VISITED_KEY,
  readVisited,
  transitionHomeState,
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
