import { describe, expect, it, vi } from 'vitest';
import {
  SITE_ROUTES,
  createSiteRouter,
  parseSiteRoute,
} from '../../src/site/router.js';

function createHarness(path = '/') {
  const listeners = new Map();
  const url = new URL(path, 'https://local.test');
  const description = { content: '' };
  const ogTitle = { content: '' };
  const ogDescription = { content: '' };
  const documentRef = {
    title: '',
    querySelector: vi.fn((selector) => ({
      'meta[name="description"]': description,
      'meta[property="og:title"]': ogTitle,
      'meta[property="og:description"]': ogDescription,
    })[selector] ?? null),
  };
  const update = (next) => {
    const resolved = new URL(next, url);
    url.pathname = resolved.pathname;
    url.search = resolved.search;
    url.hash = resolved.hash;
  };
  const windowRef = {
    location: url,
    history: {
      pushState: vi.fn((_state, _title, next) => update(next)),
      replaceState: vi.fn((_state, _title, next) => update(next)),
    },
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
  };
  const onRouteChange = vi.fn();
  const router = createSiteRouter({ windowRef, documentRef, onRouteChange });
  return { router, windowRef, documentRef, listeners, onRouteChange, description };
}

describe('site route parsing', () => {
  it('maps only the approved hashes', () => {
    expect(parseSiteRoute('')).toEqual({ route: 'home', normalize: false });
    expect(parseSiteRoute('#works')).toEqual({ route: 'works', normalize: false });
    expect(parseSiteRoute('#system')).toEqual({ route: 'system', normalize: false });
    expect(parseSiteRoute('#home')).toEqual({ route: 'home', normalize: true });
    expect(parseSiteRoute('#unknown')).toEqual({ route: 'home', normalize: true });
  });

  it('defines exact canonical route metadata', () => {
    expect(SITE_ROUTES.map(({ id, href }) => [id, href])).toEqual([
      ['home', '/'],
      ['works', '/#works'],
      ['system', '/#system'],
    ]);
    expect(new Set(SITE_ROUTES.map((route) => route.title)).size).toBe(3);
  });
});

describe('site Router', () => {
  it('starts once, applies metadata, and ignores a repeated sync', () => {
    const harness = createHarness('/#works');
    expect(harness.router.start()).toBe(true);
    expect(harness.router.start()).toBe(false);
    expect(harness.onRouteChange).toHaveBeenCalledWith('works', null);
    expect(harness.documentRef.title).toBe('Learning Portfolio');
    expect(harness.router.sync()).toBe(false);
    expect(harness.onRouteChange).toHaveBeenCalledTimes(1);
  });

  it('normalizes aliases and unknown hashes without adding history', () => {
    const harness = createHarness('/#home');
    harness.router.start();
    expect(harness.windowRef.history.replaceState).toHaveBeenCalledWith(null, '', '/');
    expect(harness.windowRef.history.pushState).not.toHaveBeenCalled();
    expect(harness.router.getSnapshot().currentRoute).toBe('home');
  });

  it('navigates with pushState and responds to browser history', () => {
    const harness = createHarness('/');
    harness.router.start();
    expect(harness.router.navigate('system')).toBe(true);
    expect(harness.windowRef.location.hash).toBe('#system');
    expect(harness.onRouteChange).toHaveBeenLastCalledWith('system', 'home');
    harness.windowRef.history.replaceState(null, '', '/#works');
    harness.listeners.get('popstate')();
    expect(harness.onRouteChange).toHaveBeenLastCalledWith('works', 'system');
  });

  it('rejects unknown navigation and cleans listeners once', () => {
    const harness = createHarness('/');
    harness.router.start();
    expect(harness.router.navigate('missing')).toBe(false);
    harness.router.destroy();
    harness.router.destroy();
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'hashchange', expect.any(Function),
    );
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'popstate', expect.any(Function),
    );
  });
});
