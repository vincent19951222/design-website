const MINIMAP_FALLBACK_SIZE = { width: 202, height: 130 };
const EMPTY_BOUNDS = { left: -500, top: -400, width: 1000, height: 800 };
const BOUNDS_PADDING = 300;

export function boundsForCards(cards) {
  if (cards.length === 0) return EMPTY_BOUNDS;

  const left = Math.min(...cards.map((card) => card.x)) - BOUNDS_PADDING;
  const top = Math.min(...cards.map((card) => card.y)) - BOUNDS_PADDING;
  const right = Math.max(...cards.map((card) => card.x + card.width)) + BOUNDS_PADDING;
  const bottom = Math.max(...cards.map((card) => card.y + card.height)) + BOUNDS_PADDING;
  return { left, top, width: right - left, height: bottom - top };
}

function minimapSize(element) {
  return {
    width: element.clientWidth || MINIMAP_FALLBACK_SIZE.width,
    height: element.clientHeight || MINIMAP_FALLBACK_SIZE.height,
  };
}

function mapRect(rect, bounds, size) {
  return {
    left: ((rect.left - bounds.left) / bounds.width) * size.width,
    top: ((rect.top - bounds.top) / bounds.height) * size.height,
    width: (rect.width / bounds.width) * size.width,
    height: (rect.height / bounds.height) * size.height,
  };
}

export function updateMinimap(elements, workspace) {
  const bounds = boundsForCards(workspace.cards);
  const size = minimapSize(elements.minimap);
  elements.minimap.dataset.bounds = JSON.stringify(bounds);

  const dots = new Map(
    [...elements.minimapCards.querySelectorAll('[data-card-id]')].map((dot) => [
      dot.dataset.cardId,
      dot,
    ]),
  );
  for (const card of workspace.cards) {
    if (card.hidden) continue;
    let dot = dots.get(card.id);
    if (!dot) {
      dot = document.createElement('span');
      dot.className = 'minimap-dot';
      dot.dataset.cardId = card.id;
      elements.minimapCards.append(dot);
    }
    dots.delete(card.id);
    const mapped = mapRect(
      { left: card.x, top: card.y, width: card.width, height: card.height },
      bounds,
      size,
    );
    dot.style.left = `${mapped.left}px`;
    dot.style.top = `${mapped.top}px`;
    dot.style.width = `${mapped.width}px`;
    dot.style.height = `${mapped.height}px`;
  }
  for (const dot of dots.values()) dot.remove();

  const zoom = workspace.viewport.zoom;
  const viewportRect = mapRect(
    {
      left: -workspace.viewport.panX / zoom,
      top: -workspace.viewport.panY / zoom,
      width: elements.viewport.clientWidth / zoom,
      height: elements.viewport.clientHeight / zoom,
    },
    bounds,
    size,
  );
  elements.minimapViewport.style.left = `${viewportRect.left}px`;
  elements.minimapViewport.style.top = `${viewportRect.top}px`;
  elements.minimapViewport.style.width = `${viewportRect.width}px`;
  elements.minimapViewport.style.height = `${viewportRect.height}px`;
}

export function bindMinimap(elements, api) {
  elements.minimap.addEventListener('click', (event) => {
    const bounds = JSON.parse(elements.minimap.dataset.bounds);
    const rect = elements.minimap.getBoundingClientRect();
    const worldX = bounds.left + ((event.clientX - rect.left) / rect.width) * bounds.width;
    const worldY = bounds.top + ((event.clientY - rect.top) / rect.height) * bounds.height;
    const workspace = api.getWorkspace();
    const zoom = workspace.viewport.zoom;

    api.updateViewport({
      panX: elements.viewport.clientWidth / 2 - worldX * zoom,
      panY: elements.viewport.clientHeight / 2 - worldY * zoom,
      zoom,
    });
    api.refreshMinimap();
  });
}
