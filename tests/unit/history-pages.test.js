import { describe, expect, it } from 'vitest';
import {
  HERO_VARIANTS,
  HISTORY_PAGE_LINKS,
  getHistoryPageLink,
  resolveHeroVariant,
} from '../../src/history-pages/history-data.js';

describe('history page data', () => {
  it('defines the three approved history links in navigation order', () => {
    expect(HISTORY_PAGE_LINKS).toEqual([
      { routeId: 'interface-archive-v1', label: 'Archive 01', href: '/interface-archive-v1.html' },
      { routeId: 'interface-archive-v2', label: 'Archive 02', href: '/interface-archive-v2.html' },
      { routeId: 'hero-type-playground', label: 'Hero Lab', href: '/hero-type-playground.html' },
    ]);
    expect(new Set(HISTORY_PAGE_LINKS.map(({ routeId }) => routeId)).size).toBe(3);
    expect(Object.isFrozen(HISTORY_PAGE_LINKS)).toBe(true);
    HISTORY_PAGE_LINKS.forEach((link) => expect(Object.isFrozen(link)).toBe(true));
  });

  it('looks up approved links without exposing a mutable fallback', () => {
    expect(getHistoryPageLink('interface-archive-v2')).toMatchObject({ label: 'Archive 02' });
    expect(getHistoryPageLink('missing')).toBeNull();
  });

  it('defines four frozen Hero variants in approved order', () => {
    expect(HERO_VARIANTS.map(({ id }) => id)).toEqual(['editorial', 'index', 'signal', 'quiet']);
    expect(HERO_VARIANTS.map(({ label }) => label)).toEqual(['Editorial', 'Index', 'Signal', 'Quiet']);
    expect(Object.isFrozen(HERO_VARIANTS)).toBe(true);
    HERO_VARIANTS.forEach((variant) => expect(Object.isFrozen(variant)).toBe(true));
  });

  it('resolves known variants and falls back to editorial', () => {
    expect(resolveHeroVariant('signal')).toMatchObject({ id: 'signal', label: 'Signal' });
    expect(resolveHeroVariant(null).id).toBe('editorial');
    expect(resolveHeroVariant('').id).toBe('editorial');
    expect(resolveHeroVariant('unknown').id).toBe('editorial');
  });
});
