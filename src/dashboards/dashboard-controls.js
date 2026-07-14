export function dashboardNode(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function renderTabs(documentRef, { label, items, activeId, onActivate }) {
  const tablist = dashboardNode(documentRef, 'div', 'dashboard-tabs');
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', label);
  const panels = new Map();
  items.forEach((item) => {
    const tab = dashboardNode(documentRef, 'button', 'dashboard-tab', item.label);
    tab.type = 'button';
    tab.id = 'tab-' + item.id;
    tab.dataset.tabId = item.id;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'panel-' + item.id);
    tab.setAttribute('aria-selected', String(item.id === activeId));
    tab.tabIndex = item.id === activeId ? 0 : -1;
    tab.addEventListener('click', () => onActivate(item.id));
    tablist.append(tab);
    panels.set(item.id, item);
  });
  return { tablist, panels };
}

export function renderFilterGroup(documentRef, { label, items, activeId, onSelect }) {
  const group = dashboardNode(documentRef, 'div', 'dashboard-filter-group');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', label);
  items.forEach((item) => {
    const button = dashboardNode(documentRef, 'button', 'dashboard-filter', item.label);
    button.type = 'button';
    button.dataset.filterId = item.id;
    button.setAttribute('aria-pressed', String(item.id === activeId));
    button.addEventListener('click', () => onSelect(item.id));
    group.append(button);
  });
  return group;
}

export function renderAccordionButton(documentRef, {
  id, label, expanded, onToggle,
}) {
  const button = dashboardNode(documentRef, 'button', 'dashboard-accordion__button', label);
  button.type = 'button';
  button.id = 'accordion-control-' + id;
  button.dataset.accordionId = id;
  button.setAttribute('aria-controls', 'accordion-panel-' + id);
  button.setAttribute('aria-expanded', String(expanded));
  button.addEventListener('click', () => onToggle(id));
  return button;
}

export function renderViewToggle(documentRef, { activeMode, onSelect }) {
  const group = dashboardNode(documentRef, 'div', 'dashboard-view-toggle');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Project view');
  for (const mode of ['grid', 'list']) {
    const button = dashboardNode(documentRef, 'button', '', mode === 'grid' ? 'Grid' : 'List');
    button.type = 'button';
    button.dataset.viewMode = mode;
    button.setAttribute('aria-pressed', String(activeMode === mode));
    button.addEventListener('click', () => onSelect(mode));
    group.append(button);
  }
  return group;
}
