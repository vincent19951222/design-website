import { cardCenter, cardEdgePoint, screenToWorld } from './geometry.js';

const boundApps = new WeakSet();
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';

function temporaryPath(source, target) {
  const start = cardEdgePoint(source, target);
  const distance = target.x - start.x;
  const bend = Math.max(60, Math.abs(distance) * 0.35);
  const direction = Math.sign(distance || 1);
  return `M ${start.x} ${start.y} C ${start.x + direction * bend} ${start.y}, ${target.x - direction * bend} ${target.y}, ${target.x} ${target.y}`;
}

export function bindConnectionController(root, elements, api) {
  if (boundApps.has(elements.app)) return;
  boundApps.add(elements.app);

  const documentRef = root.ownerDocument;
  const windowRef = documentRef.defaultView;
  let gesture = null;

  const syncButton = () => {
    elements.connectButton.classList.toggle(
      'is-active',
      api.getInteractionMode() === 'connecting',
    );
  };

  const abortGesture = () => {
    gesture?.path.remove();
    gesture = null;
  };

  const setConnecting = (connecting) => {
    if (!connecting) abortGesture();
    api.setInteractionMode(connecting ? 'connecting' : 'idle');
    syncButton();
  };

  elements.connectButton.addEventListener('click', () => {
    setConnecting(api.getInteractionMode() !== 'connecting');
  });

  elements.cardsLayer.addEventListener(
    'pointerdown',
    (event) => {
      if (api.getInteractionMode() !== 'connecting' || event.button !== 0) return;
      const cardElement = event.target.closest('[data-card-id]');
      const source = api
        .getWorkspace()
        .cards.find((card) => card.id === cardElement?.dataset.cardId && !card.hidden);
      if (!source) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      if (gesture && event.pointerId !== gesture.pointerId) return;
      abortGesture();

      const path = documentRef.createElementNS(SVG_NAMESPACE, 'path');
      path.classList.add('canvas-connection', 'connection', 'connection--blue', 'temporary');
      path.setAttribute('d', temporaryPath(source, cardCenter(source)));
      elements.connectionsSvg.append(path);
      gesture = { pointerId: event.pointerId, sourceId: source.id, path };
    },
    { capture: true },
  );

  elements.cardsLayer.addEventListener(
    'click',
    (event) => {
      if (
        api.getInteractionMode() !== 'connecting' ||
        !event.target.closest('.canvas-card')
      ) {
        return;
      }
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true },
  );

  windowRef.addEventListener('pointermove', (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    const source = api
      .getWorkspace()
      .cards.find((card) => card.id === gesture.sourceId && !card.hidden);
    if (!source) {
      abortGesture();
      return;
    }

    const rect = elements.viewport.getBoundingClientRect();
    const target = screenToWorld(
      { x: event.clientX - rect.left, y: event.clientY - rect.top },
      api.getWorkspace().viewport,
    );
    gesture.path.setAttribute('d', temporaryPath(source, target));
  });

  windowRef.addEventListener('pointerup', (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;

    const { sourceId } = gesture;
    abortGesture();
    const targetElement = documentRef
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest('[data-card-id]');
    const workspace = api.getWorkspace();
    const source = workspace.cards.find((card) => card.id === sourceId && !card.hidden);
    const target = workspace.cards.find(
      (card) => card.id === targetElement?.dataset.cardId && !card.hidden,
    );
    if (!source || !target || source.id === target.id) return;

    const duplicate = workspace.connections.some(
      (connection) =>
        (connection.from === source.id && connection.to === target.id) ||
        (connection.from === target.id && connection.to === source.id),
    );
    if (duplicate) return;

    const connection = {
      id: windowRef.crypto.randomUUID(),
      from: source.id,
      to: target.id,
      color: 'blue',
    };
    api.commitWorkspace(
      { ...workspace, connections: [...workspace.connections, connection] },
      {
        entity: 'connection',
        id: connection.id,
        before: null,
        after: connection,
      },
    );
    api.setSelection({ type: 'connection', id: connection.id });
  });

  windowRef.addEventListener('pointercancel', (event) => {
    if (!gesture || event.pointerId !== gesture.pointerId) return;
    abortGesture();
  });
  windowRef.addEventListener('blur', abortGesture);

  elements.connectionsSvg.addEventListener('pointerdown', (event) => {
    if (event.target.closest('[data-connection-id], [data-connection-hit-id]')) {
      event.stopPropagation();
    }
  });

  elements.connectionsSvg.addEventListener('click', (event) => {
    const path = event.target.closest('[data-connection-id], [data-connection-hit-id]');
    if (!path) return;
    api.setSelection({
      type: 'connection',
      id: path.dataset.connectionId ?? path.dataset.connectionHitId,
    });
  });

  documentRef.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && api.getInteractionMode() === 'connecting') {
      abortGesture();
      setConnecting(false);
      return;
    }
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;

    const activeElement = documentRef.activeElement;
    if (
      activeElement?.isContentEditable ||
      activeElement?.closest('input, textarea, select, [contenteditable="true"]')
    ) {
      return;
    }

    const selection = api.getSelection();
    if (selection?.type !== 'connection') return;
    const workspace = api.getWorkspace();
    const connection = workspace.connections.find((item) => item.id === selection.id);
    if (!connection) return;

    event.preventDefault();
    api.commitWorkspace(
      {
        ...workspace,
        connections: workspace.connections.filter((item) => item.id !== connection.id),
      },
      {
        entity: 'connection',
        id: connection.id,
        before: connection,
        after: null,
      },
    );
    api.setSelection(null);
  });

  syncButton();
}
