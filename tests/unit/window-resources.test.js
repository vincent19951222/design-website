import { describe, expect, it } from 'vitest';
import {
  getWindowResource,
  renderWindowResourceContent,
} from '../../src/home/window-resources.js';

describe('window resources', () => {
  it('maps every desktop resource to a trusted descriptor', () => {
    expect(getWindowResource('learning-notes', 'http://local.test/')).toMatchObject({
      id: 'learning-notes', type: 'template', dedupeKey: 'template:learning-notes',
    });
    expect(getWindowResource('project-library', 'http://local.test/')).toMatchObject({
      id: 'project-library', type: 'folder', dedupeKey: 'folder:project-library',
    });
    expect(getWindowResource('reading-list', 'http://local.test/')).toMatchObject({
      id: 'reading-list', type: 'template', dedupeKey: 'template:reading-list',
    });
  });

  it('normalizes the Canvas URL into the iframe dedupe key', () => {
    expect(getWindowResource('canvas-lab', 'http://local.test/home')).toMatchObject({
      resourceUrl: 'http://local.test/infinite-canvas.html',
      dedupeKey: 'iframe:http://local.test/infinite-canvas.html',
    });
  });

  it('returns null for unknown resources and exposes the internal archive', () => {
    expect(getWindowResource('unknown', 'http://local.test/')).toBeNull();
    expect(getWindowResource('practice-archive', 'http://local.test/')).toMatchObject({
      type: 'folder', dedupeKey: 'folder:practice-archive',
    });
  });

  it('renders only fixed registered content', () => {
    const resource = getWindowResource('project-library', 'http://local.test/');
    const html = renderWindowResourceContent(resource);
    expect(html).toContain('data-win="learning-notes"');
    expect(html).toContain('data-href="https://example.com/learning-reference"');
    expect(html).toContain('data-goto="works"');
    expect(html).toContain('Works Portfolio');
  });
});
