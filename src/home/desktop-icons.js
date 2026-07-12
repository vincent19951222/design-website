export const ICON_DRAG_THRESHOLD = 4;

export function exceedsDragThreshold(start, current, threshold = ICON_DRAG_THRESHOLD) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return dx * dx + dy * dy >= threshold * threshold;
}

export function clampIconPosition(position, bounds, iconSize, padding = 8) {
  const maxX = Math.max(padding, bounds.width - iconSize.width - padding);
  const maxY = Math.max(padding, bounds.height - iconSize.height - padding);
  return {
    x: Math.min(maxX, Math.max(padding, position.x)),
    y: Math.min(maxY, Math.max(padding, position.y)),
  };
}
