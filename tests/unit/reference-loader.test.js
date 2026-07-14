import { describe, expect, it, vi } from 'vitest';
import {
  loadReferencePage,
  sanitizeReferenceOverride,
  shouldLoadReference,
} from '../../src/portfolio/reference-loader.js';

const basePage = {
  routeId: 'domain-basics',
  eyebrow: 'NOTES / 01',
  title: 'Domain Basics',
  summary: 'Mock summary',
  cover: { src: '/assets/learning-placeholders/domain-map.svg', alt: 'Map', caption: 'Mock' },
  sections: [{ id: 'map', title: 'Map', blocks: [{ type: 'paragraph', text: 'Mock text' }] }],
  previousRoute: null,
  nextRoute: 'deployment-notes',
};

describe('reference loader', () => {
  it('loads only in development with an explicit flag', () => {
    expect(shouldLoadReference({ isDevelopment: true, search: '?reference=1' })).toBe(true);
    expect(shouldLoadReference({ isDevelopment: false, search: '?reference=1' })).toBe(false);
    expect(shouldLoadReference({ isDevelopment: true, search: '' })).toBe(false);
  });

  it('keeps only approved page and block fields', () => {
    const override = sanitizeReferenceOverride('domain-basics', {
      title: 'Local title',
      routeId: 'attacker-route',
      previousRoute: 'attacker-route',
      html: '<script>alert(1)</script>',
      sections: [{ id: 'local', title: 'Local', blocks: [{ type: 'paragraph', text: 'Local text', onclick: 'alert(1)' }] }],
    });
    expect(override).toEqual({
      title: 'Local title',
      sections: [{ id: 'local', title: 'Local', blocks: [{ type: 'paragraph', text: 'Local text' }] }],
    });
  });

  it('merges valid overrides and silently falls back on missing or invalid files', async () => {
    const successFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ pages: { 'domain-basics': { title: 'Local title' } } }),
    }));
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: successFetch,
    })).resolves.toMatchObject({ routeId: 'domain-basics', title: 'Local title', previousRoute: null });

    const missingFetch = vi.fn(async () => ({ ok: false }));
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: missingFetch,
    })).resolves.toBe(basePage);

    const invalidFetch = vi.fn(async () => { throw new Error('invalid json'); });
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: invalidFetch,
    })).resolves.toBe(basePage);

    const invalidContentFetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ pages: { 'domain-basics': { title: '', sections: [] } } }),
    }));
    await expect(loadReferencePage({
      routeId: 'domain-basics', basePage, isDevelopment: true,
      search: '?reference=1', fetchImpl: invalidContentFetch,
    })).resolves.toBe(basePage);
  });
});
