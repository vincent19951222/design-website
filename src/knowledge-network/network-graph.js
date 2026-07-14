import { createEdgePath, GRAPH_VIEWBOX } from './network-geometry.js';
import {
  NETWORK_ACTIONS,
  selectActiveConcept,
  selectNeighbors,
  selectVisibleConcepts,
  selectVisibleEdges,
} from './network-state.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function svgNode(documentRef, tag) {
  return documentRef.createElementNS(SVG_NS, tag);
}

export function createNetworkGraph({ documentRef, data, getState, dispatch, windowRef }) {
  const layout = node(documentRef, 'div', 'network-graph-layout');
  const stage = node(documentRef, 'section', 'network-stage');
  stage.dataset.networkStage = '';
  stage.setAttribute('aria-label', 'Interactive learning concept graph');
  const reset = node(documentRef, 'button', 'network-reset', 'Reset view');
  reset.type = 'button';
  reset.dataset.networkReset = '';
  const world = node(documentRef, 'div', 'network-world');
  world.dataset.networkWorld = '';
  const svg = svgNode(documentRef, 'svg');
  svg.classList.add('network-edges');
  svg.setAttribute('viewBox', `0 0 ${GRAPH_VIEWBOX.width} ${GRAPH_VIEWBOX.height}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('role', 'img');
  const title = svgNode(documentRef, 'title');
  title.textContent = 'Knowledge concept relationships';
  const desc = svgNode(documentRef, 'desc');
  desc.textContent = 'Lines connect related learning concepts. Interactive concept buttons are layered above this image.';
  svg.append(title, desc);
  const nodeLayer = node(documentRef, 'div', 'network-nodes');

  const conceptById = new Map(data.concepts.map((concept) => [concept.id, concept]));
  const edgeElements = new Map();
  data.edges.forEach((edge) => {
    const path = svgNode(documentRef, 'path');
    path.dataset.networkEdge = edge.id;
    path.setAttribute('d', createEdgePath(conceptById.get(edge.sourceId), conceptById.get(edge.targetId)));
    path.setAttribute('vector-effect', 'non-scaling-stroke');
    edgeElements.set(edge.id, path);
    svg.append(path);
  });

  const nodeElements = new Map();
  let drag = null;
  let frame = 0;
  let pendingPan = null;
  data.concepts.forEach((concept) => {
    const category = data.categories.find((item) => item.id === concept.categoryId);
    const button = node(documentRef, 'button', `network-node network-node--${concept.size}`);
    button.type = 'button';
    button.dataset.networkNode = concept.id;
    button.dataset.category = concept.categoryId;
    button.style.left = `${concept.x * 100}%`;
    button.style.top = `${concept.y * 100}%`;
    button.setAttribute('aria-label', `${concept.label}, ${category.label}`);
    button.setAttribute('aria-pressed', 'false');
    button.append(node(documentRef, 'strong', '', concept.label), node(documentRef, 'small', '', category.shortLabel));
    nodeElements.set(concept.id, button);
    nodeLayer.append(button);
  });
  world.append(svg, nodeLayer);
  stage.append(reset, world);

  const inspector = node(documentRef, 'aside', 'network-inspector');
  inspector.dataset.networkInspector = '';
  inspector.setAttribute('aria-label', 'Concept details');
  layout.append(stage, inspector);

  function renderInspector(state) {
    const active = selectActiveConcept(data, state);
    inspector.replaceChildren();
    if (!active) {
      inspector.append(
        node(documentRef, 'p', 'network-inspector__eyebrow', 'MAP GUIDE'),
        node(documentRef, 'h2', '', 'How to read this map'),
        node(documentRef, 'p', '', 'Choose a concept to see its learning resources and immediate relationships.'),
      );
      return;
    }
    const close = node(documentRef, 'button', 'network-inspector__close', 'Close');
    close.type = 'button';
    close.dataset.networkClose = '';
    const category = data.categories.find((item) => item.id === active.categoryId);
    inspector.append(close, node(documentRef, 'p', 'network-inspector__eyebrow', category.label), node(documentRef, 'h2', '', active.label), node(documentRef, 'p', '', active.summary));
    const resources = node(documentRef, 'ul', 'network-resource-list');
    active.resourceIds.forEach((id) => {
      const resource = data.resources.find((item) => item.id === id);
      const item = node(documentRef, 'li');
      item.append(node(documentRef, 'strong', '', resource.title), node(documentRef, 'span', '', resource.summary));
      resources.append(item);
    });
    inspector.append(node(documentRef, 'h3', '', 'Learning resources'), resources);
    const neighbors = selectNeighbors(data, active.id);
    inspector.append(node(documentRef, 'h3', '', 'Connected concepts'));
    const connections = node(documentRef, 'ul', 'network-connection-list');
    neighbors.forEach(({ concept, edge }) => {
      const item = node(documentRef, 'li');
      item.append(node(documentRef, 'strong', '', concept.label), node(documentRef, 'span', '', edge.relationship));
      connections.append(item);
    });
    inspector.append(connections);
  }

  function render() {
    const state = getState();
    const visibleConcepts = new Set(selectVisibleConcepts(data, state).map((item) => item.id));
    const visibleEdges = new Set(selectVisibleEdges(data, state).map((item) => item.id));
    const neighborItems = selectNeighbors(data, state.activeConceptId);
    const neighbors = new Set(neighborItems.map((item) => item.concept.id));
    const relatedEdges = new Set(neighborItems.map((item) => item.edge.id));
    nodeElements.forEach((element, id) => {
      element.hidden = !visibleConcepts.has(id);
      element.setAttribute('aria-pressed', String(state.activeConceptId === id));
      element.classList.toggle('is-active', state.activeConceptId === id);
      element.classList.toggle('is-neighbor', neighbors.has(id));
      element.classList.toggle('is-muted', Boolean(state.activeConceptId) && state.activeConceptId !== id && !neighbors.has(id));
    });
    edgeElements.forEach((element, id) => {
      element.toggleAttribute('hidden', !visibleEdges.has(id));
      element.classList.toggle('is-related', relatedEdges.has(id));
      element.classList.toggle('is-muted', Boolean(state.activeConceptId) && !relatedEdges.has(id));
    });
    world.style.transform = `translate3d(${state.pan.x}px, ${state.pan.y}px, 0)`;
    renderInspector(state);
  }

  function onClick(event) {
    const concept = event.target.closest('[data-network-node]');
    if (concept) {
      dispatch({ type: NETWORK_ACTIONS.SELECT_CONCEPT, conceptId: concept.dataset.networkNode });
      return;
    }
    if (event.target.closest('[data-network-close]')) dispatch({ type: NETWORK_ACTIONS.CLEAR_SELECTION });
  }

  function onKeydown(event) {
    if (event.key === 'Escape' && getState().activeConceptId) {
      const activeId = getState().activeConceptId;
      dispatch({ type: NETWORK_ACTIONS.CLEAR_SELECTION });
      nodeElements.get(activeId)?.focus();
    }
  }

  const bounds = () => {
    const rect = stage.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  };

  function flushPan() {
    frame = 0;
    if (!pendingPan) return;
    dispatch({ type: NETWORK_ACTIONS.SET_PAN, pan: pendingPan, bounds: bounds() });
    pendingPan = null;
  }

  function onPointerDown(event) {
    if (event.button !== 0 || event.target.closest('button, a, input, label, aside')) return;
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPan: { ...getState().pan },
    };
    stage.setPointerCapture?.(event.pointerId);
  }

  function onPointerMove(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    pendingPan = {
      x: drag.startPan.x + event.clientX - drag.startX,
      y: drag.startPan.y + event.clientY - drag.startY,
    };
    if (!frame) frame = windowRef.requestAnimationFrame(flushPan);
  }

  function endPointer(event) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    stage.releasePointerCapture?.(event.pointerId);
    drag = null;
  }

  function cancelDrag() {
    drag = null;
    pendingPan = null;
    if (frame) windowRef.cancelAnimationFrame(frame);
    frame = 0;
  }

  function onReset() {
    dispatch({ type: NETWORK_ACTIONS.RESET_VIEW, bounds: bounds() });
  }

  function onFocusIn(event) {
    const target = event.target.closest('[data-network-node]');
    if (!target) return;
    const stageRect = stage.getBoundingClientRect();
    const nodeRect = target.getBoundingClientRect();
    let dx = 0;
    let dy = 0;
    const margin = 28;
    if (nodeRect.left < stageRect.left + margin) dx = stageRect.left + margin - nodeRect.left;
    if (nodeRect.right > stageRect.right - margin) dx = stageRect.right - margin - nodeRect.right;
    if (nodeRect.top < stageRect.top + margin) dy = stageRect.top + margin - nodeRect.top;
    if (nodeRect.bottom > stageRect.bottom - margin) dy = stageRect.bottom - margin - nodeRect.bottom;
    if (dx || dy) {
      dispatch({
        type: NETWORK_ACTIONS.SET_PAN,
        pan: { x: getState().pan.x + dx, y: getState().pan.y + dy },
        bounds: bounds(),
      });
    }
  }

  function onResize() {
    dispatch({ type: NETWORK_ACTIONS.SET_PAN, pan: getState().pan, bounds: bounds() });
  }

  layout.addEventListener('click', onClick);
  layout.addEventListener('keydown', onKeydown);
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);
  stage.addEventListener('lostpointercapture', endPointer);
  stage.addEventListener('focusin', onFocusIn);
  reset.addEventListener('click', onReset);
  windowRef.addEventListener('resize', onResize);
  windowRef.addEventListener('blur', cancelDrag);
  return {
    element: layout,
    render,
    destroy() {
      layout.removeEventListener('click', onClick);
      layout.removeEventListener('keydown', onKeydown);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', endPointer);
      stage.removeEventListener('pointercancel', endPointer);
      stage.removeEventListener('lostpointercapture', endPointer);
      stage.removeEventListener('focusin', onFocusIn);
      reset.removeEventListener('click', onReset);
      windowRef.removeEventListener('resize', onResize);
      windowRef.removeEventListener('blur', cancelDrag);
      cancelDrag();
    },
  };
}
