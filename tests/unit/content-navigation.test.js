import { describe, expect, it, vi } from 'vitest';
import {
  createSectionTracker,
  getArticleNavigation,
  selectCurrentSection,
} from '../../src/content/content-navigation.js';

const routes = [
  { id: 'domain-basics', pageType: 'article', localRoute: '/tutorials/domain-basics/', implementationStatus: 'implemented', title: 'Domain Basics' },
  { id: 'deployment-notes', pageType: 'article', localRoute: '/tutorials/deployment-notes/', implementationStatus: 'not-started', title: 'Deployment Notes' },
  { id: 'infinite-canvas', pageType: 'canvas', localRoute: '/infinite-canvas.html', implementationStatus: 'implemented', title: 'Canvas' },
];

describe('article navigation', () => {
  it('keeps a series boundary disabled and previews an unfinished next article', () => {
    expect(getArticleNavigation({
      routeId: 'domain-basics', previousRoute: null, nextRoute: 'deployment-notes',
    }, routes)).toEqual({
      previous: null,
      next: {
        id: 'deployment-notes',
        title: 'Deployment Notes',
        href: null,
        disabled: true,
      },
    });
  });

  it('selects the nearest intersecting section above the reading line', () => {
    expect(selectCurrentSection([
      { target: { id: 'second' }, isIntersecting: true, boundingClientRect: { top: 140 } },
      { target: { id: 'first' }, isIntersecting: true, boundingClientRect: { top: -24 } },
    ], 'fallback')).toBe('first');
    expect(selectCurrentSection([], 'fallback')).toBe('fallback');
  });

  it('tracks sections and clears aria-current on destroy', () => {
    const links = new Map([
      ['first', { setAttribute: vi.fn(), removeAttribute: vi.fn() }],
      ['second', { setAttribute: vi.fn(), removeAttribute: vi.fn() }],
    ]);
    let callback;
    const observer = { observe: vi.fn(), disconnect: vi.fn() };
    const tracker = createSectionTracker({
      sectionIds: ['first', 'second'],
      links,
      sectionElements: new Map([
        ['first', { id: 'first' }],
        ['second', { id: 'second' }],
      ]),
      observerFactory: (handler) => { callback = handler; return observer; },
    });
    tracker.start();
    callback([{ target: { id: 'second' }, isIntersecting: true, boundingClientRect: { top: 80 } }]);
    expect(links.get('second').setAttribute).toHaveBeenCalledWith('aria-current', 'location');
    tracker.destroy();
    expect(observer.disconnect).toHaveBeenCalledTimes(1);
  });
});
