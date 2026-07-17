import { describe, expect, it, vi } from 'vitest';
import { createSystemPageController } from '../../src/site/system-page.js';

function createHarness() {
  const iframe = {
    src: '',
    dataset: { src: '/infinite-canvas.html?embed=site' },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  return {
    iframe,
    loading: { hidden: true },
    failure: { hidden: true },
    retry: { addEventListener: vi.fn(), removeEventListener: vi.fn() },
  };
}

describe('System page controller', () => {
  it('loads the iframe only on the first activation', () => {
    const elements = createHarness();
    const controller = createSystemPageController(elements);
    controller.setActive(true);
    expect(elements.iframe.src).toBe('/infinite-canvas.html?embed=site');
    elements.iframe.src = '/identity-preserved';
    controller.setActive(false);
    controller.setActive(true);
    expect(elements.iframe.src).toBe('/identity-preserved');
    expect(controller.getSnapshot()).toMatchObject({ loading: true, active: true });
  });

  it('moves from loading to loaded and exposes failure state', () => {
    const elements = createHarness();
    const controller = createSystemPageController(elements);
    controller.setActive(true);
    controller.handleLoad();
    expect(controller.getSnapshot()).toMatchObject({ loaded: true, loading: false, failed: false });
    controller.handleError();
    expect(controller.getSnapshot()).toMatchObject({ loaded: false, loading: false, failed: true });
  });

  it('retries on the same iframe and destroys listeners once', () => {
    const elements = createHarness();
    const controller = createSystemPageController(elements);
    controller.setActive(true);
    controller.handleError();
    expect(controller.retry()).toBe(true);
    expect(elements.iframe.src).toBe('/infinite-canvas.html?embed=site');
    controller.destroy();
    controller.destroy();
    expect(elements.iframe.removeEventListener).toHaveBeenCalledTimes(2);
  });
});
