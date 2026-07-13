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
