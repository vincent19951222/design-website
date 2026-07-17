import { describe, expect, it, vi } from 'vitest';
import { createPillNavigation } from '../../src/site/pill-navigation.js';

function link(route) {
  const listeners = new Map();
  return {
    dataset: { siteRoute: route },
    attributes: new Map(),
    addEventListener: vi.fn((type, handler) => listeners.set(type, handler)),
    removeEventListener: vi.fn((type) => listeners.delete(type)),
    setAttribute(name, value) { this.attributes.set(name, value); },
    removeAttribute(name) { this.attributes.delete(name); },
    click() {
      const preventDefault = vi.fn();
      listeners.get('click')({ preventDefault, currentTarget: this });
      return preventDefault;
    },
  };
}

describe('Pill Navigation', () => {
  it('unlocks once and never relocks during the document lifetime', () => {
    const nav = { hidden: true, inert: true, dataset: {} };
    const links = [link('home'), link('works'), link('system')];
    const pill = createPillNavigation({ nav, links });
    expect(pill.setUnlocked(true)).toBe(true);
    expect(nav).toMatchObject({ hidden: false, inert: false });
    expect(pill.setUnlocked(false)).toBe(false);
    expect(nav.hidden).toBe(false);
  });

  it('sets one aria-current item and delegates real link clicks', () => {
    const nav = { hidden: false, inert: false, dataset: {} };
    const links = [link('home'), link('works'), link('system')];
    const onNavigate = vi.fn();
    const pill = createPillNavigation({ nav, links, onNavigate });
    pill.setRoute('works');
    expect(links[1].attributes.get('aria-current')).toBe('page');
    expect(links[0].attributes.has('aria-current')).toBe(false);
    const prevented = links[2].click();
    expect(prevented).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith('system');
  });

  it('cleans link listeners once', () => {
    const nav = { hidden: true, inert: true, dataset: {} };
    const links = [link('home'), link('works'), link('system')];
    const pill = createPillNavigation({ nav, links });
    pill.destroy();
    pill.destroy();
    links.forEach((item) => expect(item.removeEventListener).toHaveBeenCalledTimes(1));
  });
});
