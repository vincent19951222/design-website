import { describe, expect, it, vi } from 'vitest';
import { createSiteShell } from '../../src/site/site-shell.js';

const slot = () => ({ hidden: true, inert: true, dataset: {}, setAttribute: vi.fn() });

describe('persistent Site Shell', () => {
  it('mounts a page once and toggles activity without destroying it', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const home = { setActive: vi.fn(), destroy: vi.fn() };
    const works = { setActive: vi.fn(), destroy: vi.fn() };
    const factories = {
      home: vi.fn(() => home),
      works: vi.fn(() => works),
      system: vi.fn(() => ({ destroy: vi.fn() })),
    };
    const shell = createSiteShell({ slots, factories });
    expect(shell.activate('home')).toBe(true);
    expect(shell.activate('works')).toBe(true);
    expect(shell.activate('home')).toBe(true);
    expect(factories.home).toHaveBeenCalledTimes(1);
    expect(factories.works).toHaveBeenCalledTimes(1);
    expect(home.setActive).toHaveBeenNthCalledWith(1, true);
    expect(home.setActive).toHaveBeenNthCalledWith(2, false);
    expect(home.setActive).toHaveBeenNthCalledWith(3, true);
    expect(home.destroy).not.toHaveBeenCalled();
  });

  it('sets hidden, inert, and aria-hidden on inactive slots', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const shell = createSiteShell({
      slots,
      factories: {
        home: () => ({}), works: () => ({}), system: () => ({}),
      },
    });
    shell.activate('system');
    expect(slots.system).toMatchObject({ hidden: false, inert: false });
    expect(slots.system.setAttribute).toHaveBeenLastCalledWith('aria-hidden', 'false');
    expect(slots.home).toMatchObject({ hidden: true, inert: true });
    expect(slots.home.setAttribute).toHaveBeenLastCalledWith('aria-hidden', 'true');
  });

  it('isolates a mount failure and keeps other routes available', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const onMountError = vi.fn();
    const shell = createSiteShell({
      slots,
      factories: {
        home: () => { throw new Error('home failed'); },
        works: () => ({ destroy: vi.fn() }),
        system: () => ({}),
      },
      onMountError,
    });
    expect(shell.activate('home')).toBe(true);
    expect(onMountError).toHaveBeenCalledWith('home', expect.any(Error), slots.home);
    expect(shell.activate('works')).toBe(true);
    expect(shell.getSnapshot().slots.works.mounted).toBe(true);
  });

  it('ignores repeated activation and destroys mounted controllers once', () => {
    const slots = { home: slot(), works: slot(), system: slot() };
    const home = { destroy: vi.fn() };
    const shell = createSiteShell({
      slots,
      factories: { home: () => home, works: () => ({}), system: () => ({}) },
    });
    shell.activate('home');
    expect(shell.activate('home')).toBe(false);
    shell.destroy();
    shell.destroy();
    expect(home.destroy).toHaveBeenCalledTimes(1);
  });
});
