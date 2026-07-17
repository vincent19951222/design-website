const LOCKED_HOME_STATES = new Set([
  'introTyping',
  'introReady',
  'launching',
  'zoomingIn',
]);

export function scrollModeFor(route, homeState) {
  if (route === 'system') return 'locked';
  if (route === 'home' && LOCKED_HOME_STATES.has(homeState)) return 'locked';
  return 'scrollable';
}

export function createScrollController({
  windowRef = window,
  documentRef = document,
} = {}) {
  let firstFrame = null;
  let secondFrame = null;
  let destroyed = false;

  const cancelFrames = () => {
    if (firstFrame !== null) windowRef.cancelAnimationFrame(firstFrame);
    if (secondFrame !== null) windowRef.cancelAnimationFrame(secondFrame);
    firstFrame = null;
    secondFrame = null;
  };

  const resetTop = () => {
    cancelFrames();
    firstFrame = windowRef.requestAnimationFrame(() => {
      firstFrame = null;
      windowRef.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      secondFrame = windowRef.requestAnimationFrame(() => {
        secondFrame = null;
        windowRef.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      });
    });
  };

  return {
    apply(mode) {
      if (destroyed) return false;
      const locked = mode === 'locked';
      documentRef.documentElement.classList.toggle('site-scroll-locked', locked);
      documentRef.body.classList.toggle('site-scroll-locked', locked);
      resetTop();
      return true;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelFrames();
      documentRef.documentElement.classList.toggle('site-scroll-locked', false);
      documentRef.body.classList.toggle('site-scroll-locked', false);
    },
  };
}
