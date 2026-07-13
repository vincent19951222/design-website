export const WINDOW_PADDING = 8;
export const WINDOW_DRAG_THRESHOLD = 4;
export const DESKTOP_MIN_SIZE = Object.freeze({ width: 320, height: 220 });
export const MOBILE_MIN_SIZE = Object.freeze({ width: 280, height: 200 });

export function exceedsWindowDragThreshold(start, current, threshold = WINDOW_DRAG_THRESHOLD) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return dx * dx + dy * dy >= threshold * threshold;
}

export function clampWindowRect(rect, surface, { mobile = false, padding = WINDOW_PADDING } = {}) {
  const minimum = mobile ? MOBILE_MIN_SIZE : DESKTOP_MIN_SIZE;
  const availableWidth = Math.max(1, surface.width - padding * 2);
  const availableHeight = Math.max(1, surface.height - padding * 2);
  const width = Math.min(
    availableWidth,
    Math.max(Math.min(minimum.width, availableWidth), rect.width),
  );
  const height = Math.min(
    availableHeight,
    Math.max(Math.min(minimum.height, availableHeight), rect.height),
  );
  const hasHorizontalInset = surface.width >= width + padding * 2;
  const hasVerticalInset = surface.height >= height + padding * 2;
  const minX = hasHorizontalInset ? padding : 0;
  const minY = hasVerticalInset ? padding : 0;
  const maxX = Math.max(minX, surface.width - width - (hasHorizontalInset ? padding : 0));
  const maxY = Math.max(minY, surface.height - height - (hasVerticalInset ? padding : 0));
  return {
    x: Math.min(maxX, Math.max(minX, rect.x)),
    y: Math.min(maxY, Math.max(minY, rect.y)),
    width,
    height,
  };
}

export function calculateInitialWindowRect({
  surfaceWidth,
  surfaceHeight,
  preferredWidth,
  preferredHeight,
  sequence,
  mobile = false,
}) {
  const widthCap = Math.max(
    1,
    mobile ? surfaceWidth - WINDOW_PADDING * 2 : Math.min(700, surfaceWidth * 0.88),
  );
  const heightCap = Math.max(
    1,
    mobile ? surfaceHeight - WINDOW_PADDING * 2 : Math.min(520, surfaceHeight * 0.75),
  );
  const width = Math.min(preferredWidth, widthCap);
  const height = Math.min(preferredHeight, heightCap);
  const baseX = (surfaceWidth - width) / 2;
  const baseY = (surfaceHeight - height) / 2;
  const offsetX = mobile ? 0 : sequence * 26;
  const offsetY = sequence * (mobile ? 10 : 26);
  const candidate = { x: baseX + offsetX, y: baseY + offsetY, width, height };
  const maxX = surfaceWidth - width - WINDOW_PADDING;
  const maxY = surfaceHeight - height - WINDOW_PADDING;
  const surface = { width: surfaceWidth, height: surfaceHeight };
  if (candidate.x > maxX || candidate.y > maxY) {
    return clampWindowRect({ x: baseX, y: baseY, width, height }, surface, { mobile });
  }
  return clampWindowRect(candidate, surface, { mobile });
}

export function moveWindowRect(rect, delta, surface, options) {
  return clampWindowRect(
    { ...rect, x: rect.x + delta.x, y: rect.y + delta.y },
    surface,
    options,
  );
}

export function resizeWindowRect(
  rect,
  delta,
  surface,
  { mobile = false, padding = WINDOW_PADDING } = {},
) {
  const minimum = mobile ? MOBILE_MIN_SIZE : DESKTOP_MIN_SIZE;
  const maxWidth = Math.max(1, surface.width - rect.x - padding);
  const maxHeight = Math.max(1, surface.height - rect.y - padding);
  return {
    ...rect,
    width: Math.min(
      maxWidth,
      Math.max(Math.min(minimum.width, maxWidth), rect.width + delta.x),
    ),
    height: Math.min(
      maxHeight,
      Math.max(Math.min(minimum.height, maxHeight), rect.height + delta.y),
    ),
  };
}

export function createWindowState({ startZIndex = 100 } = {}) {
  const instancesById = new Map();
  const windowIdByDedupeKey = new Map();
  let activeWindowId = null;
  let nextZIndex = startZIndex;
  let nextWindowNumber = 1;
  let destroyed = false;

  const focus = (id) => {
    if (destroyed) return null;
    const instance = instancesById.get(id);
    if (!instance) return null;
    instance.zIndex = nextZIndex;
    nextZIndex += 1;
    activeWindowId = id;
    return instance;
  };

  const open = (descriptor) => {
    if (destroyed || !descriptor?.dedupeKey) return { instance: null, created: false };
    const existingId = windowIdByDedupeKey.get(descriptor.dedupeKey);
    if (existingId) return { instance: focus(existingId), created: false };

    const instance = {
      ...descriptor,
      id: `home-window-${nextWindowNumber}`,
      zIndex: nextZIndex,
    };
    nextWindowNumber += 1;
    nextZIndex += 1;
    instancesById.set(instance.id, instance);
    windowIdByDedupeKey.set(instance.dedupeKey, instance.id);
    activeWindowId = instance.id;
    return { instance, created: true };
  };

  const close = (id) => {
    if (destroyed) return null;
    const instance = instancesById.get(id);
    if (!instance) return null;
    instancesById.delete(id);
    windowIdByDedupeKey.delete(instance.dedupeKey);
    if (activeWindowId === id) {
      const remaining = [...instancesById.values()].sort((a, b) => b.zIndex - a.zIndex);
      activeWindowId = remaining[0]?.id ?? null;
    }
    return instance;
  };

  return {
    open,
    focus,
    close,
    get: (id) => instancesById.get(id) ?? null,
    getByDedupeKey: (key) => {
      const id = windowIdByDedupeKey.get(key);
      return id ? instancesById.get(id) ?? null : null;
    },
    getActive: () => (activeWindowId ? instancesById.get(activeWindowId) ?? null : null),
    values: () => [...instancesById.values()],
    destroy() {
      if (destroyed) return;
      destroyed = true;
      instancesById.clear();
      windowIdByDedupeKey.clear();
      activeWindowId = null;
    },
  };
}
