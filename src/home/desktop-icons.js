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

export function createDesktopIconController({ surface, icons, items, viewport = window }) {
  const itemById = new Map(items.map((item) => [item.id, item]));
  let selectedId = null;
  let gesture = null;
  let touchArmedId = null;
  let resizeFrame = null;
  let suppressOpen = null;
  let lastPointerType = 'mouse';

  const getIcon = (target) => target.closest?.('[data-desktop-icon]') ?? null;

  const select = (id) => {
    selectedId = id;
    icons.forEach((icon) => {
      const selected = icon.dataset.desktopIcon === id;
      icon.classList.toggle('is-selected', selected);
      icon.setAttribute('aria-pressed', String(selected));
    });
  };

  const clearSelection = () => {
    touchArmedId = null;
    select(null);
  };

  const now = () => viewport.performance?.now?.() ?? Date.now();
  const isSuppressed = (id) => suppressOpen?.id === id && suppressOpen.until >= now();

  const emitOpen = (icon, inputType) => {
    const item = itemById.get(icon.dataset.desktopIcon);
    if (!item || isSuppressed(item.id)) return false;
    icon.dispatchEvent(
      new CustomEvent('home:desktop-open-intent', {
        bubbles: true,
        detail: {
          id: item.id,
          label: item.label,
          kind: item.kind,
          resourceUrl: item.resourceUrl ?? null,
          windowTemplateId: item.windowTemplateId ?? null,
          inputType,
        },
      }),
    );
    return true;
  };

  const convertToLeftTop = (icon) => {
    const iconRect = icon.getBoundingClientRect();
    const surfaceRect = surface.getBoundingClientRect();
    const position = clampIconPosition(
      { x: iconRect.left - surfaceRect.left, y: iconRect.top - surfaceRect.top },
      { width: surface.clientWidth, height: surface.clientHeight },
      { width: iconRect.width, height: iconRect.height },
    );
    icon.style.left = `${position.x}px`;
    icon.style.top = `${position.y}px`;
    icon.style.right = 'auto';
    icon.dataset.positionMode = 'left';
    return position;
  };

  const onPointerDown = (event) => {
    const icon = getIcon(event.target);
    if (!icon) {
      clearSelection();
      return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const id = icon.dataset.desktopIcon;
    lastPointerType = event.pointerType;
    if (event.pointerType !== 'touch') touchArmedId = null;
    gesture = {
      id,
      icon,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      start: { x: event.clientX, y: event.clientY },
      origin: null,
      dragged: false,
      wasSelected: selectedId === id,
    };
    select(id);
    icon.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const current = { x: event.clientX, y: event.clientY };
    if (!gesture.dragged && !exceedsDragThreshold(gesture.start, current)) return;
    if (!gesture.dragged) {
      gesture.dragged = true;
      gesture.origin = convertToLeftTop(gesture.icon);
      gesture.icon.classList.add('is-dragging');
      touchArmedId = null;
    }
    const iconRect = gesture.icon.getBoundingClientRect();
    const position = clampIconPosition(
      {
        x: gesture.origin.x + current.x - gesture.start.x,
        y: gesture.origin.y + current.y - gesture.start.y,
      },
      { width: surface.clientWidth, height: surface.clientHeight },
      { width: iconRect.width, height: iconRect.height },
    );
    gesture.icon.style.left = `${position.x}px`;
    gesture.icon.style.top = `${position.y}px`;
  };

  const finishPointer = (event, cancelled = false) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const finished = gesture;
    gesture = null;
    finished.icon.classList.remove('is-dragging');
    if (finished.icon.hasPointerCapture?.(finished.pointerId)) {
      finished.icon.releasePointerCapture(finished.pointerId);
    }
    if (finished.dragged) {
      suppressOpen = { id: finished.id, until: now() + 350 };
      return;
    }
    if (!cancelled && finished.pointerType === 'touch') {
      event.preventDefault();
      if (finished.wasSelected && touchArmedId === finished.id) {
        emitOpen(finished.icon, 'touch');
        touchArmedId = null;
      } else {
        touchArmedId = finished.id;
      }
    }
  };

  const onClick = (event) => {
    const icon = getIcon(event.target);
    if (!icon || lastPointerType === 'touch' || isSuppressed(icon.dataset.desktopIcon)) return;
    select(icon.dataset.desktopIcon);
  };

  const onDoubleClick = (event) => {
    const icon = getIcon(event.target);
    if (!icon || lastPointerType === 'touch') return;
    event.preventDefault();
    emitOpen(icon, 'mouse');
  };

  const onKeyDown = (event) => {
    const icon = getIcon(event.target);
    if (!icon) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      emitOpen(icon, 'keyboard');
    } else if (event.key === ' ') {
      select(icon.dataset.desktopIcon);
    }
  };

  const clampConvertedIcons = () => {
    icons
      .filter((icon) => icon.dataset.positionMode === 'left')
      .forEach((icon) => {
        const rect = icon.getBoundingClientRect();
        const position = clampIconPosition(
          { x: Number.parseFloat(icon.style.left), y: Number.parseFloat(icon.style.top) },
          { width: surface.clientWidth, height: surface.clientHeight },
          { width: rect.width, height: rect.height },
        );
        icon.style.left = `${position.x}px`;
        icon.style.top = `${position.y}px`;
      });
  };

  const onResize = () => {
    if (resizeFrame !== null) return;
    resizeFrame = viewport.requestAnimationFrame(() => {
      resizeFrame = null;
      clampConvertedIcons();
    });
  };

  const listeners = [
    ['pointerdown', onPointerDown],
    ['pointermove', onPointerMove],
    ['pointerup', (event) => finishPointer(event)],
    ['pointercancel', (event) => finishPointer(event, true)],
    ['lostpointercapture', (event) => finishPointer(event, true)],
    ['click', onClick],
    ['dblclick', onDoubleClick],
    ['keydown', onKeyDown],
  ];
  listeners.forEach(([name, handler]) => surface.addEventListener(name, handler));
  viewport.addEventListener('resize', onResize);

  return {
    getSelectedId: () => selectedId,
    destroy() {
      listeners.forEach(([name, handler]) => surface.removeEventListener(name, handler));
      viewport.removeEventListener('resize', onResize);
      if (resizeFrame !== null) viewport.cancelAnimationFrame(resizeFrame);
    },
  };
}
