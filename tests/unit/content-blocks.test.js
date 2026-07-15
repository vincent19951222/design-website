import { describe, expect, it } from 'vitest';
import { normalizeContentBlock } from '../../src/content/content-blocks.js';

describe('content blocks', () => {
  it('normalizes all approved block types', () => {
    const blocks = [
      { type: 'paragraph', text: 'Read the map.' },
      { type: 'heading', text: 'A small heading', level: 3 },
      { type: 'image', src: '/assets/learning-placeholders/domain-map.svg', alt: 'Map', caption: 'Caption' },
      { type: 'code', language: 'txt', code: 'A 192.0.2.1', label: 'DNS' },
      { type: 'quote', text: 'Verify the connection.', cite: 'Learning note' },
      { type: 'callout', tone: 'tip', title: 'Tip', text: 'Lower the TTL first.' },
      { type: 'steps', items: [{ title: 'Inspect', text: 'Read the current records.' }] },
      { type: 'gallery', items: [{ src: '/assets/learning-placeholders/domain-map.svg', alt: 'Map', caption: 'Map' }] },
      { type: 'link-list', items: [{ title: 'MDN', description: 'Reference', href: 'https://developer.mozilla.org/', kind: 'external' }] },
      { type: 'demo', title: 'Canvas map', description: 'Map the relationship.', href: '/infinite-canvas.html' },
    ];
    expect(blocks.map(normalizeContentBlock).map((block) => block.type)).toEqual([
      'paragraph', 'heading', 'image', 'code', 'quote',
      'callout', 'steps', 'gallery', 'link-list', 'demo',
    ]);
  });

  it('drops executable fields, unsafe URLs, and unknown block types', () => {
    expect(normalizeContentBlock({
      type: 'paragraph', text: 'Safe', html: '<img onerror=alert(1)>', onclick: 'alert(1)',
    })).toEqual({ type: 'paragraph', text: 'Safe' });
    expect(normalizeContentBlock({ type: 'image', src: 'javascript:alert(1)', alt: 'Unsafe' }))
      .toBeNull();
    expect(normalizeContentBlock({ type: 'demo', title: 'Unsafe', description: 'No', href: '//example.com' }))
      .toBeNull();
    expect(normalizeContentBlock({ type: 'script', code: 'alert(1)' })).toBeNull();
  });

  it('enforces safe internal and external link semantics', () => {
    expect(normalizeContentBlock({
      type: 'link-list',
      items: [
        { title: 'Works', description: 'Back', href: '/#works', kind: 'internal' },
        { title: 'MDN', description: 'Reference', href: 'https://developer.mozilla.org/', kind: 'external' },
        { title: 'Bad', description: 'Blocked', href: 'javascript:alert(1)', kind: 'external' },
      ],
    }).items).toHaveLength(2);
  });
});
