import { describe, expect, it } from 'vitest';
import { createSeedWorkspace } from '../../src/canvas/state.js';
import { loadWorkspace, saveWorkspace, STORAGE_KEY } from '../../src/canvas/persistence.js';

class MemoryStorage {
  constructor() {
    this.values = new Map();
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

describe('workspace persistence', () => {
  it('saves and restores the complete workspace', () => {
    const storage = new MemoryStorage();
    const workspace = createSeedWorkspace();
    const saved = saveWorkspace(storage, workspace, () => '2026-07-10T10:00:00.000Z');
    const loaded = loadWorkspace(storage);
    expect(saved.ok).toBe(true);
    expect(loaded.error).toBeNull();
    expect(loaded.workspace.updatedAt).toBe('2026-07-10T10:00:00.000Z');
    expect(loaded.workspace.cards).toEqual(workspace.cards);
    expect(loaded.workspace.connections).toEqual(workspace.connections);
  });

  it('backs up corrupt data and returns the seed workspace', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, '{broken');
    const loaded = loadWorkspace(storage, () => createSeedWorkspace(), () => 1234);
    expect(loaded.error).toBe('corrupt');
    expect(loaded.workspace.schemaVersion).toBe(1);
    expect(storage.getItem(`${STORAGE_KEY}-corrupt-1234`)).toBe('{broken');
  });

  it('reports storage quota failures without throwing', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        const error = new Error('full');
        error.name = 'QuotaExceededError';
        throw error;
      },
    };
    expect(saveWorkspace(storage, createSeedWorkspace()).ok).toBe(false);
  });

  it('reports unsupported schema versions separately', () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 99 }));
    const loaded = loadWorkspace(storage);
    expect(loaded.error).toBe('unsupported');
    expect(loaded.workspace.schemaVersion).toBe(1);
  });
});
