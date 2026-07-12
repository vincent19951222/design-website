export function calculateZoomGeometry({
  screenRect,
  wrapperRect,
  viewportWidth,
  viewportHeight,
}) {
  const scale = Math.max(
    viewportWidth / screenRect.width,
    viewportHeight / screenRect.height,
  );
  const screenCenterX = screenRect.left + screenRect.width / 2;
  const screenCenterY = screenRect.top + screenRect.height / 2;
  const wrapperCenterX = wrapperRect.left + wrapperRect.width / 2;
  const wrapperCenterY = wrapperRect.top + wrapperRect.height / 2;
  const scaledScreenCenterX = wrapperCenterX + (screenCenterX - wrapperCenterX) * scale;
  const scaledScreenCenterY = wrapperCenterY + (screenCenterY - wrapperCenterY) * scale;
  return {
    scale,
    translateX: viewportWidth / 2 - scaledScreenCenterX,
    translateY: viewportHeight / 2 - scaledScreenCenterY,
  };
}

export function interpolateZoomGeometry(geometry, progress) {
  const clamped = Math.min(1, Math.max(0, progress));
  return {
    scale: 1 + (geometry.scale - 1) * clamped,
    translateX: geometry.translateX * clamped,
    translateY: geometry.translateY * clamped,
    progress: clamped,
  };
}

export function measureZoomGeometry({ screen, wrapper, viewport = window }) {
  return calculateZoomGeometry({
    screenRect: screen.getBoundingClientRect(),
    wrapperRect: wrapper.getBoundingClientRect(),
    viewportWidth: viewport.innerWidth,
    viewportHeight: viewport.innerHeight,
  });
}

export function createZoomTransition({
  root,
  wrapper,
  screen,
  viewport = window,
  reducedMotion = false,
  onCovered,
  onComplete,
}) {
  let started = false;
  let covered = false;
  let completed = false;
  let geometry = null;
  let inspectionProgress = null;
  let startFrame = null;
  let resizeFrame = null;
  const timers = new Set();
  const coverMs = reducedMotion ? 60 : 1500;
  const completeMs = reducedMotion ? 120 : 1800;

  const applyTarget = () => {
    geometry = measureZoomGeometry({ screen, wrapper, viewport });
    root.style.setProperty('--zoom-x', `${geometry.translateX}px`);
    root.style.setProperty('--zoom-y', `${geometry.translateY}px`);
    root.style.setProperty('--zoom-scale', String(geometry.scale));
  };

  const applyInspection = () => {
    const value = interpolateZoomGeometry(geometry, inspectionProgress);
    const overlayProgress = Math.max(0, (value.progress - 0.65) / 0.35);
    wrapper.style.transform = `translate(${value.translateX}px, ${value.translateY}px) scale(${value.scale})`;
    root.style.setProperty('--zoom-inspection-progress', String(value.progress));
    root.style.setProperty('--zoom-terminal-opacity', String(1 - value.progress));
    root.style.setProperty('--zoom-terminal-blur', `${5 * value.progress}px`);
    root.style.setProperty('--zoom-overlay-opacity', String(overlayProgress));
  };

  const clearTimers = () => {
    timers.forEach((timer) => viewport.clearTimeout(timer));
    timers.clear();
  };

  const cover = () => {
    if (covered) return;
    covered = true;
    root.classList.add('is-desktop-revealed');
    onCovered();
  };

  const complete = () => {
    if (completed) return;
    cover();
    completed = true;
    onComplete();
  };

  const onResize = () => {
    if (resizeFrame !== null) return;
    resizeFrame = viewport.requestAnimationFrame(() => {
      resizeFrame = null;
      applyTarget();
      if (inspectionProgress !== null) applyInspection();
    });
  };

  const schedule = (handler, delay) => {
    const timer = viewport.setTimeout(() => {
      timers.delete(timer);
      handler();
    }, delay);
    timers.add(timer);
  };

  const cleanup = () => {
    clearTimers();
    viewport.removeEventListener('resize', onResize);
    if (startFrame !== null) viewport.cancelAnimationFrame(startFrame);
    startFrame = null;
    if (resizeFrame !== null) viewport.cancelAnimationFrame(resizeFrame);
    resizeFrame = null;
    wrapper.style.transform = '';
    root.style.removeProperty('--zoom-x');
    root.style.removeProperty('--zoom-y');
    root.style.removeProperty('--zoom-scale');
    root.style.removeProperty('--zoom-inspection-progress');
    root.style.removeProperty('--zoom-terminal-opacity');
    root.style.removeProperty('--zoom-terminal-blur');
    root.style.removeProperty('--zoom-overlay-opacity');
    root.classList.remove(
      'is-zooming',
      'is-zoom-running',
      'is-zoom-inspection',
      'is-desktop-revealed',
    );
  };

  return {
    start() {
      if (started) return false;
      started = true;
      applyTarget();
      root.classList.add('is-zooming');
      viewport.addEventListener('resize', onResize);
      startFrame = viewport.requestAnimationFrame(() => {
        startFrame = null;
        root.classList.add('is-zoom-running');
      });
      schedule(cover, coverMs);
      schedule(complete, completeMs);
      return true;
    },
    seek(progress) {
      if (!started) return false;
      clearTimers();
      inspectionProgress = Math.min(1, Math.max(0, progress));
      root.classList.add('is-zoom-inspection');
      applyTarget();
      applyInspection();
      return true;
    },
    finish() {
      if (!started) return false;
      clearTimers();
      complete();
      cleanup();
      return true;
    },
    destroy() {
      cleanup();
    },
  };
}
