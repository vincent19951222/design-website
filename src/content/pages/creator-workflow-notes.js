export const CREATOR_WORKFLOW_NOTES_PAGE = Object.freeze({
  routeId: 'creator-workflow-notes',
  eyebrow: 'NOTES & TUTORIALS / 04',
  title: 'Creator Workflow Notes',
  summary: 'A compact loop for capturing useful signals, shaping one idea, publishing a working version, and learning from it.',
  cover: Object.freeze({ src: '/assets/learning-placeholders/creator-loop.svg', alt: 'A generic capture, shape, publish, and reflect creator loop', caption: 'The useful unit is a repeatable loop, not a perfect post.' }),
  previousRoute: 'live-sharing-notes',
  nextRoute: 'architecture-to-ai',
  sections: Object.freeze([
    Object.freeze({ id: 'capture-useful-signals', title: 'Capture useful signals', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'Capture the question, surprise, mistake, or pattern while it is still concrete. A useful note names where the signal appeared and why it may matter; it does not need to become publishable copy immediately.' }),
      Object.freeze({ type: 'steps', items: Object.freeze([
        Object.freeze({ title: 'Save the source', text: 'Keep the link, context, date, or project where the signal appeared.' }),
        Object.freeze({ title: 'Write one observation', text: 'Describe what changed your understanding without turning it into a broad claim.' }),
        Object.freeze({ title: 'Name a possible reader', text: 'Identify who may benefit from the observation and what they are trying to do.' }),
      ]) }),
      Object.freeze({ type: 'callout', tone: 'note', title: 'Capture boundary', text: 'Keep private stories and identifiable details out of shared notes unless explicit permission exists.' }),
    ]) }),
    Object.freeze({ id: 'shape-one-clear-idea', title: 'Shape one clear idea', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'Choose one claim that can be supported by a small example. Put related notes around that claim, then remove material that asks the reader to follow a second argument.' }),
      Object.freeze({ type: 'gallery', items: Object.freeze([
        Object.freeze({ src: '/assets/learning-placeholders/creator-board.svg', alt: 'A generic editorial board from signal to draft', caption: 'Editorial board' }),
        Object.freeze({ src: '/assets/learning-placeholders/creator-loop.svg', alt: 'A four-step creator workflow loop', caption: 'Workflow loop' }),
      ]) }),
    ]) }),
    Object.freeze({ id: 'publish-a-working-version', title: 'Publish a working version', blocks: Object.freeze([
      Object.freeze({ type: 'steps', items: Object.freeze([
        Object.freeze({ title: 'Lead with the useful promise', text: 'Tell the reader what the piece helps them notice, decide, or try.' }),
        Object.freeze({ title: 'Show evidence early', text: 'Use the smallest diagram, example, or sequence that makes the idea testable.' }),
        Object.freeze({ title: 'End with a next action', text: 'Give the reader a reasonable way to apply or question the idea.' }),
      ]) }),
      Object.freeze({ type: 'demo', title: 'Arrange the idea spatially', description: 'Use the local Infinite Canvas to group signals, examples, and the final claim before drafting.', href: '/infinite-canvas.html' }),
      Object.freeze({ type: 'callout', tone: 'tip', title: 'Working version', text: 'A published version may be revised, but it should already be understandable and honest about its limits.' }),
    ]) }),
    Object.freeze({ id: 'reflect-and-reuse', title: 'Reflect and reuse', blocks: Object.freeze([
      Object.freeze({ type: 'paragraph', text: 'After publishing, record which part was easy to explain, which part attracted useful questions, and which artifact could become a reusable example. Reflection should improve the next loop, not only score the last one.' }),
      Object.freeze({ type: 'link-list', items: Object.freeze([
        Object.freeze({ title: 'MDN: Writing style guide', description: 'Practical conventions for readable technical learning content.', href: 'https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Writing_style_guide', kind: 'external' }),
        Object.freeze({ title: 'Return to Works', description: 'Continue through the local learning portfolio.', href: '/#works', kind: 'internal' }),
      ]) }),
    ]) }),
  ]),
});
