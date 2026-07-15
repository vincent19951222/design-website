import { describe, expect, it } from 'vitest';
import {
  PORTFOLIO_INVENTORY_META,
  PORTFOLIO_ROUTES,
  getPortfolioRoute,
} from '../../src/portfolio/route-registry.js';
import { validatePortfolioRoutes } from '../../src/portfolio/registry-validation.js';
import { renderRouteInventory } from '../../scripts/write-route-inventory.mjs';

const APPROVED_PAGE_TYPES = new Set([
  'article',
  'dashboard',
  'network',
  'design-showcase',
  'history',
  'canvas',
]);

describe('portfolio route registry', () => {
  it('records a deterministic audit source and capture date', () => {
    expect(PORTFOLIO_INVENTORY_META).toMatchObject({
      capturedAt: '2026-07-14',
      sourceUrl: 'https://hiesther.me/',
      sourceStatus: 'captured',
    });
  });

  it('contains the current audited route identities', () => {
    const ids = PORTFOLIO_ROUTES.map((route) => route.id);
    expect(ids).toEqual(expect.arrayContaining([
      'domain-basics',
      'learning-system',
      'deployment-notes',
      'live-sharing-notes',
      'creator-workflow-notes',
      'knowledge-library-network',
      'local-tool-builder',
      'personal-learning-dashboard',
      'architecture-to-ai',
      'learning-design-system',
      'readme-cards',
      'design-skill-story',
      'components-preview',
      'interface-archive-v1',
      'interface-archive-v2',
      'hero-type-playground',
      'infinite-canvas',
    ]));
    expect(ids).toHaveLength(17);
  });

  it('uses unique ids and paths with approved enums', () => {
    const errors = validatePortfolioRoutes(PORTFOLIO_ROUTES);
    expect(errors).toEqual([]);
    expect(new Set(PORTFOLIO_ROUTES.map((route) => route.id)).size)
      .toBe(PORTFOLIO_ROUTES.length);
    expect(new Set(PORTFOLIO_ROUTES.map((route) => route.sourceRoute)).size)
      .toBe(PORTFOLIO_ROUTES.length);
    expect(new Set(PORTFOLIO_ROUTES.map((route) => route.localRoute)).size)
      .toBe(PORTFOLIO_ROUTES.length);
    PORTFOLIO_ROUTES.forEach((route) => {
      expect(APPROVED_PAGE_TYPES.has(route.pageType)).toBe(true);
    });
  });

  it('keeps Canvas, visually approved articles, and approved dashboards implemented', () => {
    const implemented = PORTFOLIO_ROUTES.filter(
      (route) => route.implementationStatus === 'implemented',
    );
    expect(implemented.map((route) => route.id)).toEqual([
      'domain-basics',
      'learning-system',
      'deployment-notes',
      'live-sharing-notes',
      'creator-workflow-notes',
      'knowledge-library-network',
      'local-tool-builder',
      'personal-learning-dashboard',
      'architecture-to-ai',
      'learning-design-system',
      'readme-cards',
      'design-skill-story',
      'components-preview',
      'interface-archive-v1',
      'interface-archive-v2',
      'hero-type-playground',
      'infinite-canvas',
    ]);
    expect(getPortfolioRoute('deployment-notes')).toMatchObject({
      dataModule: 'deployment-notes',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    expect(getPortfolioRoute('live-sharing-notes')).toMatchObject({
      dataModule: 'live-sharing-notes',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    expect(getPortfolioRoute('creator-workflow-notes')).toMatchObject({
      dataModule: 'creator-workflow-notes',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    expect(getPortfolioRoute('architecture-to-ai')).toMatchObject({
      dataModule: 'architecture-to-ai',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    expect(getPortfolioRoute('learning-system')).toMatchObject({
      dataModule: 'learning-system',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    expect(getPortfolioRoute('local-tool-builder')).toMatchObject({
      dataModule: 'local-tool-builder',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    expect(getPortfolioRoute('personal-learning-dashboard')).toMatchObject({
      dataModule: 'personal-learning-dashboard',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
  });

  it('looks up a route without exposing mutable registry state', () => {
    const route = getPortfolioRoute('domain-basics');
    expect(route).toMatchObject({ id: 'domain-basics', pageType: 'article' });
    expect(getPortfolioRoute('missing')).toBeNull();
    expect(Object.isFrozen(route)).toBe(true);
    expect(Object.isFrozen(route.primaryInteractions)).toBe(true);
  });

  it('gives every implemented article a matched visual and data module', () => {
    const articles = PORTFOLIO_ROUTES.filter(
      (route) => route.pageType === 'article' && route.implementationStatus === 'implemented',
    );
    expect(articles.map((route) => route.id)).toEqual([
      'domain-basics',
      'deployment-notes',
      'live-sharing-notes',
      'creator-workflow-notes',
      'architecture-to-ai',
    ]);
    articles.forEach((route) => {
      expect(route.dataModule).toBe(route.id);
      expect(route.visualStatus).toBe('matched');
    });
  });

  it('renders a stable generated inventory', () => {
    const markdown = renderRouteInventory(PORTFOLIO_INVENTORY_META, PORTFOLIO_ROUTES);
    expect(markdown).toContain('# Internal Portfolio Route Inventory');
    expect(markdown).toContain('Generated from `src/portfolio/route-registry.js`');
    expect(markdown).toContain('| domain-basics |');
    expect(markdown).toContain('| infinite-canvas |');
    expect(markdown).toContain('implemented');
    expect(markdown).toContain('matched');
    expect(markdown).toContain('## Page Type Summary');
    expect(markdown).toContain('- article:');
  });

  it('requires a data module for started article and dashboard routes', () => {
    const domain = getPortfolioRoute('domain-basics');
    expect(domain).toMatchObject({
      pageType: 'article',
      dataModule: 'domain-basics',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    const invalid = PORTFOLIO_ROUTES.map((route) => (
      route.id === 'domain-basics' ? { ...route, dataModule: null } : route
    ));
    expect(validatePortfolioRoutes(invalid)).toContain(
      'route[0].started article must define dataModule',
    );
    const invalidDashboard = PORTFOLIO_ROUTES.map((route) => (
      route.id === 'learning-system'
        ? { ...route, implementationStatus: 'in-progress', dataModule: null }
        : route
    ));
    expect(validatePortfolioRoutes(invalidDashboard)).toContain(
      'route[1].started dashboard must define dataModule',
    );
  });

  it('requires data modules for started article and network routes', () => {
    const network = getPortfolioRoute('knowledge-library-network');
    expect(network).toMatchObject({
      pageType: 'network',
      dataModule: 'knowledge-library-network',
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    });
    const invalid = PORTFOLIO_ROUTES.map((route) => (
      route.id === 'knowledge-library-network' ? { ...route, dataModule: null } : route
    ));
    const index = PORTFOLIO_ROUTES.findIndex((route) => route.id === 'knowledge-library-network');
    expect(validatePortfolioRoutes(invalid)).toContain(
      `route[${index}].started network must define dataModule`,
    );
  });

  it('requires matching data modules for started design showcase routes', () => {
    const started = PORTFOLIO_ROUTES.filter((route) => route.pageType === 'design-showcase' && route.implementationStatus !== 'not-started');
    expect(started.map((route) => route.id).sort()).toEqual(['components-preview', 'design-skill-story', 'learning-design-system', 'readme-cards']);
    started.forEach((route) => expect(route.dataModule).toBe(route.id));
    expect(getPortfolioRoute('learning-design-system')).toMatchObject({ implementationStatus: 'implemented', visualStatus: 'matched' });
  });

  it('includes data modules in the generated inventory', () => {
    const markdown = renderRouteInventory(PORTFOLIO_INVENTORY_META, PORTFOLIO_ROUTES);
    expect(markdown).toContain('| id | sourceRoute | sourceEntry | pageType | localRoute | dataModule |');
  });

  it('marks every history route implemented and visually matched', () => {
    const historyRoutes = PORTFOLIO_ROUTES.filter(({ pageType }) => pageType === 'history');
    expect(historyRoutes.map(({ id }) => id)).toEqual([
      'interface-archive-v1',
      'interface-archive-v2',
      'hero-type-playground',
    ]);
    historyRoutes.forEach((route) => expect(route).toMatchObject({
      dataModule: null,
      implementationStatus: 'implemented',
      visualStatus: 'matched',
    }));
  });
});

describe('portfolio route validation', () => {
  it('reports duplicate ids, invalid enums, and invalid paths', () => {
    const invalid = [
      {
        id: 'Bad Id',
        sourceRoute: '/same',
        sourceEntry: 'Works',
        localRoute: 'missing-slash',
        pageType: 'unknown',
        title: 'Invalid',
        summary: 'Invalid',
        viewportBehavior: 'responsive',
        primaryInteractions: [],
        requiredAssets: [],
        referenceScreenshots: [],
        implementationStatus: 'done',
        visualStatus: 'done',
      },
      {
        id: 'Bad Id',
        sourceRoute: '/same',
        sourceEntry: 'Works',
        localRoute: 'missing-slash',
        pageType: 'article',
        title: 'Duplicate',
        summary: 'Duplicate',
        viewportBehavior: 'responsive',
        primaryInteractions: [],
        requiredAssets: [],
        referenceScreenshots: [],
        implementationStatus: 'not-started',
        visualStatus: 'no-baseline',
      },
    ];
    const errors = validatePortfolioRoutes(invalid);
    expect(errors).toEqual(expect.arrayContaining([
      'route[0].id must use lowercase kebab-case',
      'duplicate id: Bad Id',
      'duplicate sourceRoute: /same',
      'duplicate localRoute: missing-slash',
      'route[0].localRoute must start with /',
      'route[0].pageType is invalid: unknown',
      'route[0].implementationStatus is invalid: done',
      'route[0].visualStatus is invalid: done',
    ]));
  });
});
