import { describe, expect, it } from 'vitest';
import {
  clampStickerPosition,
  createDesktopStickerController,
  exceedsStickerDragThreshold,
  getStickerStartPosition,
} from '../../src/home/desktop-stickers.js';

function createClassList() {
  const values = new Set();
  return {
    add: (...names) => names.forEach((name) => values.add(name)),
    remove: (...names) => names.forEach((name) => values.delete(name)),
    contains: (name) => values.has(name),
  };
}

function createStickerFixture() {
  const surface = new EventTarget();
  const windowRef = new EventTarget();
  let surfaceRect = { left: 100, top: 50, width: 600, height: 400 };
  surface.getBoundingClientRect = () => surfaceRect;
  const createSticker = (name, rect) => {
    const sticker = new EventTarget();
    sticker.dataset = { desktopSticker: name };
    sticker.style = { left: '', top: '', right: '', bottom: '' };
    sticker.classList = createClassList();
    sticker.capture = null;
    sticker.setPointerCapture = (id) => { sticker.capture = id; };
    sticker.hasPointerCapture = (id) => sticker.capture === id;
    sticker.releasePointerCapture = () => { sticker.capture = null; };
    sticker.getBoundingClientRect = () => {
      if (sticker.dataset.positionMode === 'left') {
        return {
          left: surfaceRect.left + Number.parseFloat(sticker.style.left),
          top: surfaceRect.top + Number.parseFloat(sticker.style.top),
          width: rect.width,
          height: rect.height,
        };
      }
      return rect;
    };
    return sticker;
  };
  const stickers = [
    createSticker('note', { left: 140, top: 110, width: 140, height: 160 }),
    createSticker('grid', { left: 548, top: 278, width: 140, height: 160 }),
  ];
  let nextFrameId = 0;
  const frames = new Map();
  windowRef.setTimeout = setTimeout;
  windowRef.clearTimeout = clearTimeout;
  const controller = createDesktopStickerController({
    surface,
    stickers,
    windowRef,
    requestFrame(callback) {
      nextFrameId += 1;
      frames.set(nextFrameId, callback);
      return nextFrameId;
    },
    cancelFrame(id) {
      frames.delete(id);
    },
  });
  return {
    controller,
    frames,
    setSurfaceRect: (rect) => { surfaceRect = rect; },
    stickers,
    windowRef,
  };
}

function dispatchPointer(target, type, values = {}) {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperties(event, {
    pointerId: { value: values.pointerId ?? 1 },
    pointerType: { value: values.pointerType ?? 'mouse' },
    isPrimary: { value: values.isPrimary ?? true },
    button: { value: values.button ?? 0 },
    clientX: { value: values.clientX ?? 0 },
    clientY: { value: values.clientY ?? 0 },
  });
  target.dispatchEvent(event);
  return event;
}

describe('desktop sticker geometry', () => {
  it('starts at the 4px threshold', () => {
    expect(exceedsStickerDragThreshold({ x: 10, y: 10 }, { x: 13, y: 12 })).toBe(false);
    expect(exceedsStickerDragThreshold({ x: 10, y: 10 }, { x: 14, y: 10 })).toBe(true);
  });

  it.each([
    ['left/top', { left: 40, top: 60, right: null, bottom: null }],
    ['left/bottom', { left: 40, top: 228, right: null, bottom: 12 }],
    ['right/top', { left: 448, top: 60, right: 12, bottom: null }],
    ['right/bottom', { left: 448, top: 228, right: 12, bottom: 12 }],
  ])('converts %s visual placement to left/top', (_name, position) => {
    expect(getStickerStartPosition({
      surfaceRect: { left: 100, top: 50, width: 600, height: 400 },
      stickerRect: {
        left: 100 + position.left,
        top: 50 + position.top,
        width: 140,
        height: 160,
      },
    })).toEqual({ x: position.left, y: position.top });
  });

  it('keeps the sticker inside an 8px inset', () => {
    expect(clampStickerPosition(
      { x: -40, y: 500 },
      { width: 600, height: 400 },
      { width: 140, height: 160 },
    )).toEqual({ x: 8, y: 232 });
  });

  it('returns a finite 8px origin when the surface is smaller', () => {
    expect(clampStickerPosition(
      { x: 50, y: 50 },
      { width: 80, height: 60 },
      { width: 140, height: 160 },
    )).toEqual({ x: 8, y: 8 });
  });
});

