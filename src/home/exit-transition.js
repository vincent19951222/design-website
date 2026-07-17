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

export function createExitTransition({
  root,
  scene,
  screen,
  desktopHost,
  reducedMotion = false,
  windowRef = window,
  onStart = () => {},
  onRewind = () => {},
  onComplete = () => {},
}) {
  let active = false;
  let siteActive = true;
  let listening = false;
  let destroyed = false;
  let locked = false;
  let frameId = null;
  let progress = 0;
  let phase = 'desktop';
  let geometry = calculateExitGeometry({
    viewport: { width: windowRef.innerWidth, height: windowRef.innerHeight },
    screenRect: screen.getBoundingClientRect(),
  });

  const measure = () => {
    geometry = calculateExitGeometry({
      viewport: { width: windowRef.innerWidth, height: windowRef.innerHeight },
      screenRect: screen.getBoundingClientRect(),
    });
    return geometry;
  };

  const applyFrame = (nextProgress) => {
    const previousPhase = phase;
    const frame = calculateExitFrame(nextProgress, geometry, reducedMotion);
    progress = frame.progress;
    phase = frame.phase;
    root.style.setProperty('--exit-progress', String(frame.progress));
    root.style.setProperty('--exit-x', `${frame.x}px`);
    root.style.setProperty('--exit-y', `${frame.y}px`);
    root.style.setProperty('--exit-scale', String(frame.scale));
    root.style.setProperty('--exit-desktop-opacity', String(frame.desktopOpacity));
    root.style.setProperty('--exit-goodbye-opacity', String(frame.goodbyeOpacity));
    root.style.setProperty('--exit-macbook-opacity', String(frame.macbookOpacity));

    if (!active || locked || phase === previousPhase) return frame;
    if (previousPhase === 'desktop' && phase !== 'desktop') onStart();
    if (previousPhase !== 'goodbye' && phase === 'goodbye') onComplete();
    if (previousPhase === 'goodbye' && phase !== 'goodbye') onRewind('exiting');
    if (previousPhase !== 'desktop' && phase === 'desktop') onRewind('desktop');
    return frame;
  };

  const renderFromScroll = () => {
    frameId = null;
    if (!active || !siteActive || destroyed || locked) return;
    const rect = scene.getBoundingClientRect();
    applyFrame(
      calculateExitProgress({
        top: rect.top,
        height: rect.height,
        viewportHeight: windowRef.innerHeight,
      }),
    );
  };

  const schedule = () => {
    if (!active || !siteActive || destroyed || locked || frameId !== null) return;
    frameId = windowRef.requestAnimationFrame(renderFromScroll);
  };

  const onScroll = () => schedule();
  const onResize = () => {
    if (!active || !siteActive || destroyed || locked || frameId !== null) return;
    frameId = windowRef.requestAnimationFrame(() => {
      frameId = null;
      measure();
      applyFrame(progress);
    });
  };

  const connect = () => {
    if (destroyed || !active || !siteActive || listening) return false;
    listening = true;
    windowRef.addEventListener('scroll', onScroll, { passive: true });
    windowRef.addEventListener('resize', onResize);
    return true;
  };

  const disconnect = () => {
    if (!listening) return false;
    listening = false;
    windowRef.removeEventListener('scroll', onScroll);
    windowRef.removeEventListener('resize', onResize);
    return true;
  };

  return {
    activate() {
      if (destroyed || active) return false;
      active = true;
      scene.hidden = false;
      root.classList.add('is-exit-enabled');
      connect();
      measure();
      applyFrame(progress);
      return true;
    },
    setActive(nextActive) {
      if (destroyed) return false;
      siteActive = Boolean(nextActive);
      if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
      frameId = null;
      if (siteActive) {
        connect();
        measure();
        applyFrame(progress);
      } else {
        disconnect();
      }
      return true;
    },
    seek(nextProgress) {
      if (destroyed) return false;
      if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
      frameId = null;
      measure();
      applyFrame(nextProgress);
      return true;
    },
    finish() {
      return this.seek(1);
    },
    remeasure() {
      if (destroyed) return false;
      measure();
      applyFrame(progress);
      return true;
    },
    setLocked(nextLocked) {
      locked = Boolean(nextLocked);
      return locked;
    },
    getSnapshot() {
      return {
        active,
        siteActive,
        progress,
        phase,
        framePending: frameId !== null,
        geometry: { ...geometry },
      };
    },
    reset() {
      if (destroyed) return false;
      locked = false;
      measure();
      applyFrame(0);
      return true;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      active = false;
      if (frameId !== null) windowRef.cancelAnimationFrame(frameId);
      frameId = null;
      disconnect();
      root.classList.remove('is-exit-enabled');
      [
        '--exit-progress',
        '--exit-x',
        '--exit-y',
        '--exit-scale',
        '--exit-desktop-opacity',
        '--exit-goodbye-opacity',
        '--exit-macbook-opacity',
      ].forEach((name) => root.style.removeProperty(name));
      desktopHost.style.removeProperty('transform');
      scene.hidden = true;
    },
  };
}
