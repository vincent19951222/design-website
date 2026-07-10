export function clampZoom(zoom) {
  return Math.min(3, Math.max(0.15, zoom));
}

export function screenToWorld(point, viewport) {
  return {
    x: (point.x - viewport.panX) / viewport.zoom,
    y: (point.y - viewport.panY) / viewport.zoom,
  };
}

export function worldToScreen(point, viewport) {
  return {
    x: point.x * viewport.zoom + viewport.panX,
    y: point.y * viewport.zoom + viewport.panY,
  };
}

export function zoomAtPoint(viewport, pointer, requestedZoom) {
  const zoom = clampZoom(requestedZoom);
  const world = screenToWorld(pointer, viewport);
  return {
    panX: pointer.x - world.x * zoom,
    panY: pointer.y - world.y * zoom,
    zoom,
  };
}

export function cardCenter(card) {
  return { x: card.x + card.width / 2, y: card.y + card.height / 2 };
}

export function cardEdgePoint(card, target) {
  const center = cardCenter(card);
  const dx = target.x - center.x;
  const dy = target.y - center.y;
  const halfWidth = card.width / 2;
  const halfHeight = card.height / 2;

  if (dx === 0 && dy === 0) return center;
  if (Math.abs(dx) * halfHeight > Math.abs(dy) * halfWidth) {
    const x = center.x + Math.sign(dx) * halfWidth;
    return { x, y: center.y + (dy * halfWidth) / Math.abs(dx) };
  }

  const y = center.y + Math.sign(dy) * halfHeight;
  return { x: center.x + (dx * halfHeight) / Math.abs(dy), y };
}

export function connectionPath(source, target) {
  const sourceCenter = cardCenter(source);
  const targetCenter = cardCenter(target);
  const start = cardEdgePoint(source, targetCenter);
  const end = cardEdgePoint(target, sourceCenter);
  const dx = end.x - start.x;
  const bend = Math.max(60, Math.abs(dx) * 0.35);
  const controlOne = { x: start.x + Math.sign(dx || 1) * bend, y: start.y };
  const controlTwo = { x: end.x - Math.sign(dx || 1) * bend, y: end.y };
  return `M ${start.x} ${start.y} C ${controlOne.x} ${controlOne.y}, ${controlTwo.x} ${controlTwo.y}, ${end.x} ${end.y}`;
}

export function fitViewport(cards, size, padding = 80) {
  if (cards.length === 0) {
    return { panX: size.width / 2, panY: size.height / 2, zoom: 1 };
  }

  const left = Math.min(...cards.map((card) => card.x));
  const top = Math.min(...cards.map((card) => card.y));
  const right = Math.max(...cards.map((card) => card.x + card.width));
  const bottom = Math.max(...cards.map((card) => card.y + card.height));
  const width = Math.max(1, right - left);
  const height = Math.max(1, bottom - top);
  const zoom = clampZoom(
    Math.min(1, (size.width - padding * 2) / width, (size.height - padding * 2) / height),
  );
  return {
    panX: (size.width - width * zoom) / 2 - left * zoom,
    panY: (size.height - height * zoom) / 2 - top * zoom,
    zoom,
  };
}
