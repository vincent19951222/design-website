import { removeCard, upsertCard } from './state.js';

function upsertConnection(workspace, connection) {
  const connections = workspace.connections.some((item) => item.id === connection.id)
    ? workspace.connections.map((item) =>
        item.id === connection.id ? structuredClone(connection) : item,
      )
    : [...workspace.connections, structuredClone(connection)];
  return { ...workspace, connections };
}

function removeConnection(workspace, connectionId) {
  return {
    ...workspace,
    connections: workspace.connections.filter((item) => item.id !== connectionId),
  };
}

export function applyUndoCommand(workspace, command) {
  if (command.entity === 'card') {
    if (command.before === null) return removeCard(workspace, command.id);
    let next = upsertCard(workspace, command.before);
    const relatedIds = new Set(
      (command.relatedConnectionsBefore ?? []).map((item) => item.id),
    );
    next = {
      ...next,
      connections: next.connections.filter((item) => !relatedIds.has(item.id)),
    };
    for (const connection of command.relatedConnectionsBefore ?? []) {
      next = upsertConnection(next, connection);
    }
    return next;
  }

  if (command.entity === 'connection') {
    return command.before === null
      ? removeConnection(workspace, command.id)
      : upsertConnection(workspace, command.before);
  }

  if (command.entity === 'workspace') return structuredClone(command.before);
  throw new Error(`Unknown undo entity: ${command.entity}`);
}

export function createHistory(limit = 50) {
  const stack = [];
  return {
    push(command) {
      stack.push(structuredClone(command));
      if (stack.length > limit) stack.splice(0, stack.length - limit);
    },
    undo(workspace) {
      const command = stack.pop();
      return command ? applyUndoCommand(workspace, command) : workspace;
    },
    size() {
      return stack.length;
    },
    clear() {
      stack.length = 0;
    },
  };
}
