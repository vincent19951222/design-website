import { describe, expect, it } from 'vitest';
import {
  calculateRepulsion,
  clampTransientStarPoint,
  createDesktopStarField,
  deriveStarMotion,
  getStarBasePoint,
  isBlankDesktopTarget,
  renderStarFrame,
} from '../../src/home/desktop-stars.js';

function createStarFieldFixture({ reducedMotion = false } = {}) {
  const surface = new EventTarget();
  const windowRef = new EventTarget();
  const documentRef = new EventTarget();
  const stars = [{ style: {} }, { style: {} }];
  const starData = [
    { x: 25, y: 25, opacity: 0.6 },
    { x: 75, y: 75, opacity: 0.8 },
  ];
  let rect = { left: 10, top: 20, width: 800, height: 400 };
  let rectReads = 0;
  let visibilityState = 'visible';
  let nextFrameId = 0;
  const frames = new Map();
  const timers = new Map();
  let nextTimerId = 0;

  const createElement = () => {
    const element = new EventTarget();
    element.dataset = {};
    element.style = {};
    element.className = '';
    element.setAttribute = () => {};
    element.remove = () => {
      const index = surface.children.indexOf(element);
      if (index >= 0) surface.children.splice(index, 1);
    };
    return element;
  };

  surface.getBoundingClientRect = () => {
    rectReads += 1;
    return rect;
  };
  Object.defineProperty(documentRef, 'visibilityState', {
    get: () => visibilityState,
  });
  documentRef.createElement = createElement;
  windowRef.innerWidth = 1440;
  surface.children = [];
  surface.append = (element) => surface.children.push(element);

  const field = createDesktopStarField({
    surface,
    stars,
    starData,
    reducedMotion,
    windowRef,
    documentRef,
    requestFrame(callback) {
      nextFrameId += 1;
      frames.set(nextFrameId, callback);
      return nextFrameId;
    },
    cancelFrame(id) {
      frames.delete(id);
    },
    setTimer(callback) {
      nextTimerId += 1;
      timers.set(nextTimerId, callback);
      return nextTimerId;
    },
    clearTimer(id) {
      timers.delete(id);
    },
  });

  return {
    field,
    frames,
    timers,
    getRectReads: () => rectReads,
    setRect: (nextRect) => { rect = nextRect; },
    setVisibility: (nextState) => { visibilityState = nextState; },
    surface,
    windowRef,
    documentRef,
  };
}

function dispatchSurfaceClick(surface, x = 100, y = 100) {
  const event = new Event('click');
  Object.defineProperties(event, {
    clientX: { value: x },
    clientY: { value: y },
  });
  surface.dispatchEvent(event);
}

