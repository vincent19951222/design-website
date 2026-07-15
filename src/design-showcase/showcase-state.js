export function resolveAllowedValue(values, requested, fallback = values[0]) { return values.includes(requested) ? requested : fallback; }
export function moveControlValue(values, current, key) {
  const index = Math.max(0, values.indexOf(current));
  if (key === 'Home') return values[0];
  if (key === 'End') return values.at(-1);
  if (key === 'ArrowRight' || key === 'ArrowDown') return values[(index + 1) % values.length];
  if (key === 'ArrowLeft' || key === 'ArrowUp') return values[(index - 1 + values.length) % values.length];
  return current;
}
export function filterReadmeCards(cards, category) { return category === 'all' ? [...cards] : cards.filter((card) => card.category === category); }
