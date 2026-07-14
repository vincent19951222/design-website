import { describe, expect, it } from 'vitest';
import { validateDashboardPage } from '../../src/dashboards/dashboard-page.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';

const validPage = {
  routeId: 'learning-system',
  eyebrow: 'LEARNING SYSTEM / 01',
  title: 'Learning System',
  summary: 'A practical learning loop.',
  cover: {
    src: '/assets/learning-placeholders/learning-system-map.svg',
    alt: 'Learning system map',
  },
  initialState: { activeView: 'today' },
};

describe('dashboard page contract', () => {
  it('accepts a registered dashboard page', () => {
    expect(validateDashboardPage(validPage, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('rejects unknown and non-dashboard routes', () => {
    expect(validateDashboardPage({ ...validPage, routeId: 'missing' }, PORTFOLIO_ROUTES))
      .toContain('routeId must reference a registered dashboard route');
    expect(validateDashboardPage({ ...validPage, routeId: 'domain-basics' }, PORTFOLIO_ROUTES))
      .toContain('routeId must reference a registered dashboard route');
  });

  it('requires page copy and initial state', () => {
    expect(validateDashboardPage({ ...validPage, title: '', initialState: null }, PORTFOLIO_ROUTES))
      .toEqual(expect.arrayContaining(['title must be a non-empty string', 'initialState must be an object']));
  });

  it('allows only project asset covers with alt text', () => {
    expect(validateDashboardPage({
      ...validPage,
      cover: { src: 'https://example.com/source.png', alt: '' },
    }, PORTFOLIO_ROUTES)).toEqual(expect.arrayContaining([
      'cover.src must use a project asset',
      'cover.alt must be a non-empty string',
    ]));
  });

  it('rejects executable data keys recursively', () => {
    expect(validateDashboardPage({
      ...validPage,
      initialState: { activeView: 'today', onclick: 'alert(1)' },
    }, PORTFOLIO_ROUTES)).toContain('page data contains an executable field: onclick');
  });
});
