export function getNextTabId(ids, currentId, key) {
  if (!Array.isArray(ids) || ids.length === 0) return null;
  const currentIndex = ids.indexOf(currentId);
  if (currentIndex < 0) return ids[0];
  if (key === 'Home') return ids[0];
  if (key === 'End') return ids.at(-1);
  if (key === 'ArrowLeft') return ids[(currentIndex - 1 + ids.length) % ids.length];
  if (key === 'ArrowRight') return ids[(currentIndex + 1) % ids.length];
  return ids[currentIndex];
}

export function selectSingleFilter(current, requested, allowed) {
  return allowed.includes(requested) ? requested : current;
}

export function toggleExclusivePanel(current, requested) {
  return current === requested ? null : requested;
}

export function normalizeViewMode(requested) {
  return requested === 'list' ? 'list' : 'grid';
}

export function filterDashboardItems(items, { status = 'all', topic = 'all' } = {}) {
  return items.filter((item) => (
    (status === 'all' || item.status === status)
    && (topic === 'all' || item.topic === topic)
  ));
}
