import { describe, expect, it } from 'vitest';
import {
  createSeedWorkspace,
  normalizeWorkspace,
  removeCard,
  upsertCard,
} from '../../src/canvas/state.js';
import { CARD_TEMPLATE_TYPES, createCardFromTemplate } from '../../src/canvas/templates.js';

describe('workspace state', () => {
  it('creates a versioned seed workspace', () => {
    const workspace = createSeedWorkspace();
    expect(workspace.schemaVersion).toBe(1);
    expect(workspace.viewport).toEqual({ panX: 60, panY: 20, zoom: 0.85 });
    expect(workspace.cards.length).toBeGreaterThan(0);
  });

  it('provides exactly six card templates', () => {
    expect(CARD_TEMPLATE_TYPES).toEqual([
      'basic',
      'quote',
      'image',
      'sticky',
      'dark',
      'link',
    ]);
  });

  it('creates a serializable card at the requested center', () => {
    const card = createCardFromTemplate('quote', { x: 500, y: 300 }, 'card-fixed');
    expect(card.id).toBe('card-fixed');
    expect(card.type).toBe('quote');
    expect(card.x + card.width / 2).toBe(500);
    expect(card.y + card.height / 2).toBe(300);
    expect(JSON.parse(JSON.stringify(card))).toEqual(card);
  });

  it('removes duplicate cards and invalid connections while normalizing', () => {
    const normalized = normalizeWorkspace({
      schemaVersion: 1,
      viewport: { panX: 0, panY: 0, zoom: 1 },
      cards: [
        { id: 'a', type: 'basic', x: 0, y: 0, width: 200, height: 120 },
        { id: 'a', type: 'basic', x: 50, y: 50, width: 200, height: 120 },
      ],
      connections: [
        { id: 'self', from: 'a', to: 'a', color: 'blue' },
        { id: 'orphan', from: 'a', to: 'missing', color: 'blue' },
      ],
    });
    expect(normalized.cards).toHaveLength(1);
    expect(normalized.connections).toEqual([]);
  });

  it('upserts and removes cards without mutating the original workspace', () => {
    const workspace = createSeedWorkspace();
    const card = createCardFromTemplate('basic', { x: 0, y: 0 }, 'new-card');
    const withCard = upsertCard(workspace, card);
    const withoutCard = removeCard(withCard, 'new-card');
    expect(workspace.cards.some((item) => item.id === 'new-card')).toBe(false);
    expect(withCard.cards.some((item) => item.id === 'new-card')).toBe(true);
    expect(withoutCard.cards.some((item) => item.id === 'new-card')).toBe(false);
  });

  it('normalizes invalid card dimensions and viewport zoom', () => {
    const normalized = normalizeWorkspace({
      schemaVersion: 1,
      viewport: { panX: 0, panY: 0, zoom: 99 },
      cards: [{ id: 'a', type: 'basic', x: Number.NaN, y: 0, width: 10, height: 5 }],
      connections: [],
    });
    expect(normalized.viewport.zoom).toBe(3);
    expect(normalized.cards[0].x).toBe(0);
    expect(normalized.cards[0].width).toBe(180);
    expect(normalized.cards[0].height).toBe(120);
  });
});
