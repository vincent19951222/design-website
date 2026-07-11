import { createSeedWorkspace, normalizeWorkspace } from './state.js';

export const STORAGE_KEY = 'infinite-canvas-workspace-v1';

function backupWorkspace(storage, reason, raw, timestamp) {
  try {
    storage.setItem(`${STORAGE_KEY}-${reason}-${timestamp()}`, raw);
  } catch {
    // The recovery workspace remains usable even when the backup cannot be written.
  }
}

export function saveWorkspace(storage, workspace, now = () => new Date().toISOString()) {
  const value = { ...workspace, updatedAt: now() };
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(value));
    return { ok: true, workspace: value, error: null };
  } catch (error) {
    return {
      ok: false,
      workspace,
      error: error.name === 'QuotaExceededError' ? 'quota' : 'write',
    };
  }
}

export function loadWorkspace(
  storage,
  fallback = () => createSeedWorkspace(),
  timestamp = () => Date.now(),
) {
  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { workspace: fallback(), recovered: false, error: 'read' };
  }
  if (raw === null) return { workspace: fallback(), recovered: false, error: null };

  try {
    const parsed = JSON.parse(raw);
    if (parsed.schemaVersion !== 1) {
      backupWorkspace(storage, 'unsupported', raw, timestamp);
      return { workspace: fallback(), recovered: false, error: 'unsupported' };
    }
    return { workspace: normalizeWorkspace(parsed), recovered: true, error: null };
  } catch {
    backupWorkspace(storage, 'corrupt', raw, timestamp);
    return { workspace: fallback(), recovered: false, error: 'corrupt' };
  }
}
