const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const CATEGORY_IDS = new Set(['foundations', 'practice', 'reflection', 'systems']);
const TONES = new Set(['blue', 'gold', 'green', 'coral']);
const SIZES = new Set(['small', 'medium', 'large']);
const RESOURCE_TYPES = new Set(['field-note', 'practice-guide', 'reference-card', 'case-study']);
const RELATIONSHIPS = new Set(['supports', 'reinforces', 'contrasts']);

const TOP_KEYS = ['id', 'eyebrow', 'title', 'summary', 'categories', 'concepts', 'resources', 'edges'];
const CATEGORY_KEYS = ['id', 'label', 'shortLabel', 'description', 'tone'];
const CONCEPT_KEYS = ['id', 'label', 'summary', 'categoryId', 'x', 'y', 'size', 'resourceIds'];
const RESOURCE_KEYS = ['id', 'type', 'title', 'summary'];
const EDGE_KEYS = ['id', 'sourceId', 'targetId', 'relationship'];

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
}

function unexpectedFields(value, allowed, prefix, errors) {
  Object.keys(value ?? {}).forEach((key) => {
    if (!allowed.includes(key)) errors.push(`${prefix} has unexpected field: ${key}`);
  });
}

function validateId(value, prefix, errors) {
  if (typeof value !== 'string' || !ID_PATTERN.test(value)) {
    errors.push(`${prefix} must use lowercase kebab-case`);
  }
}

