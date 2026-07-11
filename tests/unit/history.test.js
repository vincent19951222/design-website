import { describe, expect, it } from 'vitest';
import { applyUndoCommand, createHistory } from '../../src/canvas/history.js';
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

  it('applies a card beforePatch without replacing unrelated fields', () => {
    const workspace = createSeedWorkspace();
    const original = workspace.cards.find((card) => card.id === 'card-welcome');
    const current = {
      ...original,
      x: 900,
      y: 700,
      zIndex: 12,
      content: {
        ...original.content,
        title: 'new title',
        imageDataUrl: 'data:image/webp;base64,new-image',
      },
    };
    const restored = applyUndoCommand(upsertCard(workspace, current), {
      entity: 'card',
      id: current.id,
      before: original,
      beforePatch: { x: original.x, y: original.y, zIndex: original.zIndex },
      after: current,
    });
    const card = restored.cards.find((item) => item.id === current.id);

    expect(card.x).toBe(original.x);
    expect(card.y).toBe(original.y);
    expect(card.zIndex).toBe(original.zIndex);
    expect(card.content.title).toBe('new title');
    expect(card.content.imageDataUrl).toBe('data:image/webp;base64,new-image');
  });

  it('undoes image and drag commands independently in reverse order', () => {
    const history = createHistory();
    const workspace = createSeedWorkspace();
    const original = workspace.cards.find((card) => card.id === 'card-welcome');
    const withImage = {
      ...original,
      content: {
        ...original.content,
        title: 'kept title',
        imageDataUrl: 'data:image/webp;base64,new-image',
      },
    };
    const finalCard = { ...withImage, x: original.x + 140, y: original.y + 80, zIndex: 8 };
    history.push({
      entity: 'card',
      id: original.id,
      beforePatch: { content: { imageDataUrl: '' } },
      after: withImage,
    });
    history.push({
      entity: 'card',
      id: original.id,
      beforePatch: { x: original.x, y: original.y, zIndex: original.zIndex },
      after: finalCard,
    });

    const afterDragUndo = history.undo(upsertCard(workspace, finalCard));
    const dragRestored = afterDragUndo.cards.find((card) => card.id === original.id);
    expect(dragRestored.x).toBe(original.x);
    expect(dragRestored.y).toBe(original.y);
    expect(dragRestored.content.title).toBe('kept title');
    expect(dragRestored.content.imageDataUrl).toBe('data:image/webp;base64,new-image');

    const afterImageUndo = history.undo(afterDragUndo);
    const imageRestored = afterImageUndo.cards.find((card) => card.id === original.id);
    expect(imageRestored.x).toBe(original.x);
    expect(imageRestored.y).toBe(original.y);
    expect(imageRestored.content.title).toBe('kept title');
    expect(imageRestored.content.imageDataUrl).toBe('');
  });

  it('merges nested text and resize patches without touching sibling fields', () => {
    const workspace = createSeedWorkspace();
    const original = workspace.cards.find((card) => card.id === 'card-welcome');
    const current = {
      ...original,
      width: 520,
      height: 360,
      content: { ...original.content, title: 'edited title', imageDataUrl: 'kept-image' },
    };
    const textRestored = applyUndoCommand(upsertCard(workspace, current), {
      entity: 'card',
      id: current.id,
      beforePatch: { content: { title: original.content.title } },
    });
    const afterText = textRestored.cards.find((card) => card.id === current.id);
    expect(afterText.content.title).toBe(original.content.title);
    expect(afterText.content.imageDataUrl).toBe('kept-image');
    expect(afterText.width).toBe(520);

    const resizeRestored = applyUndoCommand(textRestored, {
      entity: 'card',
      id: current.id,
      beforePatch: { width: original.width, height: original.height },
    });
    const afterResize = resizeRestored.cards.find((card) => card.id === current.id);
    expect(afterResize.width).toBe(original.width);
    expect(afterResize.height).toBe(original.height);
    expect(afterResize.content.title).toBe(original.content.title);
    expect(afterResize.content.imageDataUrl).toBe('kept-image');
  });
});
