export function createSystemPageController({ iframe, loading, failure, retry }) {
  let loaded = false;
  let loadingState = false;
  let failed = false;
  let active = false;
  let destroyed = false;
  let requested = false;

  const render = () => {
    loading.hidden = !loadingState;
    failure.hidden = !failed;
  };

  const request = () => {
    if (destroyed) return false;
    requested = true;
    loaded = false;
    failed = false;
    loadingState = true;
    iframe.src = iframe.dataset.src;
    render();
    return true;
  };

  const handleLoad = () => {
    if (destroyed) return false;
    loaded = true;
    loadingState = false;
    failed = false;
    render();
    return true;
  };

  const handleError = () => {
    if (destroyed) return false;
    loaded = false;
    loadingState = false;
    failed = true;
    render();
    return true;
  };

  const onRetry = () => request();
  iframe.addEventListener('load', handleLoad);
  iframe.addEventListener('error', handleError);
  retry.addEventListener('click', onRetry);
  render();

  return {
    setActive(nextActive) {
      if (destroyed) return false;
      active = Boolean(nextActive);
      if (active && !requested) request();
      return true;
    },
    handleLoad,
    handleError,
    retry: request,
    getSnapshot() {
      return { loaded, loading: loadingState, failed, active, requested };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      iframe.removeEventListener('load', handleLoad);
      iframe.removeEventListener('error', handleError);
      retry.removeEventListener('click', onRetry);
    },
  };
}
