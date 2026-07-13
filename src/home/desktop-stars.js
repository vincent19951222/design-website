export const DESKTOP_STAR_RADIUS = 96;
export const SMALL_DESKTOP_STAR_RADIUS = 84;
export const DESKTOP_STAR_MAX_OFFSET = 22;

const FULL_TURN = Math.PI * 2;
const TRANSIENT_STAR_INSET = 8;
const MAX_TRANSIENT_STARS = 12;
const TRANSIENT_STAR_FALLBACK_MS = 900;
const INTERACTIVE_DESKTOP_SELECTOR = [
  '[data-desktop-icon]',
  '[data-desktop-sticker]',
  '[data-desktop-window]',
  '[data-window-layer]',
  'button',
  'a',
  'input',
  'textarea',
  'select',
  'iframe',
].join(',');

export function deriveStarMotion(index) {
  return {
    phase: (index * 1.61803398875) % FULL_TURN,
    swayAmplitude: 1 + ((index * 37) % 21) / 10,
    swayPeriod: 4800 + ((index * 733) % 3601),
    twinklePeriod: 5200 + ((index * 521) % 3201),
    fallbackAngle: (index * 2.39996322973) % FULL_TURN,
  };
}

export function getStarBasePoint(star, surface) {
  return {
    x: surface.width * star.x / 100,
    y: surface.height * star.y / 100,
  };
}

export function calculateRepulsion(point, pointer, {
  radius = DESKTOP_STAR_RADIUS,
  maxOffset = DESKTOP_STAR_MAX_OFFSET,
  fallbackAngle = 0,
} = {}) {
  if (
    !pointer?.active ||
    pointer.pointerType === 'touch' ||
    !Number.isFinite(point?.x) ||
    !Number.isFinite(point?.y) ||
    !Number.isFinite(pointer.x) ||
    !Number.isFinite(pointer.y)
  ) {
    return { x: 0, y: 0 };
  }

  const dx = point.x - pointer.x;
  const dy = point.y - pointer.y;
  const distance = Math.hypot(dx, dy);
  if (distance >= radius) return { x: 0, y: 0 };

  const strength = (1 - distance / radius) ** 2 * maxOffset;
  if (distance === 0) {
    return {
      x: Math.cos(fallbackAngle) * strength,
      y: Math.sin(fallbackAngle) * strength,
    };
  }

  return {
    x: dx / distance * strength,
    y: dy / distance * strength,
  };
}

export function renderStarFrame({
  timeMs,
  star,
  motion,
  surface,
  pointer,
  radius = DESKTOP_STAR_RADIUS,
  maxOffset = DESKTOP_STAR_MAX_OFFSET,
}) {
  const basePoint = getStarBasePoint(star, surface);
  const swayAngle = timeMs / motion.swayPeriod * FULL_TURN + motion.phase;
  const swayX = Math.sin(swayAngle) * motion.swayAmplitude;
  const swayY = Math.cos(timeMs / (motion.swayPeriod * 1.17) * FULL_TURN + motion.phase)
    * motion.swayAmplitude
    * 0.65;
  const repulsion = calculateRepulsion(basePoint, pointer, {
    radius,
    maxOffset,
    fallbackAngle: motion.fallbackAngle,
  });
  const twinkle = 0.5 + 0.5 * Math.sin(
    timeMs / motion.twinklePeriod * FULL_TURN + motion.phase,
  );

  return {
    x: swayX + repulsion.x,
    y: swayY + repulsion.y,
    opacity: star.opacity * (0.78 + 0.22 * twinkle),
  };
}

export function clampTransientStarPoint(point, rect, inset = TRANSIENT_STAR_INSET) {
  const maxX = Math.max(inset, rect.width - inset);
  const maxY = Math.max(inset, rect.height - inset);
  return {
    x: Math.min(maxX, Math.max(inset, point.x - rect.left)),
    y: Math.min(maxY, Math.max(inset, point.y - rect.top)),
  };
}

export function isBlankDesktopTarget(target, surface) {
  if (target === surface) return true;
  return !target?.closest?.(INTERACTIVE_DESKTOP_SELECTOR);
}

