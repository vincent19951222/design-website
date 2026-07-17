export function isSiteEmbed(search = '') {
  return new URLSearchParams(search).get('embed') === 'site';
}

export function createCanvasEmbedBridge({
  windowRef = window,
  documentRef = document,
} = {}) {
  const embedded = isSiteEmbed(windowRef.location.search);
  const link = documentRef.querySelector('[data-back-to-works]');
  let destroyed = false;

  const onClick = (event) => {
    event.preventDefault();
    windowRef.parent.postMessage(
      { type: 'site:navigate', route: 'works' },
      windowRef.location.origin,
    );
  };

  if (embedded && link) {
    documentRef.body.classList.add('is-site-embedded');
    link.addEventListener('click', onClick);
  }

  return {
    getSnapshot() {
      return { embedded, active: embedded && Boolean(link) && !destroyed };
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (embedded && link) {
        link.removeEventListener('click', onClick);
        documentRef.body.classList.remove('is-site-embedded');
      }
    },
  };
}
