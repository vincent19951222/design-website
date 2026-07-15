import { describe, expect, it } from 'vitest';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import { WORKS_DIMENSIONS } from '../../src/works/works-data.js';
import {
  STAGE_FOUR_ENTRIES,
  getStageFourEntry,
} from '../../scripts/stage-four-entry-manifest.mjs';
import { inspectHtmlMetadata } from '../../scripts/check-stage-four-entries.mjs';

describe('Stage Four entry manifest', () => {
  it('defines exactly 19 unique entries', () => {
    expect(STAGE_FOUR_ENTRIES).toHaveLength(19);
    for (const field of ['id', 'inputName', 'localRoute', 'sourceHtml', 'distHtml']) {
      expect(new Set(STAGE_FOUR_ENTRIES.map((entry) => entry[field])).size).toBe(19);
    }
  });

  it('covers every registry route exactly once', () => {
    const routeIds = STAGE_FOUR_ENTRIES.map((entry) => entry.routeId).filter(Boolean);
    expect(routeIds.sort()).toEqual(PORTFOLIO_ROUTES.map((route) => route.id).sort());
    expect(getStageFourEntry('missing')).toBeNull();
  });

  it('defines complete local metadata', () => {
    STAGE_FOUR_ENTRIES.forEach((entry) => {
      expect(entry.title.trim()).not.toBe('');
      expect(entry.description.trim()).not.toBe('');
      expect(entry.favicon).toMatch(/^\/assets\//);
      expect(entry.ogImage).toMatch(/^\/assets\//);
      expect(entry.readySelector).toMatch(/^\[/);
    });
  });

  it('defines a 38-item unique core visual matrix', () => {
    const baselines = STAGE_FOUR_ENTRIES.flatMap((entry) => [
      entry.desktopBaseline,
      entry.mobileBaseline,
    ]);
    expect(baselines).toHaveLength(38);
    expect(new Set(baselines).size).toBe(38);
  });

  it('requires Back to Works only for the 17 internal routes', () => {
    expect(STAGE_FOUR_ENTRIES.filter((entry) => entry.requiresBackToWorks)).toHaveLength(17);
    expect(getStageFourEntry('home').requiresBackToWorks).toBe(false);
    expect(getStageFourEntry('works').requiresBackToWorks).toBe(false);
  });

  it('accepts complete HTML metadata and rejects missing metadata', () => {
    const entry = getStageFourEntry('home');
    const complete = '<title>' + entry.title + '</title>'
      + '<meta name="description" content="' + entry.description + '">'
      + '<link rel="icon" href="' + entry.favicon + '">'
      + '<meta property="og:title" content="' + entry.title + '">'
      + '<meta property="og:description" content="' + entry.description + '">'
      + '<meta property="og:image" content="' + entry.ogImage + '">';
    expect(inspectHtmlMetadata(complete, entry)).toEqual([]);
    expect(inspectHtmlMetadata('<title>Wrong</title>', entry)).toHaveLength(6);
  });

  it('keeps the explicit Field Notes placeholder outside the route manifest', () => {
    const fieldNotes = WORKS_DIMENSIONS.flatMap((dimension) => dimension.items)
      .find((item) => item.id === 'future-notes');
    expect(fieldNotes).toMatchObject({ kind: 'placeholder' });
    expect(getStageFourEntry('future-notes')).toBeNull();
  });
});
