export const GRAPH_VIEWBOX = Object.freeze({ width: 1000, height: 700 });

const FOCUS_OFFSETS = Object.freeze({
  all: Object.freeze({ x: 0, y: 0 }),
  foundations: Object.freeze({ x: 105, y: 55 }),
  practice: Object.freeze({ x: -90, y: 55 }),
  reflection: Object.freeze({ x: 60, y: -70 }),
  systems: Object.freeze({ x: -70, y: -90 }),
});

const finite = (value) => (Number.isFinite(value) ? value : 0);
const rounded = (value) => Math.round(value * 100) / 100;
const clamp = (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value));

export function mapConceptPoint(concept, box = GRAPH_VIEWBOX) {
  return {
    x: rounded(finite(concept?.x) * finite(box?.width)),
    y: rounded(finite(concept?.y) * finite(box?.height)),
  };
}

export function createEdgePath(source, target, box = GRAPH_VIEWBOX) {
  const start = mapConceptPoint(source, box);
  const end = mapConceptPoint(target, box);
  return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
}

export function getCategoryFocusOffset(categoryId = 'all') {
  const offset = FOCUS_OFFSETS[categoryId] ?? FOCUS_OFFSETS.all;
  return { ...offset };
}

export function clampPan(pan, bounds, minimumVisibleRatio = 0.35) {
  const width = finite(bounds?.width);
  const height = finite(bounds?.height);
  if (width <= 0 || height <= 0) return { x: 0, y: 0 };
  const ratio = clamp(finite(minimumVisibleRatio), 0.35, 1);
  const limitX = width * (1 - ratio);
  const limitY = height * (1 - ratio);
  return {
    x: rounded(clamp(finite(pan?.x), -limitX, limitX)),
    y: rounded(clamp(finite(pan?.y), -limitY, limitY)),
  };
}
