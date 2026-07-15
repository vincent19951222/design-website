import { describe, expect, it } from 'vitest';
import { validateContentPage } from '../../src/content/content-page.js';
import { getContentPage } from '../../src/content/pages/index.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';

const validPage = {
  routeId: 'domain-basics',
  eyebrow: 'NOTES / 01',
  title: 'Domain Basics',
  summary: 'A practical map for connecting a domain.',
  cover: { src: '/assets/learning-placeholders/domain-map.svg', alt: 'Domain map', caption: 'A generic learning diagram.' },
  sections: [
    { id: 'map-the-parts', title: 'Map the moving parts', blocks: [{ type: 'paragraph', text: 'Start with the pieces.' }] },
  ],
  previousRoute: null,
  nextRoute: 'deployment-notes',
};

describe('content page contract', () => {
  it('accepts a registered article with unique section ids', () => {
    expect(validateContentPage(validPage, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('rejects unknown routes, duplicate sections, and non-article neighbors', () => {
    expect(validateContentPage({ ...validPage, routeId: 'missing' }, PORTFOLIO_ROUTES))
      .toContain('routeId must reference a registered article route');
    expect(validateContentPage({
      ...validPage,
      sections: [validPage.sections[0], validPage.sections[0]],
    }, PORTFOLIO_ROUTES)).toContain('duplicate section id: map-the-parts');
    expect(validateContentPage({ ...validPage, nextRoute: 'infinite-canvas' }, PORTFOLIO_ROUTES))
      .toContain('nextRoute must reference an article route or be null');
  });
});

it('registers Domain Basics with every approved block type', () => {
  const page = getContentPage('domain-basics');
  expect(validateContentPage(page, PORTFOLIO_ROUTES)).toEqual([]);
  const types = new Set(page.sections.flatMap((section) => section.blocks.map((block) => block.type)));
  expect(types).toEqual(new Set([
    'paragraph', 'heading', 'image', 'code', 'quote',
    'callout', 'steps', 'gallery', 'link-list', 'demo',
  ]));
  expect(getContentPage('missing')).toBeNull();
});

const ARTICLE_SERIES = [
  { id: 'domain-basics', previous: null, next: 'deployment-notes' },
  { id: 'deployment-notes', previous: 'domain-basics', next: 'live-sharing-notes' },
  { id: 'live-sharing-notes', previous: 'deployment-notes', next: 'creator-workflow-notes' },
  { id: 'creator-workflow-notes', previous: 'live-sharing-notes', next: 'architecture-to-ai' },
  { id: 'architecture-to-ai', previous: 'creator-workflow-notes', next: null },
];

it('defines the complete five-page article series', () => {
  for (const expected of ARTICLE_SERIES) {
    const page = getContentPage(expected.id);
    expect(page, expected.id + ' should be registered').not.toBeNull();
    expect(page).toMatchObject({ routeId: expected.id, previousRoute: expected.previous, nextRoute: expected.next });
    expect(validateContentPage(page, PORTFOLIO_ROUTES)).toEqual([]);
    expect(page.sections.length).toBeGreaterThanOrEqual(4);
    expect(new Set(page.sections.flatMap((section) => section.blocks.map((block) => block.type))).size).toBeGreaterThanOrEqual(5);
  }
});