function validateCopy(value, prefix, errors) {
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${prefix} must be a non-empty string`);
    return;
  }
  if (/<[^>]+>|javascript:/i.test(value)) {
    errors.push(`${prefix} must not contain markup or executable URLs`);
  }
}

function duplicateIds(items, label, errors) {
  const seen = new Set();
  items.forEach((item) => {
    if (seen.has(item.id)) errors.push(`duplicate ${label} id: ${item.id}`);
    seen.add(item.id);
  });
}

export function validateNetworkData(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return ['network data must be an object'];
  }

  const errors = [];
  unexpectedFields(data, TOP_KEYS, 'network data', errors);
  validateId(data.id, 'network data.id', errors);
  ['eyebrow', 'title', 'summary'].forEach((field) => validateCopy(data[field], `network data.${field}`, errors));

  for (const field of ['categories', 'concepts', 'resources', 'edges']) {
    if (!Array.isArray(data[field])) errors.push(`network data.${field} must be an array`);
  }
  if (errors.some((error) => error.endsWith('must be an array'))) return errors;

  if (data.categories.length !== 4) errors.push('network must define exactly 4 categories');
  if (data.concepts.length !== 16) errors.push('network must define exactly 16 concepts');
  if (data.resources.length !== 12) errors.push('network must define exactly 12 resources');
  if (data.edges.length !== 20) errors.push('network must define exactly 20 edges');

  duplicateIds(data.categories, 'category', errors);
  duplicateIds(data.concepts, 'concept', errors);
  duplicateIds(data.resources, 'resource', errors);
  duplicateIds(data.edges, 'edge', errors);

  const categoryIds = new Set(data.categories.map((item) => item.id));
  const conceptIds = new Set(data.concepts.map((item) => item.id));
  const resourceIds = new Set(data.resources.map((item) => item.id));

  data.categories.forEach((category) => {
    const prefix = `category ${category.id}`;
    unexpectedFields(category, CATEGORY_KEYS, prefix, errors);
    validateId(category.id, `${prefix}.id`, errors);
    ['label', 'shortLabel', 'description'].forEach((field) => validateCopy(category[field], `${prefix}.${field}`, errors));
    if (!CATEGORY_IDS.has(category.id)) errors.push(`${prefix}.id is not approved: ${category.id}`);
    if (!TONES.has(category.tone)) errors.push(`${prefix}.tone is invalid: ${category.tone}`);
  });

  for (const id of CATEGORY_IDS) {
    if (!categoryIds.has(id)) errors.push(`missing approved category: ${id}`);
    if (data.concepts.filter((item) => item.categoryId === id).length !== 4) {
      errors.push(`category ${id} must define exactly 4 concepts`);
    }
  }

  data.resources.forEach((resource) => {
    const prefix = `resource ${resource.id}`;
    unexpectedFields(resource, RESOURCE_KEYS, prefix, errors);
    validateId(resource.id, `${prefix}.id`, errors);
    ['title', 'summary'].forEach((field) => validateCopy(resource[field], `${prefix}.${field}`, errors));
    if (!RESOURCE_TYPES.has(resource.type)) errors.push(`${prefix}.type is invalid: ${resource.type}`);
  });

  data.concepts.forEach((concept) => {
    const prefix = `concept ${concept.id}`;
    unexpectedFields(concept, CONCEPT_KEYS, prefix, errors);
    validateId(concept.id, `${prefix}.id`, errors);
    ['label', 'summary'].forEach((field) => validateCopy(concept[field], `${prefix}.${field}`, errors));
    if (!categoryIds.has(concept.categoryId)) errors.push(`${prefix} references unknown category: ${concept.categoryId}`);
    if (!Number.isFinite(concept.x) || concept.x < 0 || concept.x > 1) errors.push(`${prefix}.x must be between 0 and 1`);
    if (!Number.isFinite(concept.y) || concept.y < 0 || concept.y > 1) errors.push(`${prefix}.y must be between 0 and 1`);
    if (!SIZES.has(concept.size)) errors.push(`${prefix}.size is invalid: ${concept.size}`);
    if (!Array.isArray(concept.resourceIds) || concept.resourceIds.length < 1 || concept.resourceIds.length > 3) {
      errors.push(`${prefix}.resourceIds must contain 1 to 3 ids`);
    } else {
      concept.resourceIds.forEach((id) => {
        if (!resourceIds.has(id)) errors.push(`${prefix} references unknown resource: ${id}`);
      });
    }
  });

  const undirected = new Set();
  data.edges.forEach((edge) => {
    const prefix = `edge ${edge.id}`;
    unexpectedFields(edge, EDGE_KEYS, prefix, errors);
    validateId(edge.id, `${prefix}.id`, errors);
    if (!conceptIds.has(edge.sourceId)) errors.push(`${prefix} references unknown source: ${edge.sourceId}`);
    if (!conceptIds.has(edge.targetId)) errors.push(`${prefix} references unknown target: ${edge.targetId}`);
    if (edge.sourceId === edge.targetId) errors.push(`${prefix} must not self-connect`);
    if (!RELATIONSHIPS.has(edge.relationship)) errors.push(`${prefix}.relationship is invalid: ${edge.relationship}`);
    const key = [edge.sourceId, edge.targetId].sort().join('|');
    if (undirected.has(key)) errors.push(`duplicate undirected edge: ${key}`);
    undirected.add(key);
  });

  return errors;
}

export function assertNetworkData(data) {
  const errors = validateNetworkData(data);
  if (errors.length) throw new Error(`Invalid knowledge network data: ${errors.join('; ')}`);
  return data;
}

const RAW_NETWORK_DATA = {
  id: 'knowledge-library-network',
  eyebrow: 'LEARNING NETWORK / 01',
  title: 'Knowledge Library Network',
  summary: 'Explore how questions, practice, reflection, and systems reinforce one another.',
  categories: [
    { id: 'foundations', label: 'Foundations', shortLabel: 'FOUND', description: 'Concepts that shape attention and understanding.', tone: 'blue' },
    { id: 'practice', label: 'Practice', shortLabel: 'DO', description: 'Ways to turn understanding into repeatable action.', tone: 'gold' },
    { id: 'reflection', label: 'Reflection', shortLabel: 'REFLECT', description: 'Ways to observe, interpret, and synthesize experience.', tone: 'green' },
    { id: 'systems', label: 'Systems', shortLabel: 'SYSTEM', description: 'Structures that keep learning moving over time.', tone: 'coral' },
  ],
  resources: [
    { id: 'question-ladder', type: 'practice-guide', title: 'Question Ladder', summary: 'Move from a broad curiosity to one answerable learning question.' },
    { id: 'attention-budget', type: 'field-note', title: 'Attention Budget', summary: 'Notice what receives focus before adding another task.' },
    { id: 'mental-model-map', type: 'reference-card', title: 'Mental Model Map', summary: 'Name the assumptions that influence a decision.' },
    { id: 'curiosity-log', type: 'field-note', title: 'Curiosity Log', summary: 'Capture recurring questions without turning them into a backlog.' },
    { id: 'practice-loop', type: 'practice-guide', title: 'Practice Loop', summary: 'Plan one attempt, observe the result, and adjust the next attempt.' },
    { id: 'feedback-window', type: 'reference-card', title: 'Feedback Window', summary: 'Ask for feedback while a decision can still change.' },
    { id: 'retrieval-session', type: 'practice-guide', title: 'Retrieval Session', summary: 'Recall an idea before reopening the source.' },
    { id: 'teach-back-script', type: 'practice-guide', title: 'Teach-back Script', summary: 'Explain an idea in plain language and mark the unclear parts.' },
    { id: 'observation-notes', type: 'field-note', title: 'Observation Notes', summary: 'Separate what happened from the interpretation added later.' },
    { id: 'weekly-reflection', type: 'practice-guide', title: 'Weekly Reflection', summary: 'Review evidence, surprises, and one change for the next week.' },
    { id: 'synthesis-board', type: 'case-study', title: 'Synthesis Board', summary: 'Combine notes into one claim, one tension, and one next question.' },
    { id: 'review-rhythm', type: 'reference-card', title: 'Review Rhythm', summary: 'Give captured knowledge a predictable return path.' },
  ],
  concepts: [
    { id: 'curiosity', label: 'Curiosity', summary: 'Treat uncertainty as a direction for inquiry.', categoryId: 'foundations', x: 0.15, y: 0.22, size: 'small', resourceIds: ['curiosity-log', 'question-ladder'] },
    { id: 'questioning', label: 'Questioning', summary: 'Turn a vague interest into a useful question.', categoryId: 'foundations', x: 0.32, y: 0.14, size: 'medium', resourceIds: ['question-ladder', 'mental-model-map'] },
    { id: 'attention', label: 'Attention', summary: 'Choose what deserves focus before adding effort.', categoryId: 'foundations', x: 0.17, y: 0.44, size: 'large', resourceIds: ['attention-budget', 'practice-loop'] },
    { id: 'mental-models', label: 'Mental Models', summary: 'Make the assumptions behind a choice visible.', categoryId: 'foundations', x: 0.35, y: 0.38, size: 'large', resourceIds: ['mental-model-map', 'synthesis-board'] },
    { id: 'deliberate-practice', label: 'Deliberate Practice', summary: 'Work on one specific weakness with immediate evidence.', categoryId: 'practice', x: 0.54, y: 0.16, size: 'large', resourceIds: ['practice-loop', 'feedback-window'] },
    { id: 'feedback-loops', label: 'Feedback Loops', summary: 'Shorten the distance between action and useful correction.', categoryId: 'practice', x: 0.70, y: 0.27, size: 'large', resourceIds: ['feedback-window', 'review-rhythm'] },
    { id: 'retrieval', label: 'Retrieval', summary: 'Strengthen memory by recalling before reviewing.', categoryId: 'practice', x: 0.55, y: 0.45, size: 'medium', resourceIds: ['retrieval-session', 'practice-loop'] },
    { id: 'teach-back', label: 'Teach Back', summary: 'Reveal gaps by explaining an idea simply.', categoryId: 'practice', x: 0.76, y: 0.47, size: 'medium', resourceIds: ['teach-back-script', 'synthesis-board'] },
    { id: 'observation', label: 'Observation', summary: 'Record evidence before explaining it.', categoryId: 'reflection', x: 0.31, y: 0.64, size: 'medium', resourceIds: ['observation-notes', 'attention-budget'] },
    { id: 'journaling', label: 'Journaling', summary: 'Use writing to slow down interpretation.', categoryId: 'reflection', x: 0.46, y: 0.78, size: 'small', resourceIds: ['weekly-reflection', 'observation-notes'] },
    { id: 'metacognition', label: 'Metacognition', summary: 'Notice how a conclusion was reached.', categoryId: 'reflection', x: 0.56, y: 0.62, size: 'large', resourceIds: ['weekly-reflection', 'mental-model-map'] },
    { id: 'synthesis', label: 'Synthesis', summary: 'Combine separate notes into a useful new structure.', categoryId: 'reflection', x: 0.73, y: 0.70, size: 'large', resourceIds: ['synthesis-board', 'teach-back-script'] },
    { id: 'goals', label: 'Goals', summary: 'Set a direction without hiding uncertainty.', categoryId: 'systems', x: 0.18, y: 0.82, size: 'medium', resourceIds: ['review-rhythm', 'question-ladder'] },
    { id: 'routines', label: 'Routines', summary: 'Reduce the effort required to begin again.', categoryId: 'systems', x: 0.35, y: 0.91, size: 'small', resourceIds: ['practice-loop', 'review-rhythm'] },
    { id: 'knowledge-capture', label: 'Knowledge Capture', summary: 'Keep only material that has a return path.', categoryId: 'systems', x: 0.64, y: 0.90, size: 'medium', resourceIds: ['observation-notes', 'synthesis-board'] },
    { id: 'review-cycles', label: 'Review Cycles', summary: 'Return to evidence at a predictable interval.', categoryId: 'systems', x: 0.84, y: 0.82, size: 'large', resourceIds: ['review-rhythm', 'weekly-reflection'] },
  ],
  edges: [
    { id: 'curiosity-questioning', sourceId: 'curiosity', targetId: 'questioning', relationship: 'supports' },
    { id: 'questioning-mental-models', sourceId: 'questioning', targetId: 'mental-models', relationship: 'reinforces' },
    { id: 'curiosity-attention', sourceId: 'curiosity', targetId: 'attention', relationship: 'supports' },
    { id: 'attention-mental-models', sourceId: 'attention', targetId: 'mental-models', relationship: 'reinforces' },
    { id: 'attention-deliberate-practice', sourceId: 'attention', targetId: 'deliberate-practice', relationship: 'supports' },
    { id: 'mental-models-synthesis', sourceId: 'mental-models', targetId: 'synthesis', relationship: 'supports' },
    { id: 'deliberate-practice-feedback-loops', sourceId: 'deliberate-practice', targetId: 'feedback-loops', relationship: 'reinforces' },
    { id: 'deliberate-practice-retrieval', sourceId: 'deliberate-practice', targetId: 'retrieval', relationship: 'supports' },
    { id: 'feedback-loops-teach-back', sourceId: 'feedback-loops', targetId: 'teach-back', relationship: 'supports' },
    { id: 'retrieval-teach-back', sourceId: 'retrieval', targetId: 'teach-back', relationship: 'reinforces' },
    { id: 'observation-journaling', sourceId: 'observation', targetId: 'journaling', relationship: 'supports' },
    { id: 'journaling-metacognition', sourceId: 'journaling', targetId: 'metacognition', relationship: 'reinforces' },
    { id: 'observation-metacognition', sourceId: 'observation', targetId: 'metacognition', relationship: 'supports' },
    { id: 'metacognition-synthesis', sourceId: 'metacognition', targetId: 'synthesis', relationship: 'reinforces' },
    { id: 'goals-routines', sourceId: 'goals', targetId: 'routines', relationship: 'supports' },
    { id: 'routines-review-cycles', sourceId: 'routines', targetId: 'review-cycles', relationship: 'reinforces' },
    { id: 'knowledge-capture-review-cycles', sourceId: 'knowledge-capture', targetId: 'review-cycles', relationship: 'supports' },
    { id: 'synthesis-knowledge-capture', sourceId: 'synthesis', targetId: 'knowledge-capture', relationship: 'supports' },
    { id: 'feedback-loops-review-cycles', sourceId: 'feedback-loops', targetId: 'review-cycles', relationship: 'reinforces' },
    { id: 'curiosity-goals', sourceId: 'curiosity', targetId: 'goals', relationship: 'contrasts' },
  ],
};

export const NETWORK_DATA = deepFreeze(RAW_NETWORK_DATA);
assertNetworkData(NETWORK_DATA);

export function getNetworkConcept(id, data = NETWORK_DATA) {
  return data.concepts.find((concept) => concept.id === id) ?? null;
}
