import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { createCanvasEmbedBridge, isSiteEmbed } from '../../src/canvas/embed-bridge.js';

const canvasCss = fs.readFileSync(new URL('../../src/styles/canvas.css', import.meta.url), 'utf8');

function createLink() {
  const listeners = new Map();
  return {
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    dispatch() {
      const preventDefault = vi.fn();
      listeners.get('click')({ preventDefault });
      return preventDefault;
    },
  };
}

describe('Canvas Site embed bridge', () => {
  it('scopes the medium-width Canvas layout to Site embed mode', () => {
    const mediumLayout = canvasCss.match(
      /@media \(min-width: 401px\) and \(max-width: 900px\) \{([\s\S]*?)\n\}\n\n@media \(max-width: 400px\)/,
    )?.[1];

    expect(mediumLayout).toBeDefined();
    expect(mediumLayout).toContain('.is-site-embedded .canvas-app');
    expect(mediumLayout).toContain('.is-site-embedded .canvas-toolbar');
    expect(mediumLayout).toContain('.is-site-embedded .brand');
    expect(mediumLayout).toContain('.is-site-embedded .toolbar-button');
  });

  it('recognizes only embed=site', () => {
    expect(isSiteEmbed('?embed=site')).toBe(true);
    expect(isSiteEmbed('?embed=other')).toBe(false);
    expect(isSiteEmbed('')).toBe(false);
  });

  it('leaves the standalone Back to Works link untouched', () => {
    const link = createLink();
    const bridge = createCanvasEmbedBridge({
      windowRef: { location: { search: '', origin: 'https://local.test' } },
      documentRef: { body: { classList: { add: vi.fn(), remove: vi.fn() } }, querySelector: () => link },
    });
    expect(bridge.getSnapshot()).toEqual({ embedded: false, active: false });
    expect(link.addEventListener).not.toHaveBeenCalled();
  });

  it('posts one restricted Works intent in Site embed mode', () => {
    const link = createLink();
    const postMessage = vi.fn();
    const bodyClassList = { add: vi.fn(), remove: vi.fn() };
    const bridge = createCanvasEmbedBridge({
      windowRef: {
        location: { search: '?embed=site', origin: 'https://local.test' },
        parent: { postMessage },
      },
      documentRef: { body: { classList: bodyClassList }, querySelector: () => link },
    });
    expect(link.dispatch()).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith(
      { type: 'site:navigate', route: 'works' },
      'https://local.test',
    );
    bridge.destroy();
    expect(bodyClassList.remove).toHaveBeenCalledWith('is-site-embedded');
  });
});
