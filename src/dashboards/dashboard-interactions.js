import { getNextTabId } from './dashboard-state.js';

export function bindTabKeyboard(tablist, activate) {
  function onKeydown(event) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const ids = tabs.map((tab) => tab.dataset.tabId);
    const current = event.target.closest('[role="tab"]');
    if (!current) return;
    event.preventDefault();
    const nextId = getNextTabId(ids, current.dataset.tabId, event.key);
    activate(nextId);
    requestAnimationFrame(() => {
      tablist.ownerDocument.querySelector('[data-tab-id="' + nextId + '"]')?.focus();
    });
  }
  tablist.addEventListener('keydown', onKeydown);
  return () => tablist.removeEventListener('keydown', onKeydown);
}
