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
