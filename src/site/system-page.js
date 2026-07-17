import { createSiteIframeBridge } from './iframe-bridge.js';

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

export function renderSystemPage(root) {
  root.innerHTML = `
    <main class="system-page" data-testid="system-page">
      <p class="system-page__loading" data-system-loading role="status">Loading Infinite Canvas…</p>
      <div class="system-page__failure" data-system-failure role="alert" hidden>
        <p>Infinite Canvas could not be loaded in the integrated view.</p>
        <div>
          <button type="button" data-system-retry>Retry</button>
          <a href="/infinite-canvas.html" target="_blank" rel="noopener">Open standalone</a>
        </div>
      </div>
      <iframe
        class="system-page__frame"
        data-system-frame
        data-src="/infinite-canvas.html?embed=site"
        title="Infinite Canvas System"
      ></iframe>
    </main>
  `;
  return {
    iframe: root.querySelector('[data-system-frame]'),
    loading: root.querySelector('[data-system-loading]'),
    failure: root.querySelector('[data-system-failure]'),
    retry: root.querySelector('[data-system-retry]'),
  };
}

export function mountSystemPage(root, {
  windowRef = window,
  onNavigate = () => {},
} = {}) {
  const elements = renderSystemPage(root);
  const controller = createSystemPageController(elements);
  const bridge = createSiteIframeBridge({
    windowRef,
    iframe: elements.iframe,
    onNavigate,
  });
  return {
    setActive: (active) => controller.setActive(active),
    getSnapshot: () => controller.getSnapshot(),
    getFrame: () => elements.iframe,
    destroy() {
      bridge.destroy();
      controller.destroy();
      root.replaceChildren();
    },
  };
}
