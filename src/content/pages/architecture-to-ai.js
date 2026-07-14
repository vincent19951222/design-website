export const ARCHITECTURE_TO_AI_PAGE = Object.freeze({
  routeId: 'architecture-to-ai',
  eyebrow: 'NOTES & TUTORIALS / 05',
  title: 'Architecture to AI',
  summary: 'A visual study workflow that translates spatial constraints into comparable generated directions and recorded design decisions.',
  cover: Object.freeze({ src: '/assets/learning-placeholders/architecture-constraint-map.svg', alt: 'A generic architectural constraint map with light, access, structure, and use zones', caption: 'Generation becomes more useful when visual constraints are explicit.' }),
  previousRoute: 'creator-workflow-notes',
  nextRoute: null,
  sections: Object.freeze([
    Object.freeze({ id: 'translate-spatial-constraints', title: 'Translate spatial constraints', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'Begin with relationships that must remain true: access, light, privacy, structure, circulation, and the scale of use. Describe them visually before describing a style.' }),
      Object.freeze({ type: 'image', src: '/assets/learning-placeholders/architecture-constraint-map.svg', alt: 'Constraint zones connected across a simple floor plate', caption: 'A constraint map gives every later image a shared starting point.' }),
      Object.freeze({ type: 'callout', tone: 'warning', title: 'Study, not construction guidance', text: 'Generated imagery can support exploration, but it does not replace measured drawings, code review, engineering, or professional judgment.' }),
    ]) }),
    Object.freeze({ id: 'build-a-visual-study', title: 'Build a visual study', blocks: Object.freeze([
      Object.freeze({ type: 'steps', items: Object.freeze([
        Object.freeze({ title: 'Choose one view', text: 'Hold viewpoint and crop stable so spatial changes remain comparable.' }),
        Object.freeze({ title: 'Name material and light', text: 'Use concrete, observable qualities instead of a broad mood label.' }),
        Object.freeze({ title: 'Preserve the constraint map', text: 'Repeat the essential access, volume, and adjacency requirements.' }),
        Object.freeze({ title: 'Change one direction at a time', text: 'Create controlled differences rather than unrelated attractive images.' }),
      ]) }),
      Object.freeze({ type: 'code', language: 'text', label: 'Study brief', code: 'view: eye-level courtyard\nlight: diffuse morning\nmaterial: pale masonry + timber\nkeep: central access, shaded edge\nchange: canopy depth only' }),
    ]) }),
    Object.freeze({ id: 'compare-generated-directions', title: 'Compare generated directions', blocks: Object.freeze([
      Object.freeze({ type: 'gallery', items: Object.freeze([
        Object.freeze({ src: '/assets/learning-placeholders/architecture-ai-comparison.svg', alt: 'Four generic AI direction studies in a comparison grid', caption: 'Direction comparison' }),
        Object.freeze({ src: '/assets/learning-placeholders/architecture-constraint-map.svg', alt: 'The shared constraint map used to review each direction', caption: 'Constraint reference' }),
      ]) }),
      Object.freeze({ type: 'quote', text: 'The most useful image is not automatically the most dramatic one; it is the one that reveals a decision worth testing.', cite: 'Learning Portfolio visual study note' }),
    ]) }),
    Object.freeze({ id: 'record-design-decisions', title: 'Record design decisions', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'For each direction, record what stayed true, what changed, what became clearer, and what cannot be evaluated from the image. Keep rejected directions when they explain the final choice.' }),
      Object.freeze({ type: 'steps', items: Object.freeze([
        Object.freeze({ title: 'Name the decision', text: 'Write the exact spatial or material choice being compared.' }),
        Object.freeze({ title: 'Attach visual evidence', text: 'Link the constraint map and the relevant generated direction.' }),
        Object.freeze({ title: 'Record uncertainty', text: 'Separate visible evidence from assumptions that still need testing.' }),
      ]) }),
      Object.freeze({ type: 'callout', tone: 'tip', title: 'End of series', text: 'Return to Works to continue with tools, systems, and later Stage 4 modules.' }),
    ]) }),
  ]),
});
