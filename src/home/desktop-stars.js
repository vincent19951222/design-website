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
