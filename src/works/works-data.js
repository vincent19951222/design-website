export const WORKFLOW_COLUMNS = Object.freeze([
  Object.freeze({ label: 'OBSERVE', title: 'Read the situation', description: '记录问题、约束与参考，让每次制作都有清晰起点。' }),
  Object.freeze({ label: 'BUILD', title: 'Make a working version', description: '制作可运行的学习原型，用真实反馈替代抽象猜测。' }),
  Object.freeze({ label: 'REFLECT', title: 'Turn practice into method', description: '通过测试与复盘形成可以重复使用的学习方法。' }),
]);

const item = (definition) => Object.freeze(definition);
const dimension = (definition) => Object.freeze({
  ...definition,
  items: Object.freeze(definition.items.map(item)),
});

export const WORKS_DIMENSIONS = Object.freeze([
  dimension({
    id: 'learning-systems',
    number: '01',
    title: 'Learning Systems',
    description: 'Structures for projects, references, and reflection.',
    status: 'ONGOING',
    items: [
      { id: 'learning-dashboard', icon: 'LD', title: 'Personal Learning Dashboard', kind: 'internal', routeId: 'personal-learning-dashboard' },
      { id: 'learning-system', icon: 'LS', title: 'Learning System', kind: 'internal', routeId: 'learning-system' },
      { id: 'knowledge-network', icon: 'KN', title: 'Knowledge Library Network', kind: 'internal', routeId: 'knowledge-library-network' },
    ],
  }),
  dimension({
    id: 'interactive-tools',
    number: '02',
    title: 'Interactive Tools',
    description: 'Small tools that make learning tangible and editable.',
    status: 'BUILDING',
    items: [
      { id: 'infinite-canvas', icon: '∞', title: 'Infinite Canvas Lab', kind: 'internal', routeId: 'infinite-canvas' },
      { id: 'tool-builder', icon: 'TB', title: 'Local Tool Builder', kind: 'internal', routeId: 'local-tool-builder' },
      { id: 'learning-reference', icon: '↗', title: 'Learning Reference', kind: 'external', href: 'https://developer.mozilla.org/', target: '_blank' },
    ],
  }),
  dimension({
    id: 'visual-experiments',
    number: '03',
    title: 'Visual Experiments',
    description: 'Interface directions, components, and typography studies.',
    status: 'ARCHIVE',
    items: [
      { id: 'archive-v1', icon: 'V1', title: 'Interface Archive V1', kind: 'internal', routeId: 'interface-archive-v1' },
      { id: 'archive-v2', icon: 'V2', title: 'Interface Archive V2', kind: 'internal', routeId: 'interface-archive-v2' },
      { id: 'hero-playground', icon: 'HP', title: 'Hero Type Playground', kind: 'internal', routeId: 'hero-type-playground' },
      { id: 'design-system', icon: 'DS', title: 'Learning Design System', kind: 'internal', routeId: 'learning-design-system' },
    ],
  }),
  dimension({
    id: 'notes-tutorials',
    number: '04',
    title: 'Notes & Tutorials',
    description: 'Practical notes written while building and testing.',
    status: 'WRITING',
    items: [
      { id: 'domain-basics', icon: 'DB', title: 'Domain Basics', kind: 'internal', routeId: 'domain-basics' },
      { id: 'deployment', icon: 'DN', title: 'Deployment Notes', kind: 'internal', routeId: 'deployment-notes' },
      { id: 'architecture-ai', icon: 'AI', title: 'Architecture to AI', kind: 'internal', routeId: 'architecture-to-ai' },
      { id: 'future-notes', icon: 'FN', title: 'Field Notes Collection', kind: 'placeholder', statusLabel: '整理中' },
    ],
  }),
]);

export function resolveWorksItem(itemDefinition, routes) {
  if (itemDefinition.kind === 'external') {
    return { ...itemDefinition, interactive: true, rel: 'noopener noreferrer' };
  }
  if (itemDefinition.kind === 'placeholder') {
    return { ...itemDefinition, kind: 'placeholder', href: null, interactive: false };
  }
  const route = routes.find((candidate) => candidate.id === itemDefinition.routeId);
  if (!route || route.implementationStatus !== 'implemented') {
    return {
      ...itemDefinition,
      kind: 'placeholder',
      href: null,
      target: null,
      interactive: false,
      statusLabel: '整理中',
    };
  }
  return {
    ...itemDefinition,
    href: route.localRoute,
    target: null,
    rel: null,
    interactive: true,
  };
}

export function validateWorksDimensions(dimensions, routes) {
  const errors = [];
  if (!Array.isArray(dimensions) || dimensions.length !== 4) {
    errors.push('Works must define exactly four dimensions');
    return errors;
  }
  const routeIds = new Set(routes.map((route) => route.id));
  const dimensionIds = new Set();
  const numbers = new Set();
  dimensions.forEach((entry, dimensionIndex) => {
    if (dimensionIds.has(entry.id)) errors.push(`duplicate dimension id: ${entry.id}`);
    if (numbers.has(entry.number)) errors.push(`duplicate dimension number: ${entry.number}`);
    dimensionIds.add(entry.id);
    numbers.add(entry.number);
    if (!Array.isArray(entry.items) || entry.items.length < 2) {
      errors.push(`dimension[${dimensionIndex}] must contain at least two items`);
      return;
    }
    entry.items.forEach((workItem, itemIndex) => {
      if (workItem.kind === 'internal' && !routeIds.has(workItem.routeId)) {
        errors.push(`dimension[${dimensionIndex}].items[${itemIndex}] has unknown routeId: ${workItem.routeId}`);
      }
      if (workItem.kind === 'external' && workItem.target !== '_blank') {
        errors.push(`dimension[${dimensionIndex}].items[${itemIndex}] external target must be _blank`);
      }
      if (workItem.kind === 'placeholder' && (workItem.href || workItem.routeId)) {
        errors.push(`dimension[${dimensionIndex}].items[${itemIndex}] placeholder must not navigate`);
      }
    });
  });
  return errors;
}
