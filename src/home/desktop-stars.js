export const DESKTOP_STAR_RADIUS = 96;
export const SMALL_DESKTOP_STAR_RADIUS = 84;
export const DESKTOP_STAR_MAX_OFFSET = 22;

const FULL_TURN = Math.PI * 2;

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

export function createDesktopStarField({
  surface,
  stars,
  starData,
  reducedMotion = false,
  requestFrame,
  cancelFrame,
  windowRef = window,
  documentRef = document,
}) {
  const requestAnimationFrame = requestFrame ?? windowRef.requestAnimationFrame.bind(windowRef);
  const cancelAnimationFrame = cancelFrame ?? windowRef.cancelAnimationFrame.bind(windowRef);
  const motions = starData.map((_, index) => deriveStarMotion(index));
  const pointer = { x: 0, y: 0, active: false, pointerType: 'mouse' };
  let active = false;
  let destroyed = false;
  let frameId = null;
  let surfaceRect = null;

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

  surface.addEventListener('pointerenter', onPointerEnter);
  surface.addEventListener('pointermove', onPointerMove);
  surface.addEventListener('pointerleave', onPointerLeave);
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
        transientCount: 0,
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
      documentRef.removeEventListener('visibilitychange', onVisibilityChange);
      windowRef.removeEventListener('resize', onResize);
    },
  };
}
