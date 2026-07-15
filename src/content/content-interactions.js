import { createSectionTracker } from './content-navigation.js';

export function mountContentInteractions(root, refs, {
  windowRef = window,
  navigatorRef = navigator,
  observerFactory = typeof IntersectionObserver === 'function'
    ? (callback, options) => new IntersectionObserver(callback, options)
    : null,
} = {}) {
  const desktop = windowRef.matchMedia('(min-width: 901px)');
  let activeImageButton = null;
  let copyResetTimer = 0;
  const tracker = createSectionTracker({
    sectionIds: [...refs.sectionElements.keys()],
    links: refs.tocLinks,
    sectionElements: refs.sectionElements,
    observerFactory,
  });

  function syncTocMode() {
    refs.toc.open = desktop.matches;
  }

  function announce(message) {
    refs.live.textContent = message;
  }

  async function copyCode(button) {
    const code = button.closest('[data-content-block="code"]')?.querySelector('[data-code-value]')?.textContent ?? '';
    if (!navigatorRef.clipboard?.writeText) {
      button.textContent = 'Copy unavailable';
      announce('Copy is unavailable in this browser.');
      return;
    }
    try {
      await navigatorRef.clipboard.writeText(code);
      button.textContent = 'Copied';
      announce('Code copied to clipboard.');
      windowRef.clearTimeout(copyResetTimer);
      copyResetTimer = windowRef.setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    } catch {
      button.textContent = 'Copy unavailable';
      announce('Copy is unavailable in this browser.');
    }
  }

  function openViewer(button) {
    if (typeof refs.dialog.showModal !== 'function') return;
    activeImageButton = button;
    refs.dialogImage.src = button.dataset.contentImage;
    refs.dialogImage.alt = button.dataset.contentImageAlt;
    refs.dialogCaption.textContent = button.dataset.contentImageCaption;
    refs.dialog.showModal();
  }

  function closeViewer() {
    if (refs.dialog.open) refs.dialog.close();
  }

  function onClick(event) {
    const copy = event.target.closest('[data-copy-code]');
    if (copy) { copyCode(copy); return; }
    const image = event.target.closest('[data-content-image]');
    if (image) { openViewer(image); return; }
    if (event.target.closest('[data-close-viewer]')) { closeViewer(); return; }
    if (event.target === refs.dialog) closeViewer();
    const tocLink = event.target.closest('[data-toc-link]');
    if (tocLink && !desktop.matches) refs.toc.open = false;
  }

  function onDialogClose() {
    activeImageButton?.focus();
    activeImageButton = null;
  }

  syncTocMode();
  tracker.start();
  root.addEventListener('click', onClick);
  refs.dialog.addEventListener('close', onDialogClose);
  desktop.addEventListener('change', syncTocMode);

  return {
    destroy() {
      root.removeEventListener('click', onClick);
      refs.dialog.removeEventListener('close', onDialogClose);
      desktop.removeEventListener('change', syncTocMode);
      tracker.destroy();
      windowRef.clearTimeout(copyResetTimer);
    },
  };
}
