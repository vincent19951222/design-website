import { NETWORK_ACTIONS, selectNeighbors, selectVisibleConcepts } from './network-state.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export function createNetworkList({ documentRef, data, getState, dispatch }) {
  const section = node(documentRef, 'section', 'network-list');
  section.dataset.networkList = '';
  section.setAttribute('aria-label', 'Learning concepts');

  function detailFor(concept) {
    const detail = node(documentRef, 'div', 'network-list__detail');
    detail.dataset.networkListDetail = concept.id;
    detail.append(node(documentRef, 'p', '', concept.summary));
    const resources = node(documentRef, 'ul', 'network-resource-list');
    concept.resourceIds.forEach((id) => {
      const resource = data.resources.find((item) => item.id === id);
      const item = node(documentRef, 'li');
      item.append(node(documentRef, 'strong', '', resource.title), node(documentRef, 'span', '', resource.summary));
      resources.append(item);
    });
    const neighbors = selectNeighbors(data, concept.id);
    detail.append(node(documentRef, 'h3', '', 'Learning resources'), resources);
    detail.append(node(documentRef, 'h3', '', 'Connected concepts'));
    const neighborText = neighbors.map((item) => `${item.concept.label} · ${item.edge.relationship}`).join(', ');
    detail.append(node(documentRef, 'p', 'network-list__neighbors', neighborText || 'No visible connections.'));
    return detail;
  }

  function render() {
    const state = getState();
    section.replaceChildren();
    selectVisibleConcepts(data, state).forEach((concept) => {
      const category = data.categories.find((item) => item.id === concept.categoryId);
      const article = node(documentRef, 'article', 'network-list__item');
      article.dataset.networkListItem = concept.id;
      article.dataset.category = concept.categoryId;
      const trigger = node(documentRef, 'button', 'network-list__toggle');
      trigger.type = 'button';
      trigger.dataset.networkListToggle = concept.id;
      trigger.setAttribute('aria-expanded', String(state.activeConceptId === concept.id));
      trigger.append(
        node(documentRef, 'span', 'network-list__category', category.label),
        node(documentRef, 'strong', 'network-list__title', concept.label),
        node(documentRef, 'span', 'network-list__summary', concept.summary),
        node(documentRef, 'small', 'network-list__count', `${concept.resourceIds.length} resources`),
      );
      article.append(trigger);
      if (state.activeConceptId === concept.id) article.append(detailFor(concept));
      section.append(article);
    });
  }

  function onClick(event) {
    const trigger = event.target.closest('[data-network-list-toggle]');
    if (!trigger) return;
    dispatch({ type: NETWORK_ACTIONS.TOGGLE_CONCEPT, conceptId: trigger.dataset.networkListToggle });
  }

  section.addEventListener('click', onClick);
  return { element: section, render, destroy() { section.removeEventListener('click', onClick); } };
}
