import { createCardFromTemplate } from './templates.js';

export const SCHEMA_VERSION = 1;

export function createSeedWorkspace() {
  const first = createCardFromTemplate('basic', { x: 420, y: 280 }, 'card-welcome');
  const second = createCardFromTemplate('quote', { x: 850, y: 420 }, 'card-quote');
  second.zIndex = 2;

  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date(0).toISOString(),
    viewport: { panX: 60, panY: 20, zoom: 0.85 },
    cards: [first, second],
    connections: [
      { id: 'connection-welcome', from: first.id, to: second.id, color: 'blue' },
    ],
  };
}

function normalizeCard(card) {
  return {
    id: String(card.id),
    type: String(card.type ?? 'basic'),
    layerName: String(card.layerName ?? card.type ?? 'card'),
    x: Number.isFinite(card.x) ? card.x : 0,
    y: Number.isFinite(card.y) ? card.y : 0,
    width: Math.max(180, Number(card.width) || 320),
    height: Math.max(120, Number(card.height) || 220),
    zIndex: Number.isFinite(card.zIndex) ? card.zIndex : 1,
    hidden: Boolean(card.hidden),
    content: card.content && typeof card.content === 'object' ? structuredClone(card.content) : {},
    appearance: card.appearance && typeof card.appearance === 'object' ? structuredClone(card.appearance) : {},
  };
}

export function normalizeWorkspace(input) {
  if (!input || input.schemaVersion !== SCHEMA_VERSION) {
    throw new Error('Unsupported workspace schema');
  }

  const seenCardIds = new Set();
  const cards = [];
  for (const rawCard of Array.isArray(input.cards) ? input.cards : []) {
    const card = normalizeCard(rawCard);
    if (seenCardIds.has(card.id)) continue;
    seenCardIds.add(card.id);
    cards.push(card);
  }

  const cardIds = new Set(cards.map((card) => card.id));
  const seenPairs = new Set();
  const connections = [];

  for (const connection of Array.isArray(input.connections) ? input.connections : []) {
    if (!cardIds.has(connection.from) || !cardIds.has(connection.to)) continue;
    if (connection.from === connection.to) continue;
    const pair = [connection.from, connection.to].sort().join('::');
    if (seenPairs.has(pair)) continue;
    seenPairs.add(pair);
    connections.push({
      id: String(connection.id),
      from: String(connection.from),
      to: String(connection.to),
      color: String(connection.color ?? 'blue'),
    });
  }

  const viewport = input.viewport ?? {};
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: String(input.updatedAt ?? new Date(0).toISOString()),
    viewport: {
      panX: Number.isFinite(viewport.panX) ? viewport.panX : 0,
      panY: Number.isFinite(viewport.panY) ? viewport.panY : 0,
      zoom: Math.min(3, Math.max(0.15, Number(viewport.zoom) || 1)),
    },
    cards,
    connections,
  };
}

export function upsertCard(workspace, card) {
  const cards = workspace.cards.some((item) => item.id === card.id)
    ? workspace.cards.map((item) => (item.id === card.id ? structuredClone(card) : item))
    : [...workspace.cards, structuredClone(card)];
  return { ...workspace, cards };
}

export function removeCard(workspace, cardId) {
  return {
    ...workspace,
    cards: workspace.cards.filter((card) => card.id !== cardId),
    connections: workspace.connections.filter(
      (connection) => connection.from !== cardId && connection.to !== cardId,
    ),
  };
}

export function nextZIndex(workspace) {
  return Math.max(0, ...workspace.cards.map((card) => card.zIndex)) + 1;
}
