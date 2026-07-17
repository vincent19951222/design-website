import { describe, expect, it, vi } from 'vitest';
import { createSiteIframeBridge, isAllowedSiteMessage } from '../../src/site/iframe-bridge.js';

describe('Site iframe message validation', () => {
  const frameWindow = {};
  const iframe = { contentWindow: frameWindow };
  const valid = {
    origin: 'https://local.test',
    source: frameWindow,
    data: { type: 'site:navigate', route: 'works' },
  };

  it('accepts only the same-origin Works intent from the owned iframe', () => {
    expect(isAllowedSiteMessage(valid, iframe, 'https://local.test')).toBe(true);
    expect(isAllowedSiteMessage({ ...valid, origin: 'https://other.test' }, iframe, 'https://local.test')).toBe(false);
    expect(isAllowedSiteMessage({ ...valid, source: {} }, iframe, 'https://local.test')).toBe(false);
    expect(isAllowedSiteMessage({ ...valid, data: { type: 'site:navigate', route: 'home' } }, iframe, 'https://local.test')).toBe(false);
    expect(isAllowedSiteMessage({ ...valid, data: null }, iframe, 'https://local.test')).toBe(false);
  });

  it('navigates once for a valid message and cleans the listener', () => {
    const listeners = new Map();
    const windowRef = {
      location: { origin: 'https://local.test' },
      addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
      removeEventListener: vi.fn((type) => listeners.delete(type)),
    };
    const onNavigate = vi.fn();
    const bridge = createSiteIframeBridge({ windowRef, iframe, onNavigate });
    listeners.get('message')(valid);
    expect(onNavigate).toHaveBeenCalledWith('works');
    bridge.destroy();
    bridge.destroy();
    expect(windowRef.removeEventListener).toHaveBeenCalledTimes(1);
  });
});
