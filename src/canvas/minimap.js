const MINIMAP_FALLBACK_SIZE = { width: 202, height: 130 };
const EMPTY_BOUNDS = { left: -500, top: -400, width: 1000, height: 800 };
const BOUNDS_PADDING = 300;
const caches = new WeakMap();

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

function sameRect(first, second) {
  return (
    first?.left === second.left &&
    first?.top === second.top &&
    first?.width === second.width &&
    first?.height === second.height
  );
}

function sameSize(first, second) {
  return first?.width === second.width && first?.height === second.height;
}

function cacheFor(elements) {
  let cache = caches.get(elements.minimap);
  if (!cache) {
    cache = {
      bounds: null,
      size: null,
      layoutVersion: 0,
      dots: new Map(),
      geometry: new Map(),
      cardIndexes: new Map(),
    };
    caches.set(elements.minimap, cache);
  }
  return cache;
}

function geometryFor(card) {
  return `${card.x}:${card.y}:${card.width}:${card.height}`;
}

function removeDot(cache, cardId) {
  cache.dots.get(cardId)?.remove();
  cache.dots.delete(cardId);
  cache.geometry.delete(cardId);
}

function updateDot(elements, cache, card, force = false) {
  if (card.hidden) {
    removeDot(cache, card.id);
    return;
  }

  let dot = cache.dots.get(card.id);
  if (!dot) {
    dot = document.createElement('span');
    dot.className = 'minimap-dot';
    dot.dataset.cardId = card.id;
    elements.minimapCards.append(dot);
    cache.dots.set(card.id, dot);
    force = true;
  }

  const geometry = geometryFor(card);
  const previous = cache.geometry.get(card.id);
  if (
    !force &&
    previous?.geometry === geometry &&
    previous?.layoutVersion === cache.layoutVersion
  ) {
    return;
  }

  const mapped = mapRect(
    { left: card.x, top: card.y, width: card.width, height: card.height },
    cache.bounds,
    cache.size,
  );
  dot.style.left = `${mapped.left}px`;
  dot.style.top = `${mapped.top}px`;
  dot.style.width = `${mapped.width}px`;
  dot.style.height = `${mapped.height}px`;
  cache.geometry.set(card.id, { geometry, layoutVersion: cache.layoutVersion });
}

export function updateMinimap(elements, workspace) {
  const cache = cacheFor(elements);
  const bounds = boundsForCards(workspace.cards);
  const size = minimapSize(elements.minimap);
  const layoutChanged = !sameRect(cache.bounds, bounds) || !sameSize(cache.size, size);
  cache.bounds = bounds;
  cache.size = size;
  if (layoutChanged) cache.layoutVersion += 1;
  elements.minimap.dataset.bounds = JSON.stringify(bounds);

  const activeCardIds = new Set();
  cache.cardIndexes.clear();
  for (const [index, card] of workspace.cards.entries()) {
    activeCardIds.add(card.id);
    cache.cardIndexes.set(card.id, index);
    updateDot(elements, cache, card, layoutChanged);
  }
  for (const cardId of cache.dots.keys()) {
    if (!activeCardIds.has(cardId)) removeDot(cache, cardId);
  }

  updateMinimapViewport(elements, workspace);
}

export function updateMinimapViewport(elements, workspace) {
  const cache = cacheFor(elements);
  if (!cache.bounds || !cache.size) {
    updateMinimap(elements, workspace);
    return;
  }

  const zoom = workspace.viewport.zoom;
  const viewportRect = mapRect(
    {
      left: -workspace.viewport.panX / zoom,
      top: -workspace.viewport.panY / zoom,
      width: elements.viewport.clientWidth / zoom,
      height: elements.viewport.clientHeight / zoom,
    },
    cache.bounds,
    cache.size,
  );
  elements.minimapViewport.style.left = `${viewportRect.left}px`;
  elements.minimapViewport.style.top = `${viewportRect.top}px`;
  elements.minimapViewport.style.width = `${viewportRect.width}px`;
  elements.minimapViewport.style.height = `${viewportRect.height}px`;
}

export function updateMinimapCard(elements, workspace, cardId) {
  const cache = cacheFor(elements);
  if (!cache.bounds || !cache.size) {
    updateMinimap(elements, workspace);
    return;
  }

  const cardIndex = cache.cardIndexes.get(cardId);
  const card = workspace.cards[cardIndex];
  if (card) updateDot(elements, cache, card);
  else removeDot(cache, cardId);
}

export function bindMinimap(elements, api) {
  elements.minimap.addEventListener('click', (event) => {
    const bounds = JSON.parse(elements.minimap.dataset.bounds);
    const rect = elements.minimap.getBoundingClientRect();
    const worldX =
      bounds.left +
      ((event.clientX - rect.left - elements.minimap.clientLeft) /
        elements.minimap.clientWidth) *
        bounds.width;
    const worldY =
      bounds.top +
      ((event.clientY - rect.top - elements.minimap.clientTop) /
        elements.minimap.clientHeight) *
        bounds.height;
    const workspace = api.getWorkspace();
    const zoom = workspace.viewport.zoom;

    api.updateViewport({
      panX: elements.viewport.clientWidth / 2 - worldX * zoom,
      panY: elements.viewport.clientHeight / 2 - worldY * zoom,
      zoom,
    });
  });

  const observer = new ResizeObserver(() => api.refreshMinimap());
  observer.observe(elements.viewport);
  observer.observe(elements.minimap);
}
