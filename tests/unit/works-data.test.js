import { describe, expect, it } from 'vitest';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import {
  WORKFLOW_COLUMNS,
  WORKS_DIMENSIONS,
  resolveWorksItem,
  validateWorksDimensions,
} from '../../src/works/works-data.js';

describe('Works portfolio data', () => {
  it('defines the approved three-step workflow', () => {
    expect(WORKFLOW_COLUMNS.map((column) => column.label)).toEqual([
      'OBSERVE',
      'BUILD',
      'REFLECT',
    ]);
  });

  it('defines exactly four unique portfolio dimensions', () => {
    expect(WORKS_DIMENSIONS).toHaveLength(4);
    expect(WORKS_DIMENSIONS.map((dimension) => dimension.number)).toEqual([
      '01', '02', '03', '04',
    ]);
    expect(new Set(WORKS_DIMENSIONS.map((dimension) => dimension.id)).size).toBe(4);
    WORKS_DIMENSIONS.forEach((dimension) => {
      expect(dimension.items.length).toBeGreaterThanOrEqual(2);
    });
  });

  it('references only registered internal routes', () => {
    expect(validateWorksDimensions(WORKS_DIMENSIONS, PORTFOLIO_ROUTES)).toEqual([]);
  });

  it('turns implemented internal items into same-site links', () => {
    expect(resolveWorksItem(
      { id: 'canvas', title: 'Infinite Canvas Lab', icon: '∞', kind: 'internal', routeId: 'infinite-canvas' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: true,
      href: '/infinite-canvas.html',
      kind: 'internal',
    });
    for (const [routeId, href] of [
      ['learning-system', '/dashboards/learning-system/'],
      ['local-tool-builder', '/tools/local-tool-builder/'],
      ['personal-learning-dashboard', '/dashboards/personal-learning/'],
    ]) {
      expect(resolveWorksItem(
        { id: routeId, title: routeId, icon: 'AP', kind: 'internal', routeId },
        PORTFOLIO_ROUTES,
      )).toMatchObject({ interactive: true, href, kind: 'internal' });
    }
  });

  it('activates Deployment Notes after visual approval', () => {
    expect(resolveWorksItem(
      { id: 'deployment', title: 'Deployment Notes', icon: 'DN', kind: 'internal', routeId: 'deployment-notes' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: true,
      href: '/tutorials/deployment-notes/',
      kind: 'internal',
    });
  });

  it('activates Domain Basics after the baseline article is implemented', () => {
    expect(resolveWorksItem(
      { id: 'domain', title: 'Domain Basics', icon: 'DB', kind: 'internal', routeId: 'domain-basics' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: true,
      href: '/tutorials/domain-basics/',
      kind: 'internal',
    });
  });

  it('activates Architecture to AI after visual approval', () => {
    expect(resolveWorksItem(
      { id: 'architecture-ai', title: 'Architecture to AI', icon: 'AI', kind: 'internal', routeId: 'architecture-to-ai' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: true,
      href: '/tutorials/architecture-to-ai/',
      kind: 'internal',
    });
  });

  it('activates the knowledge network after its interaction implementation passes', () => {
    expect(resolveWorksItem(
      { id: 'knowledge-network', title: 'Knowledge Library Network', icon: 'KN', kind: 'internal', routeId: 'knowledge-library-network' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({
      interactive: true,
      href: '/knowledge-library-network.html',
      kind: 'internal',
    });
  });

  it('keeps external and explicit placeholder semantics separate', () => {
    expect(resolveWorksItem(
      { id: 'reference', title: 'Learning Reference', icon: '↗', kind: 'external', href: 'https://developer.mozilla.org/', target: '_blank' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({ interactive: true, target: '_blank', rel: 'noopener noreferrer' });
    expect(resolveWorksItem(
      { id: 'future', title: 'Studio Experiments', icon: 'SE', kind: 'placeholder', statusLabel: '整理中' },
      PORTFOLIO_ROUTES,
    )).toMatchObject({ interactive: false, href: null, kind: 'placeholder' });
  });

  it('keeps series-only articles out of the Works item list', () => {
    const routeIds = WORKS_DIMENSIONS.flatMap((dimension) => dimension.items)
      .map((item) => item.routeId)
      .filter(Boolean);
    expect(routeIds).not.toContain('live-sharing-notes');
    expect(routeIds).not.toContain('creator-workflow-notes');
  });

  it('exposes Learning Design System as the Visual Experiments entry', () => {
    const visualExperiments = WORKS_DIMENSIONS.find(({ id }) => id === 'visual-experiments');
    const designSystem = visualExperiments.items.find(({ id }) => id === 'design-system');
    expect(designSystem).toEqual({
      id: 'design-system',
      icon: 'DS',
      title: 'Learning Design System',
      kind: 'internal',
      routeId: 'learning-design-system',
    });
    expect(resolveWorksItem(designSystem, PORTFOLIO_ROUTES)).toMatchObject({
      href: '/design-system/', interactive: true,
    });
    expect(visualExperiments.items.some(({ id }) => id === 'components')).toBe(false);
  });

  it('activates all three approved history experiments', () => {
    const visual = WORKS_DIMENSIONS.find(({ id }) => id === 'visual-experiments');
    const resolved = visual.items
      .filter(({ routeId }) => ['interface-archive-v1', 'interface-archive-v2', 'hero-type-playground'].includes(routeId))
      .map((item) => resolveWorksItem(item, PORTFOLIO_ROUTES));
    expect(resolved).toEqual(expect.arrayContaining([
      expect.objectContaining({ routeId: 'interface-archive-v1', href: '/interface-archive-v1.html', interactive: true }),
      expect.objectContaining({ routeId: 'interface-archive-v2', href: '/interface-archive-v2.html', interactive: true }),
      expect.objectContaining({ routeId: 'hero-type-playground', href: '/hero-type-playground.html', interactive: true }),
    ]));
  });
});
