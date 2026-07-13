export const STICKER_DRAG_THRESHOLD = 4;
export const STICKER_BOUNDS_INSET = 8;

export function exceedsStickerDragThreshold(
  start,
  current,
  threshold = STICKER_DRAG_THRESHOLD,
) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return dx * dx + dy * dy >= threshold * threshold;
}

export function getStickerStartPosition({ surfaceRect, stickerRect }) {
  return {
    x: stickerRect.left - surfaceRect.left,
    y: stickerRect.top - surfaceRect.top,
  };
}

export function clampStickerPosition(
  position,
  surfaceSize,
  stickerSize,
  inset = STICKER_BOUNDS_INSET,
) {
  const maxX = Math.max(inset, surfaceSize.width - stickerSize.width - inset);
  const maxY = Math.max(inset, surfaceSize.height - stickerSize.height - inset);
  return {
    x: Math.min(maxX, Math.max(inset, position.x)),
    y: Math.min(maxY, Math.max(inset, position.y)),
  };
}

export function createDesktopStickerController({
  surface,
  stickers,
  windowRef = window,
  requestFrame,
  cancelFrame,
}) {
  const requestAnimationFrame = requestFrame ?? windowRef.requestAnimationFrame.bind(windowRef);
  const cancelAnimationFrame = cancelFrame ?? windowRef.cancelAnimationFrame.bind(windowRef);
  const handlers = new Map();
  let gesture = null;
  let resizeFrame = null;
  let destroyed = false;
  let suppressedSticker = null;
  let suppressionTimer = null;

  const applyPosition = (sticker, position) => {
    sticker.style.left = `${position.x}px`;
    sticker.style.top = `${position.y}px`;
  };

  const startDragging = (current) => {
    const surfaceRect = surface.getBoundingClientRect();
    const stickerRect = gesture.sticker.getBoundingClientRect();
    const visualPosition = getStickerStartPosition({ surfaceRect, stickerRect });
    gesture.startPosition = {
      x: Number.isFinite(gesture.sticker.offsetLeft)
        ? gesture.sticker.offsetLeft
        : visualPosition.x,
      y: Number.isFinite(gesture.sticker.offsetTop)
        ? gesture.sticker.offsetTop
        : visualPosition.y,
    };
    gesture.visualOffset = {
      x: visualPosition.x - gesture.startPosition.x,
      y: visualPosition.y - gesture.startPosition.y,
    };
    gesture.sticker.dataset.positionMode = 'left';
    gesture.sticker.style.right = 'auto';
    gesture.sticker.style.bottom = 'auto';
    gesture.sticker.classList.add('is-dragging');
    gesture.dragging = true;
    const visualTarget = clampStickerPosition(
      {
        x: gesture.startPosition.x + gesture.visualOffset.x
          + current.x - gesture.startClient.x,
        y: gesture.startPosition.y + gesture.visualOffset.y
          + current.y - gesture.startClient.y,
      },
      { width: surfaceRect.width, height: surfaceRect.height },
      { width: stickerRect.width, height: stickerRect.height },
    );
    applyPosition(gesture.sticker, {
      x: visualTarget.x - gesture.visualOffset.x,
      y: visualTarget.y - gesture.visualOffset.y,
    });
  };

  const onPointerDown = (event) => {
    if (
      destroyed ||
      gesture ||
      event.isPrimary === false ||
      (event.pointerType === 'mouse' && event.button !== 0)
    ) {
      return;
    }
    const sticker = event.currentTarget ?? event.target;
    gesture = {
      sticker,
      pointerId: event.pointerId,
      startClient: { x: event.clientX, y: event.clientY },
      startPosition: null,
      visualOffset: null,
      dragging: false,
    };
    try {
      sticker.setPointerCapture?.(event.pointerId);
    } catch {
      // Programmatic inspection events can lack a native active pointer.
    }
  };

  const onPointerMove = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const current = { x: event.clientX, y: event.clientY };
    if (!gesture.dragging) {
      if (!exceedsStickerDragThreshold(gesture.startClient, current)) return;
      startDragging(current);
      return;
    }
    const surfaceRect = surface.getBoundingClientRect();
    const stickerRect = gesture.sticker.getBoundingClientRect();
    const visualTarget = clampStickerPosition(
      {
        x: gesture.startPosition.x + gesture.visualOffset.x
          + current.x - gesture.startClient.x,
        y: gesture.startPosition.y + gesture.visualOffset.y
          + current.y - gesture.startClient.y,
      },
      { width: surfaceRect.width, height: surfaceRect.height },
      { width: stickerRect.width, height: stickerRect.height },
    );
    applyPosition(gesture.sticker, {
      x: visualTarget.x - gesture.visualOffset.x,
      y: visualTarget.y - gesture.visualOffset.y,
    });
  };

  const finishGesture = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const finished = gesture;
    gesture = null;
    finished.sticker.classList.remove('is-dragging');
    if (finished.dragging) {
      suppressedSticker = finished.sticker;
      if (suppressionTimer !== null) windowRef.clearTimeout(suppressionTimer);
      suppressionTimer = windowRef.setTimeout(() => {
        suppressedSticker = null;
        suppressionTimer = null;
      }, 350);
    }
    if (
      event.type !== 'lostpointercapture' &&
      finished.sticker.hasPointerCapture?.(finished.pointerId)
    ) {
      try {
        finished.sticker.releasePointerCapture(finished.pointerId);
      } catch {
        // The browser may already have released a cancelled pointer.
      }
    }
  };

  const onClick = (event) => {
    if (event.currentTarget !== suppressedSticker && event.target !== suppressedSticker) return;
    event.preventDefault();
    event.stopPropagation();
    suppressedSticker = null;
    if (suppressionTimer !== null) windowRef.clearTimeout(suppressionTimer);
    suppressionTimer = null;
  };

  const constrainConvertedStickers = () => {
    resizeFrame = null;
    const surfaceRect = surface.getBoundingClientRect();
    stickers.forEach((sticker) => {
      if (sticker.dataset.positionMode !== 'left') return;
      const stickerRect = sticker.getBoundingClientRect();
      const visualPosition = getStickerStartPosition({ surfaceRect, stickerRect });
      const clampedVisualPosition = clampStickerPosition(
        visualPosition,
        { width: surfaceRect.width, height: surfaceRect.height },
        { width: stickerRect.width, height: stickerRect.height },
      );
      applyPosition(sticker, {
        x: (Number.parseFloat(sticker.style.left) || 0)
          + clampedVisualPosition.x - visualPosition.x,
        y: (Number.parseFloat(sticker.style.top) || 0)
          + clampedVisualPosition.y - visualPosition.y,
      });
    });
  };

  const onResize = () => {
    if (destroyed || resizeFrame !== null) return;
    resizeFrame = requestAnimationFrame(constrainConvertedStickers);
  };

  stickers.forEach((sticker) => {
    const stickerHandlers = {
      pointerdown: onPointerDown,
      pointermove: onPointerMove,
      pointerup: finishGesture,
      pointercancel: finishGesture,
      lostpointercapture: finishGesture,
      click: onClick,
    };
    Object.entries(stickerHandlers).forEach(([type, handler]) => {
      sticker.addEventListener(type, handler);
    });
    handlers.set(sticker, stickerHandlers);
  });
  windowRef.addEventListener('resize', onResize);

  return {
    getSnapshot() {
      return {
        dragging: Boolean(gesture?.dragging),
        pointerId: gesture?.pointerId ?? null,
        sticker: gesture?.sticker?.dataset.desktopSticker ?? null,
      };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      windowRef.removeEventListener('resize', onResize);
      if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
      resizeFrame = null;
      if (suppressionTimer !== null) windowRef.clearTimeout(suppressionTimer);
      suppressionTimer = null;
      suppressedSticker = null;
      if (gesture) gesture.sticker.classList.remove('is-dragging');
      gesture = null;
      handlers.forEach((stickerHandlers, sticker) => {
        Object.entries(stickerHandlers).forEach(([type, handler]) => {
          sticker.removeEventListener(type, handler);
        });
      });
      handlers.clear();
    },
  };
}