export function createDesktopStarField({
  surface,
  stars,
  starData,
  reducedMotion = false,
  requestFrame,
  cancelFrame,
  setTimer,
  clearTimer,
  windowRef = window,
  documentRef = document,
}) {
  const requestAnimationFrame = requestFrame ?? windowRef.requestAnimationFrame.bind(windowRef);
  const cancelAnimationFrame = cancelFrame ?? windowRef.cancelAnimationFrame.bind(windowRef);
  const setTimeout = setTimer ?? windowRef.setTimeout.bind(windowRef);
  const clearTimeout = clearTimer ?? windowRef.clearTimeout.bind(windowRef);
  const motions = starData.map((_, index) => deriveStarMotion(index));
  const pointer = { x: 0, y: 0, active: false, pointerType: 'mouse' };
  const transients = [];
  let active = false;
  let destroyed = false;
  let frameId = null;
  let surfaceRect = null;
  let transientId = 0;

  const shouldRun = () => (
    active &&
    !destroyed &&
    !reducedMotion &&
    documentRef.visibilityState === 'visible'
  );

  const measure = () => {
    surfaceRect = surface.getBoundingClientRect();
    return surfaceRect;
  };

  const render = (timeMs) => {
    const rect = surfaceRect ?? measure();
    const radius = (windowRef.innerWidth ?? rect.width) <= 600
      ? SMALL_DESKTOP_STAR_RADIUS
      : DESKTOP_STAR_RADIUS;
    const surfaceSize = { width: rect.width, height: rect.height };
    stars.forEach((element, index) => {
      const frame = renderStarFrame({
        timeMs,
        star: starData[index],
        motion: motions[index],
        surface: surfaceSize,
        pointer,
        radius,
        maxOffset: DESKTOP_STAR_MAX_OFFSET,
      });
      element.style.transform = `translate3d(${frame.x.toFixed(3)}px, ${frame.y.toFixed(3)}px, 0)`;
      element.style.opacity = String(frame.opacity);
    });
  };

  const schedule = () => {
    if (!shouldRun() || frameId !== null) return;
    frameId = requestAnimationFrame(onFrame);
  };

  const stop = () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
  };

  const onFrame = (timeMs) => {
    frameId = null;
    if (!shouldRun()) return;
    render(timeMs);
    schedule();
  };

  const onPointerEnter = () => {
    surfaceRect = null;
    if (active) measure();
  };

  const onPointerMove = (event) => {
    if (!active || reducedMotion || !['mouse', 'pen'].includes(event.pointerType)) return;
    const rect = surfaceRect ?? measure();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    pointer.pointerType = event.pointerType;
  };

  const onPointerLeave = () => {
    pointer.active = false;
  };

  const onVisibilityChange = () => {
    if (documentRef.visibilityState === 'hidden') {
      stop();
      return;
    }
    if (active) {
      surfaceRect = null;
      measure();
      schedule();
    }
  };

  const onResize = () => {
    surfaceRect = null;
  };

  const removeTransient = (record) => {
    const index = transients.indexOf(record);
    if (index < 0) return;
    transients.splice(index, 1);
    record.node.removeEventListener('animationend', record.onAnimationEnd);
    if (record.timerId !== null) clearTimeout(record.timerId);
    record.timerId = null;
    record.node.remove();
  };

  const onSurfaceClick = (event) => {
    if (
      destroyed ||
      !active ||
      reducedMotion ||
      documentRef.visibilityState !== 'visible' ||
      !isBlankDesktopTarget(event.target, surface)
    ) {
      return;
    }

    const rect = surfaceRect ?? measure();
    const point = clampTransientStarPoint(
      { x: event.clientX, y: event.clientY },
      rect,
    );
    transientId += 1;
    const node = documentRef.createElement('i');
    node.className = 'desktop-star--transient';
    node.dataset.transientStar = String(transientId);
    node.setAttribute('aria-hidden', 'true');
    node.style.left = `${point.x}px`;
    node.style.top = `${point.y}px`;
    const record = {
      node,
      timerId: null,
      onAnimationEnd: null,
    };
    record.onAnimationEnd = () => removeTransient(record);
    node.addEventListener('animationend', record.onAnimationEnd);
    surface.append(node);
    transients.push(record);
    record.timerId = setTimeout(() => removeTransient(record), TRANSIENT_STAR_FALLBACK_MS);
    if (transients.length > MAX_TRANSIENT_STARS) removeTransient(transients[0]);
  };

  surface.addEventListener('pointerenter', onPointerEnter);
  surface.addEventListener('pointermove', onPointerMove);
  surface.addEventListener('pointerleave', onPointerLeave);
  surface.addEventListener('click', onSurfaceClick);
  documentRef.addEventListener('visibilitychange', onVisibilityChange);
  windowRef.addEventListener('resize', onResize);

  return {
    setActive(nextActive) {
      if (destroyed) return false;
      active = Boolean(nextActive);
      if (!active) {
        pointer.active = false;
        stop();
        return true;
      }
      if (!reducedMotion && documentRef.visibilityState === 'visible') {
        surfaceRect = null;
        measure();
        schedule();
      }
      return true;
    },
    seek(timeMs) {
      if (destroyed || reducedMotion) return false;
      stop();
      render(timeMs);
      return true;
    },
    setPointerForTest(nextPointer) {
      if (destroyed) return false;
      Object.assign(pointer, nextPointer);
      pointer.active = nextPointer?.active ?? true;
      return true;
    },
    getSnapshot() {
      return {
        active,
        running: frameId !== null,
        pointer: { ...pointer },
        transientCount: transients.length,
      };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      active = false;
      stop();
      surface.removeEventListener('pointerenter', onPointerEnter);
      surface.removeEventListener('pointermove', onPointerMove);
      surface.removeEventListener('pointerleave', onPointerLeave);
      surface.removeEventListener('click', onSurfaceClick);
      documentRef.removeEventListener('visibilitychange', onVisibilityChange);
      windowRef.removeEventListener('resize', onResize);
      [...transients].forEach(removeTransient);
    },
  };
}