describe('desktop star math', () => {
  it('returns no repulsion outside the radius', () => {
    expect(calculateRepulsion(
      { x: 100, y: 100 },
      { x: 220, y: 100, active: true, pointerType: 'mouse' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 0, y: 0 });
  });

  it('uses squared falloff away from the pointer', () => {
    expect(calculateRepulsion(
      { x: 148, y: 100 },
      { x: 100, y: 100, active: true, pointerType: 'pen' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 5.5, y: 0 });
  });

  it('uses a finite deterministic fallback when positions overlap', () => {
    const result = calculateRepulsion(
      { x: 100, y: 100 },
      { x: 100, y: 100, active: true, pointerType: 'mouse' },
      { radius: 96, maxOffset: 22, fallbackAngle: Math.PI / 2 },
    );
    expect(result.x).toBeCloseTo(0, 5);
    expect(result.y).toBeCloseTo(22, 5);
  });

  it('disables proximity for touch', () => {
    expect(calculateRepulsion(
      { x: 100, y: 100 },
      { x: 101, y: 100, active: true, pointerType: 'touch' },
      { radius: 96, maxOffset: 22, fallbackAngle: 0 },
    )).toEqual({ x: 0, y: 0 });
  });

  it('derives stable parameters from only the star index', () => {
    expect(deriveStarMotion(4)).toEqual(deriveStarMotion(4));
    expect(deriveStarMotion(4)).not.toEqual(deriveStarMotion(5));
  });

  it('maps percentage positions through the latest surface size', () => {
    expect(getStarBasePoint({ x: 25, y: 75 }, { width: 800, height: 400 }))
      .toEqual({ x: 200, y: 300 });
    expect(getStarBasePoint({ x: 25, y: 75 }, { width: 400, height: 200 }))
      .toEqual({ x: 100, y: 150 });
  });

  it('renders the same frame for the same inputs', () => {
    const input = {
      timeMs: 2400,
      star: { x: 25, y: 75, opacity: 0.7 },
      motion: deriveStarMotion(3),
      surface: { width: 800, height: 400 },
      pointer: { x: 200, y: 220, active: true, pointerType: 'mouse' },
      radius: 96,
      maxOffset: 22,
    };
    expect(renderStarFrame(input)).toEqual(renderStarFrame(input));
  });
});

describe('desktop star field lifecycle', () => {
  it('starts inactive and schedules only one animation loop when activated', () => {
    const { field, frames } = createStarFieldFixture();
    expect(frames.size).toBe(0);
    field.setActive(true);
    field.setActive(true);
    expect(frames.size).toBe(1);
    expect(field.getSnapshot()).toEqual({
      active: true,
      running: true,
      pointer: { x: 0, y: 0, active: false, pointerType: 'mouse' },
      transientCount: 0,
    });
  });

  it('pauses while hidden and resumes exactly once when visible', () => {
    const { documentRef, field, frames, setVisibility } = createStarFieldFixture();
    field.setActive(true);
    setVisibility('hidden');
    documentRef.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(0);
    expect(field.getSnapshot().running).toBe(false);
    setVisibility('visible');
    documentRef.dispatchEvent(new Event('visibilitychange'));
    documentRef.dispatchEvent(new Event('visibilitychange'));
    expect(frames.size).toBe(1);
  });

  it('invalidates the cached surface rectangle after Resize', () => {
    const { field, getRectReads, setRect, windowRef } = createStarFieldFixture();
    field.setActive(true);
    expect(getRectReads()).toBe(1);
    setRect({ left: 10, top: 20, width: 400, height: 200 });
    windowRef.dispatchEvent(new Event('resize'));
    field.seek(2400);
    expect(getRectReads()).toBe(2);
  });

  it('never schedules motion in reduced motion', () => {
    const { field, frames } = createStarFieldFixture({ reducedMotion: true });
    field.setActive(true);
    expect(frames.size).toBe(0);
    expect(field.getSnapshot().running).toBe(false);
  });

  it('destroys idempotently and cannot restart', () => {
    const { field, frames, windowRef } = createStarFieldFixture();
    field.setActive(true);
    field.destroy();
    field.destroy();
    field.setActive(true);
    windowRef.dispatchEvent(new Event('resize'));
    expect(frames.size).toBe(0);
  });
});

describe('transient desktop stars', () => {
  it('converts and clamps client coordinates to an 8px inset', () => {
    expect(clampTransientStarPoint(
      { x: 4, y: 900 },
      { left: 10, top: 20, width: 600, height: 400 },
    )).toEqual({ x: 8, y: 392 });
  });

  it('accepts background targets and rejects every interactive desktop target', () => {
    const surface = {};
    expect(isBlankDesktopTarget(surface, surface)).toBe(true);
    expect(isBlankDesktopTarget({ closest: () => null }, surface)).toBe(true);
    for (const selector of [
      '[data-desktop-icon]',
      '[data-desktop-sticker]',
      '[data-desktop-window]',
      '[data-window-layer]',
      'button',
      'a',
      'input',
      'textarea',
      'select',
      'iframe',
    ]) {
      const target = { closest: (query) => query.includes(selector) ? {} : null };
      expect(isBlankDesktopTarget(target, surface)).toBe(false);
    }
  });

  it('creates deterministic transient nodes only while active', () => {
    const { field, surface } = createStarFieldFixture();
    dispatchSurfaceClick(surface);
    expect(surface.children).toHaveLength(0);
    field.setActive(true);
    dispatchSurfaceClick(surface, 110, 120);
    expect(surface.children).toHaveLength(1);
    expect(surface.children[0].dataset.transientStar).toBe('1');
    expect(field.getSnapshot().transientCount).toBe(1);
  });

  it('keeps at most twelve nodes and removes the oldest first', () => {
    const { field, surface } = createStarFieldFixture();
    field.setActive(true);
    for (let index = 0; index < 13; index += 1) dispatchSurfaceClick(surface, 40 + index, 80);
    expect(surface.children).toHaveLength(12);
    expect(surface.children[0].dataset.transientStar).toBe('2');
    expect(surface.children.at(-1).dataset.transientStar).toBe('13');
  });

  it('removes nodes on animationend or the fallback timer', () => {
    const { field, surface, timers } = createStarFieldFixture();
    field.setActive(true);
    dispatchSurfaceClick(surface);
    surface.children[0].dispatchEvent(new Event('animationend'));
    expect(surface.children).toHaveLength(0);
    expect(timers.size).toBe(0);
    dispatchSurfaceClick(surface);
    [...timers.values()][0]();
    expect(surface.children).toHaveLength(0);
  });

  it('disables creation in reduced motion and clears nodes and timers on destroy', () => {
    const reduced = createStarFieldFixture({ reducedMotion: true });
    reduced.field.setActive(true);
    dispatchSurfaceClick(reduced.surface);
    expect(reduced.surface.children).toHaveLength(0);

    const fixture = createStarFieldFixture();
    fixture.field.setActive(true);
    dispatchSurfaceClick(fixture.surface);
    fixture.field.destroy();
    expect(fixture.surface.children).toHaveLength(0);
    expect(fixture.timers.size).toBe(0);
  });
});
