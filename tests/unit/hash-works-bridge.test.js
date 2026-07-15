import { describe, expect, it, vi } from 'vitest';
import {
  createHashWorksBridge,
  routeFromHash,
} from '../../src/site/hash-works-bridge.js';

function createHarness(hash = '') {
  const listeners = new Map();
  const root = { replaceChildren: vi.fn() };
  const description = { content: '' };
  const documentRef = {
    title: '',
    addEventListener: vi.fn((type, handler) => listeners.set(`document:${type}`, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(`document:${type}`)),
    querySelector: vi.fn(() => description),
  };
  const windowRef = {
    location: { hash },
    addEventListener: vi.fn((type, handler) => listeners.set(`window:${type}`, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(`window:${type}`)),
  };
  const homeController = { destroy: vi.fn() };
  const worksController = { destroy: vi.fn() };
  const mountHome = vi.fn(() => homeController);
  const mountWorks = vi.fn(() => worksController);
  const bridge = createHashWorksBridge({
    root,
    windowRef,
    documentRef,
    mountHome,
    mountWorks,
    dev: true,
  });
  return {
    bridge,
    listeners,
    root,
    windowRef,
    documentRef,
    description,
    mountHome,
    mountWorks,
    homeController,
    worksController,
  };
}

describe('Works hash route parsing', () => {
  it('maps only #works to Works', () => {
    expect(routeFromHash('#works')).toBe('works');
    expect(routeFromHash('')).toBe('home');
    expect(routeFromHash('#unknown')).toBe('home');
  });
});

describe('minimal Home/Works bridge', () => {
  it('mounts Home for an empty hash and Works for #works', () => {
    const home = createHarness('');
    home.bridge.start();
    expect(home.mountHome).toHaveBeenCalledTimes(1);
    expect(home.documentRef.title).toBe('Learning OS Home');
    expect(home.description.content).toBe(
      'A playful local learning operating system with projects, notes, and an independent Infinite Canvas.',
    );

    const works = createHarness('#works');
    works.bridge.start();
    expect(works.mountWorks).toHaveBeenCalledWith(works.root, { mode: 'embedded' });
    expect(works.documentRef.title).toBe('Learning Portfolio');
    expect(works.description.content).toBe(
      'A portfolio of learning systems, interactive tools, visual experiments, and practical notes.',
    );
  });

  it('destroys the previous controller before switching routes', () => {
    const harness = createHarness('');
    harness.bridge.start();
    harness.windowRef.location.hash = '#works';
    harness.listeners.get('window:hashchange')();
    expect(harness.homeController.destroy).toHaveBeenCalledTimes(1);
    expect(harness.mountWorks).toHaveBeenCalledTimes(1);
  });

  it('does not remount the same route', () => {
    const harness = createHarness('#works');
    harness.bridge.start();
    harness.listeners.get('window:hashchange')();
    expect(harness.mountWorks).toHaveBeenCalledTimes(1);
  });

  it('consumes only the existing Works navigation intent', () => {
    const harness = createHarness('');
    harness.bridge.start();
    harness.listeners.get('document:home:navigation-intent')({ detail: { target: 'works' } });
    expect(harness.windowRef.location.hash).toBe('works');
    harness.windowRef.location.hash = '';
    harness.listeners.get('document:home:navigation-intent')({ detail: { target: 'other' } });
    expect(harness.windowRef.location.hash).toBe('');
  });

  it('cleans listeners and the active controller once', () => {
    const harness = createHarness('#works');
    harness.bridge.start();
    harness.bridge.destroy();
    harness.bridge.destroy();
    expect(harness.worksController.destroy).toHaveBeenCalledTimes(1);
    expect(harness.windowRef.removeEventListener).toHaveBeenCalledWith(
      'hashchange', expect.any(Function),
    );
    expect(harness.documentRef.removeEventListener).toHaveBeenCalledWith(
      'home:navigation-intent', expect.any(Function),
    );
  });
});
