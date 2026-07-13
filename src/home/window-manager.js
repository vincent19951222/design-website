import { getWindowResource, renderWindowResourceContent } from './window-resources.js';

export const WINDOW_PADDING = 8;
export const WINDOW_DRAG_THRESHOLD = 4;
export const DESKTOP_MIN_SIZE = Object.freeze({ width: 320, height: 220 });
export const MOBILE_MIN_SIZE = Object.freeze({ width: 280, height: 200 });

export function exceedsWindowDragThreshold(start, current, threshold = WINDOW_DRAG_THRESHOLD) {
  const dx = current.x - start.x;
  const dy = current.y - start.y;
  return dx * dx + dy * dy >= threshold * threshold;
}

export function createIframeLoadState({
  onState,
  setTimer,
  clearTimer,
  timeout = 8000,
}) {
  let destroyed = false;
  let timerId = null;

  const clearWatchdog = () => {
    if (timerId === null) return;
    clearTimer(timerId);
    timerId = null;
  };

  onState('loading');
  timerId = setTimer(() => {
    timerId = null;
    if (!destroyed) onState('error');
  }, timeout);

  return {
    loaded() {
      if (destroyed) return;
      clearWatchdog();
      onState('loaded');
    },
    failed() {
      if (destroyed) return;
      clearWatchdog();
      onState('error');
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearWatchdog();
    },
  };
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

function isMobileSurface(surface) {
  return surface.clientWidth <= 520;
}

function applyWindowRect(instance) {
  const { element, x, y, width, height, zIndex } = instance;
  element.style.left = `${x}px`;
  element.style.top = `${y}px`;
  element.style.width = `${width}px`;
  element.style.height = `${height}px`;
  element.style.zIndex = String(zIndex);
}

function getInstanceRect(instance) {
  return {
    x: instance.x,
    y: instance.y,
    width: instance.width,
    height: instance.height,
  };
}

function createWindowElement(instance, resource) {
  const element = document.createElement('article');
  const titleId = `${instance.id}-title`;
  element.className = 'desktop-window';
  element.dataset.desktopWindow = '';
  element.dataset.windowId = instance.id;
  element.dataset.windowResource = resource.id;
  element.dataset.windowType = resource.type;
  element.setAttribute('role', 'dialog');
  element.setAttribute('aria-modal', 'false');
  element.setAttribute('aria-labelledby', titleId);
  element.innerHTML = `
    <header class="desktop-window__titlebar" data-window-titlebar tabindex="-1">
      <button class="desktop-window__close" type="button" data-window-close aria-label="Close ${resource.title}"></button>
      <strong class="desktop-window__title" id="${titleId}">${resource.title}</strong>
      ${resource.type === 'iframe' ? `
        <a
          class="desktop-window__external"
          data-window-external
          href="${resource.externalUrl}"
          target="_blank"
          rel="noopener noreferrer"
        >Open ↗</a>
      ` : '<span class="desktop-window__title-spacer" aria-hidden="true"></span>'}
    </header>
    <section class="desktop-window__content" data-window-content>
      ${renderWindowResourceContent(resource)}
    </section>
    <button
      class="desktop-window__resize-handle"
      type="button"
      data-window-resize
      aria-label="Resize ${resource.title}"
    ></button>
  `;
  return element;
}

export function createWindowManager({
  layer,
  surface,
  baseUrl = window.location.href,
  viewport = window,
  externalOpen = (url) => window.open(url, '_blank', 'noopener,noreferrer'),
  setTimer = viewport.setTimeout.bind(viewport),
  clearTimer = viewport.clearTimeout.bind(viewport),
}) {
  const state = createWindowState();
  let destroyed = false;
  let openSequence = 0;
  let gesture = null;
  let resizeFrame = null;

  if (!surface.hasAttribute('tabindex')) surface.setAttribute('tabindex', '-1');

  const getSurfaceSize = () => ({ width: surface.clientWidth, height: surface.clientHeight });

  const updateActiveWindows = () => {
    const active = state.getActive();
    state.values().forEach((instance) => {
      instance.element.classList.toggle('is-active', instance.id === active?.id);
      instance.element.style.zIndex = String(instance.zIndex);
    });
  };

  const cleanupInstance = (instance) => {
    instance.cleanup?.forEach((cleanup) => cleanup());
    instance.cleanup = [];
  };

  const setupIframeLifecycle = (instance) => {
    const iframe = instance.element.querySelector('iframe');
    const status = instance.element.querySelector('[data-iframe-status]');
    if (!iframe || !status) return;
    const loadState = createIframeLoadState({
      setTimer,
      clearTimer,
      onState(nextState) {
        status.dataset.state = nextState;
        if (nextState === 'loading') {
          status.hidden = false;
          status.textContent = 'Loading Canvas Lab…';
        } else if (nextState === 'error') {
          status.hidden = false;
          status.textContent = 'Canvas preview unavailable. Open it in a new tab.';
        } else {
          status.hidden = true;
          status.textContent = '';
        }
      },
    });
    const onLoad = () => loadState.loaded();
    const onError = (event) => {
      event.stopPropagation();
      loadState.failed();
    };
    iframe.addEventListener('load', onLoad);
    iframe.addEventListener('error', onError);
    instance.cleanup.push(() => {
      iframe.removeEventListener('load', onLoad);
      iframe.removeEventListener('error', onError);
      loadState.destroy();
    });
  };

  const focusWindow = (id, { focus = true } = {}) => {
    const instance = state.focus(id);
    if (!instance) return null;
    updateActiveWindows();
    if (focus) instance.element.querySelector('[data-window-titlebar]')?.focus({ preventScroll: true });
    return instance;
  };

  const openByResourceId = (resourceId, opener = null) => {
    if (destroyed) return null;
    const resource = getWindowResource(resourceId, baseUrl);
    if (!resource) return null;

    const existing = state.getByDedupeKey(resource.dedupeKey);
    if (existing) return focusWindow(existing.id);

    const mobile = isMobileSurface(surface);
    const rect = calculateInitialWindowRect({
      surfaceWidth: surface.clientWidth,
      surfaceHeight: surface.clientHeight,
      preferredWidth: resource.preferredSize.width,
      preferredHeight: resource.preferredSize.height,
      sequence: openSequence,
      mobile,
    });
    const result = state.open({
      resourceId: resource.id,
      dedupeKey: resource.dedupeKey,
      type: resource.type,
      title: resource.title,
      opener,
      ...rect,
    });
    if (!result.created) return result.instance ? focusWindow(result.instance.id) : null;

    openSequence += 1;
    const instance = result.instance;
    instance.cleanup = [];
    instance.element = createWindowElement(instance, resource);
    if (resource.type === 'iframe') setupIframeLifecycle(instance);
    applyWindowRect(instance);
    layer.append(instance.element);
    updateActiveWindows();
    instance.element.querySelector('[data-window-titlebar]')?.focus({ preventScroll: true });
    return instance;
  };

  const closeWindow = (id) => {
    const instance = state.close(id);
    if (!instance) return null;
    cleanupInstance(instance);
    instance.element?.remove();
    updateActiveWindows();
    if (instance.opener?.isConnected) {
      instance.opener.focus?.({ preventScroll: true });
    } else {
      const active = state.getActive();
      if (active) active.element.querySelector('[data-window-titlebar]')?.focus({ preventScroll: true });
      else surface.focus?.({ preventScroll: true });
    }
    return instance;
  };

  const onOpenIntent = (event) => {
    openByResourceId(event.detail?.id, event.target);
  };

  const onLayerPointerDown = (event) => {
    const windowElement = event.target.closest?.('[data-desktop-window]');
    if (!windowElement) return;
    const instance = focusWindow(windowElement.dataset.windowId, { focus: false });
    if (!instance || (event.pointerType === 'mouse' && event.button !== 0)) return;
    if (event.target.closest('button, a, input, select, textarea')) {
      if (!event.target.closest('[data-window-resize]')) return;
    }

    const resizeHandle = event.target.closest('[data-window-resize]');
    const titlebar = event.target.closest('[data-window-titlebar]');
    if (!resizeHandle && !titlebar) return;

    const captureElement = resizeHandle ?? titlebar;
    gesture = {
      type: resizeHandle ? 'resize' : 'move',
      activated: Boolean(resizeHandle),
      windowId: instance.id,
      pointerId: event.pointerId,
      startClient: { x: event.clientX, y: event.clientY },
      startRect: getInstanceRect(instance),
      captureElement,
    };
    if (gesture.type === 'resize') instance.element.classList.add('is-resizing');
    captureElement.setPointerCapture?.(event.pointerId);
  };

  const onLayerClick = (event) => {
    const closeButton = event.target.closest?.('[data-window-close]');
    if (closeButton) {
      event.preventDefault();
      event.stopPropagation();
      const windowElement = closeButton.closest('[data-desktop-window]');
      if (windowElement) closeWindow(windowElement.dataset.windowId);
      return;
    }

    const winTarget = event.target.closest?.('[data-win]');
    if (winTarget) {
      event.preventDefault();
      openByResourceId(winTarget.dataset.win, winTarget);
      return;
    }

    const hrefTarget = event.target.closest?.('[data-href]');
    if (hrefTarget) {
      event.preventDefault();
      try {
        externalOpen(hrefTarget.dataset.href);
      } catch {
        // The current window remains usable when an external opener is unavailable.
      }
      return;
    }

    const gotoTarget = event.target.closest?.('[data-goto]');
    if (gotoTarget) {
      event.preventDefault();
      gotoTarget.dispatchEvent(
        new CustomEvent('home:navigation-intent', {
          bubbles: true,
          detail: { target: gotoTarget.dataset.goto },
        }),
      );
    }
  };

  const onLayerPointerMove = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const instance = state.get(gesture.windowId);
    if (!instance) return;
    const current = { x: event.clientX, y: event.clientY };
    if (
      gesture.type === 'move' &&
      !gesture.activated &&
      !exceedsWindowDragThreshold(gesture.startClient, current)
    ) {
      return;
    }
    if (!gesture.activated) {
      gesture.activated = true;
      instance.element.classList.add('is-moving');
    }
    const delta = {
      x: current.x - gesture.startClient.x,
      y: current.y - gesture.startClient.y,
    };
    const mobile = isMobileSurface(surface);
    const rect = gesture.type === 'move'
      ? moveWindowRect(gesture.startRect, delta, getSurfaceSize(), { mobile })
      : resizeWindowRect(gesture.startRect, delta, getSurfaceSize(), { mobile });
    Object.assign(instance, rect);
    applyWindowRect(instance);
  };

  const finishGesture = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const finished = gesture;
    gesture = null;
    const instance = state.get(finished.windowId);
    instance?.element.classList.remove('is-moving', 'is-resizing');
    if (
      event.type !== 'lostpointercapture' &&
      finished.captureElement.hasPointerCapture?.(finished.pointerId)
    ) {
      finished.captureElement.releasePointerCapture(finished.pointerId);
    }
  };

  const constrainWindows = () => {
    resizeFrame = null;
    const surfaceSize = getSurfaceSize();
    const mobile = isMobileSurface(surface);
    state.values().forEach((instance) => {
      Object.assign(instance, clampWindowRect(getInstanceRect(instance), surfaceSize, { mobile }));
      applyWindowRect(instance);
    });
  };

  const onViewportResize = () => {
    if (resizeFrame !== null) return;
    resizeFrame = viewport.requestAnimationFrame(constrainWindows);
  };

  surface.addEventListener('home:desktop-open-intent', onOpenIntent);
  layer.addEventListener('pointerdown', onLayerPointerDown);
  layer.addEventListener('click', onLayerClick);
  layer.addEventListener('pointermove', onLayerPointerMove);
  layer.addEventListener('pointerup', finishGesture);
  layer.addEventListener('pointercancel', finishGesture);
  layer.addEventListener('lostpointercapture', finishGesture);
  viewport.addEventListener('resize', onViewportResize);

  return {
    openByResourceId,
    focusWindow,
    closeWindow,
    getWindows: () => state.values(),
    externalOpen,
    setTimer,
    clearTimer,
    destroy() {
      if (destroyed) return;
      destroyed = true;
      surface.removeEventListener('home:desktop-open-intent', onOpenIntent);
      layer.removeEventListener('pointerdown', onLayerPointerDown);
      layer.removeEventListener('click', onLayerClick);
      layer.removeEventListener('pointermove', onLayerPointerMove);
      layer.removeEventListener('pointerup', finishGesture);
      layer.removeEventListener('pointercancel', finishGesture);
      layer.removeEventListener('lostpointercapture', finishGesture);
      viewport.removeEventListener('resize', onViewportResize);
      if (resizeFrame !== null) viewport.cancelAnimationFrame(resizeFrame);
      if (gesture) {
        const active = state.get(gesture.windowId);
        active?.element.classList.remove('is-moving', 'is-resizing');
        gesture = null;
      }
      state.values().forEach((instance) => {
        cleanupInstance(instance);
        instance.element?.remove();
      });
      state.destroy();
    },
  };
}
