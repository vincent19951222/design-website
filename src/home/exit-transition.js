export const EXIT_EPSILON = 0.001;
export const REDUCED_EXIT_THRESHOLD = 0.18;

export function clamp(value, minimum = 0, maximum = 1) {
  return Math.min(maximum, Math.max(minimum, value));
}

export function easeInOutCubic(value) {
  const progress = clamp(value);
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - ((-2 * progress + 2) ** 3) / 2;
}

export function calculateExitProgress({ top, height, viewportHeight }) {
  const distance = Math.max(1, height - viewportHeight);
  return clamp(-top / distance);
}

export function calculateExitGeometry({ viewport, screenRect }) {
  return {
    targetScale: Math.min(
      screenRect.width / viewport.width,
      screenRect.height / viewport.height,
    ),
    translateX: screenRect.left + screenRect.width / 2 - viewport.width / 2,
    translateY: screenRect.top + screenRect.height / 2 - viewport.height / 2,
  };
}

function phaseForProgress(progress) {
  if (progress <= EXIT_EPSILON) return 'desktop';
  if (progress >= 1 - EXIT_EPSILON) return 'goodbye';
  return 'exiting';
}

export function calculateExitFrame(progress, geometry, reducedMotion = false) {
  const bounded = clamp(progress);
  if (reducedMotion) {
    const goodbyeVisible = bounded >= REDUCED_EXIT_THRESHOLD;
    return {
      progress: bounded,
      phase: phaseForProgress(bounded),
      scale: goodbyeVisible ? geometry.targetScale : 1,
      x: goodbyeVisible ? geometry.translateX : 0,
      y: goodbyeVisible ? geometry.translateY : 0,
      desktopOpacity: goodbyeVisible ? 0 : 1,
      goodbyeOpacity: goodbyeVisible ? 1 : 0,
      macbookOpacity: goodbyeVisible ? 1 : 0,
    };
  }

  const shrink = easeInOutCubic(clamp(bounded / 0.5));
  const goodbye = easeInOutCubic(clamp((bounded - 0.3) / 0.3));
  return {
    progress: bounded,
    phase: phaseForProgress(bounded),
    scale: 1 + (geometry.targetScale - 1) * shrink,
    x: shrink === 0 ? 0 : geometry.translateX * shrink,
    y: shrink === 0 ? 0 : geometry.translateY * shrink,
    desktopOpacity: 1 - goodbye,
    goodbyeOpacity: goodbye,
    macbookOpacity: shrink,
  };
}
