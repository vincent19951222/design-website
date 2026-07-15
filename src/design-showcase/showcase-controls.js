export function createSegmentedControl(documentRef, { name, label, values, activeValue, formatLabel = (value) => value }) {
  const fieldset = documentRef.createElement('fieldset'); fieldset.className = 'showcase-control'; fieldset.dataset.controlGroup = name;
  const legend = documentRef.createElement('legend'); legend.textContent = label;
  const buttons = documentRef.createElement('div'); buttons.className = 'showcase-control__buttons';
  for (const value of values) { const button = documentRef.createElement('button'); button.type = 'button'; button.dataset.controlValue = value; button.setAttribute('aria-pressed', String(value === activeValue)); button.tabIndex = value === activeValue ? 0 : -1; button.textContent = formatLabel(value); buttons.append(button); }
  fieldset.append(legend, buttons); return fieldset;
}
export function syncSegmentedControl(root, activeValue) { root.querySelectorAll('[data-control-value]').forEach((button) => { const active = button.dataset.controlValue === activeValue; button.setAttribute('aria-pressed', String(active)); button.tabIndex = active ? 0 : -1; }); }
