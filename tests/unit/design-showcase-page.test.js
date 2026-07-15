import { describe, expect, it } from 'vitest';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import { validateShowcasePage } from '../../src/design-showcase/showcase-page.js';
import { page as homePage } from '../../src/design-showcase/pages/learning-design-system.js';

describe('Showcase page validation', () => {
  const route = PORTFOLIO_ROUTES.find(({ id }) => id === 'learning-design-system');
  it('accepts a safe page for its design-showcase route', () => expect(validateShowcasePage(homePage, route, PORTFOLIO_ROUTES)).toEqual([]));
  it('rejects route mismatches, unsafe covers, and external group links', () => {
    expect(validateShowcasePage({ ...homePage, routeId: 'components-preview', cover: 'https://example.com/cover.png', groupNav: [{ routeId: 'learning-design-system', href: 'https://example.com' }] }, route, PORTFOLIO_ROUTES)).toEqual(expect.arrayContaining(['page routeId must match route id', 'page cover must use /assets/', 'groupNav href must match its registered local route']));
  });
  it('rejects a non-showcase route and unsafe text fields', () => {
    expect(validateShowcasePage({ ...homePage, title: '<script>alert(1)</script>' }, { ...route, pageType: 'article' }, PORTFOLIO_ROUTES)).toEqual(expect.arrayContaining(['route must be design-showcase', 'page text must not contain markup']));
  });
});