describe('desktop sticker controller', () => {
  it('ignores non-primary input and waits for the 4px threshold', () => {
    const { controller, stickers } = createStickerFixture();
    const note = stickers[0];
    dispatchPointer(note, 'pointerdown', { isPrimary: false, clientX: 150, clientY: 120 });
    expect(note.capture).toBeNull();
    dispatchPointer(note, 'pointerdown', { clientX: 150, clientY: 120 });
    expect(note.capture).toBe(1);
    dispatchPointer(note, 'pointermove', { clientX: 153, clientY: 120 });
    expect(note.dataset.positionMode).toBeUndefined();
    dispatchPointer(note, 'pointermove', { clientX: 154, clientY: 120 });
    expect(note.dataset.positionMode).toBe('left');
    expect(note.style.right).toBe('auto');
    expect(note.style.bottom).toBe('auto');
    expect(note.classList.contains('is-dragging')).toBe(true);
    controller.destroy();
  });

  it('clamps dragging and shares cleanup for cancel and lost capture', () => {
    const { controller, stickers } = createStickerFixture();
    const note = stickers[0];
    dispatchPointer(note, 'pointerdown', { clientX: 150, clientY: 120 });
    dispatchPointer(note, 'pointermove', { clientX: -500, clientY: 900 });
    expect(note.style.left).toBe('8px');
    expect(note.style.top).toBe('232px');
    dispatchPointer(note, 'pointercancel');
    expect(note.classList.contains('is-dragging')).toBe(false);
    dispatchPointer(note, 'pointerdown', { pointerId: 2, clientX: 20, clientY: 20 });
    dispatchPointer(note, 'pointermove', { pointerId: 2, clientX: 24, clientY: 20 });
    dispatchPointer(note, 'lostpointercapture', { pointerId: 2 });
    expect(note.classList.contains('is-dragging')).toBe(false);
    controller.destroy();
  });

  it('suppresses the click following a real drag', () => {
    const { controller, stickers } = createStickerFixture();
    const note = stickers[0];
    dispatchPointer(note, 'pointerdown', { clientX: 150, clientY: 120 });
    dispatchPointer(note, 'pointermove', { clientX: 154, clientY: 120 });
    dispatchPointer(note, 'pointerup', { clientX: 154, clientY: 120 });
    const click = new Event('click', { bubbles: true, cancelable: true });
    note.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    controller.destroy();
  });

  it('coalesces Resize and reclamps only converted stickers', () => {
    const { controller, frames, setSurfaceRect, stickers, windowRef } = createStickerFixture();
    const [note, grid] = stickers;
    dispatchPointer(note, 'pointerdown', { clientX: 150, clientY: 120 });
    dispatchPointer(note, 'pointermove', { clientX: 500, clientY: 300 });
    dispatchPointer(note, 'pointerup', { clientX: 500, clientY: 300 });
    setSurfaceRect({ left: 100, top: 50, width: 260, height: 240 });
    windowRef.dispatchEvent(new Event('resize'));
    windowRef.dispatchEvent(new Event('resize'));
    expect(frames.size).toBe(1);
    [...frames.values()][0]();
    expect(note.style.left).toBe('112px');
    expect(note.style.top).toBe('72px');
    expect(grid.dataset.positionMode).toBeUndefined();
    controller.destroy();
  });

  it('cancels pending work and ignores pointers after destroy', () => {
    const { controller, frames, stickers, windowRef } = createStickerFixture();
    windowRef.dispatchEvent(new Event('resize'));
    controller.destroy();
    dispatchPointer(stickers[0], 'pointerdown', { clientX: 150, clientY: 120 });
    expect(frames.size).toBe(0);
    expect(stickers[0].capture).toBeNull();
  });
});
