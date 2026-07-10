import { describe, expect, it } from 'vitest';
import { createHistory } from '../../src/canvas/history.js';
import { createSeedWorkspace, upsertCard } from '../../src/canvas/state.js';
import { createCardFromTemplate } from '../../src/canvas/templates.js';

describe('undo history', () => {
  it('undoes card creation', () => {
    const history = createHistory();
    const before = createSeedWorkspace();
    const card = createCardFromTemplate('basic', { x: 0, y: 0 }, 'created');
    const after = upsertCard(before, card);
    history.push({ entity: 'card', id: card.id, before: null, after: card });
    const restored = history.undo(after);
    expect(restored.cards.some((item) => item.id === card.id)).toBe(false);
  });

  it('restores a deleted card and its connections', () => {
    const history = createHistory();
    const before = createSeedWorkspace();
    const removed = before.cards[0];
    const related = before.connections.filter(
      (item) => item.from === removed.id || item.to === removed.id,
    );
    const after = {
      ...before,
      cards: before.cards.filter((item) => item.id !== removed.id),
      connections: before.connections.filter(
        (item) => item.from !== removed.id && item.to !== removed.id,
      ),
    };
    history.push({
      entity: 'card',
      id: removed.id,
      before: removed,
      after: null,
      relatedConnectionsBefore: related,
    });
    const restored = history.undo(after);
    expect(restored.cards.some((item) => item.id === removed.id)).toBe(true);
    expect(restored.connections).toEqual(before.connections);
  });

  it('keeps at most fifty commands', () => {
    const history = createHistory(50);
    for (let index = 0; index < 55; index += 1) {
      history.push({
        entity: 'connection',
        id: `c-${index}`,
        before: null,
        after: { id: `c-${index}` },
      });
    }
    expect(history.size()).toBe(50);
  });

  it('undoes connection creation and deletion', () => {
    const workspace = upsertCard(
      createSeedWorkspace(),
      createCardFromTemplate('basic', { x: 1200, y: 600 }, 'card-third'),
    );
    const connection = { id: 'extra', from: 'card-welcome', to: 'card-third', color: 'red' };
    const createdState = { ...workspace, connections: [...workspace.connections, connection] };
    const creationHistory = createHistory();
    creationHistory.push({ entity: 'connection', id: connection.id, before: null, after: connection });
    expect(
      creationHistory.undo(createdState).connections.some((item) => item.id === connection.id),
    ).toBe(false);

    const deletionHistory = createHistory();
    deletionHistory.push({ entity: 'connection', id: connection.id, before: connection, after: null });
    expect(
      deletionHistory.undo(workspace).connections.some((item) => item.id === connection.id),
    ).toBe(true);
  });
});
