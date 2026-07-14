import { assertNetworkData } from './network-data.js';
import { createNetworkGraph } from './network-graph.js';
import { createNetworkList } from './network-list.js';
import {
  NETWORK_ACTIONS,
  createNetworkState,
  reduceNetworkState,
  selectActiveConcept,
  selectVisibleConcepts,
} from './network-state.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function createBackLink(documentRef) {
  const back = node(documentRef, 'a', 'network-masthead__back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  return back;
}

function createFilter(documentRef, data) {
  const fieldset = node(documentRef, 'fieldset', 'network-filter');
  fieldset.dataset.networkFilter = '';
  fieldset.append(node(documentRef, 'legend', 'network-filter__legend', 'Filter concepts'));
  const options = [{ id: 'all', label: 'All', count: data.concepts.length }].concat(
    data.categories.map((category) => ({
      id: category.id,
      label: category.label,
      count: data.concepts.filter((concept) => concept.categoryId === category.id).length,
    })),
  );
  const group = node(documentRef, 'div', 'network-filter__options');
  options.forEach((option) => {
    const label = node(documentRef, 'label', 'network-filter__option');
    label.dataset.category = option.id;
    const input = node(documentRef, 'input');
    input.type = 'radio';
    input.name = 'network-category';
    input.value = option.id;
    input.checked = option.id === 'all';
    label.append(input, node(documentRef, 'span', '', option.label), node(documentRef, 'small', '', String(option.count)));
    group.append(label);
  });
  fieldset.append(group);
  return fieldset;
}

export function createNetworkErrorPage(root, message = 'The knowledge network could not be loaded.') {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('knowledge-network-document');
  const main = node(documentRef, 'main', 'network-error');
  main.append(
    createBackLink(documentRef),
    node(documentRef, 'p', 'network-eyebrow', 'NETWORK / UNAVAILABLE'),
    node(documentRef, 'h1', '', 'Knowledge network unavailable'),
    node(documentRef, 'p', '', message),
  );
  root.replaceChildren(main);
  return {
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('knowledge-network-document'); },
    getSnapshot: () => ({ status: 'error' }),
  };
}

export function createNetworkPage(root, { data, windowRef = root.ownerDocument.defaultView }) {
  assertNetworkData(data);
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('knowledge-network-document');
  const media = windowRef.matchMedia?.('(max-width: 720px)');
  let state = createNetworkState(media?.matches ? 'mobile' : 'desktop');
  let renderer = null;

  const skip = node(documentRef, 'a', 'network-skip', 'Skip to knowledge network');
  skip.href = '#knowledge-network-experience';
  const masthead = node(documentRef, 'header', 'network-masthead');
  masthead.append(createBackLink(documentRef), node(documentRef, 'span', 'network-masthead__marker', 'NETWORK / LOCAL'));
  const main = node(documentRef, 'main', 'network-page');
  const hero = node(documentRef, 'header', 'network-hero');
  hero.append(
    node(documentRef, 'p', 'network-eyebrow', data.eyebrow),
    node(documentRef, 'h1', 'network-title', data.title),
    node(documentRef, 'p', 'network-summary', data.summary),
  );
  const filter = createFilter(documentRef, data);
  const experience = node(documentRef, 'section', 'network-experience');
  experience.id = 'knowledge-network-experience';
  experience.tabIndex = -1;
  experience.dataset.networkExperience = '';
  const alternative = node(documentRef, 'ul', 'network-alternative-list');
  alternative.setAttribute('aria-label', 'Concept relationship summary');
  const live = node(documentRef, 'p', 'network-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  main.append(hero, filter, experience, alternative, node(documentRef, 'p', 'network-source-note', 'Original generic learning content. No external runtime data.'), live);
  root.replaceChildren(skip, masthead, main);

  const getState = () => state;

  function announce(action, previous) {
    if (action.type === NETWORK_ACTIONS.FILTER_CATEGORY) {
      const count = selectVisibleConcepts(data, state).length;
      const label = action.categoryId === 'all' ? 'All' : data.categories.find((item) => item.id === action.categoryId)?.label;
      live.textContent = `${label} filter, ${count} concepts.${previous.activeConceptId && !state.activeConceptId ? ' Selection cleared.' : ''}`;
    } else if ([NETWORK_ACTIONS.SELECT_CONCEPT, NETWORK_ACTIONS.TOGGLE_CONCEPT].includes(action.type)) {
      const active = selectActiveConcept(data, state);
      live.textContent = active ? `${active.label} selected, ${active.resourceIds.length} resources.` : 'Concept details collapsed.';
    } else if (action.type === NETWORK_ACTIONS.CLEAR_SELECTION) live.textContent = 'Selection cleared.';
    else if (action.type === NETWORK_ACTIONS.RESET_VIEW) live.textContent = 'View reset.';
  }

  function renderAlternative() {
    alternative.replaceChildren();
    data.concepts.forEach((concept) => {
      const neighbors = data.edges
        .filter((edge) => edge.sourceId === concept.id || edge.targetId === concept.id)
        .map((edge) => edge.sourceId === concept.id ? edge.targetId : edge.sourceId)
        .map((id) => data.concepts.find((item) => item.id === id)?.label)
        .filter(Boolean)
        .join(', ');
      alternative.append(node(documentRef, 'li', '', `${concept.label}: ${neighbors}`));
    });
  }

  function dispatch(action) {
    const previous = state;
    state = reduceNetworkState(state, action, data);
    filter.querySelectorAll('input').forEach((input) => { input.checked = input.value === state.categoryId; });
    renderer?.render();
    announce(action, previous);
  }

  function mountRenderer() {
    renderer?.destroy();
    const listOptions = { documentRef, data, getState, dispatch };
    if (state.viewportMode === 'mobile' || typeof documentRef.createElementNS !== 'function') {
      renderer = createNetworkList(listOptions);
      experience.dataset.networkRenderer = 'list';
    } else {
      try {
        renderer = createNetworkGraph({ ...listOptions, windowRef });
        experience.dataset.networkRenderer = 'graph';
      } catch {
        renderer = createNetworkList(listOptions);
        experience.dataset.networkRenderer = 'list-fallback';
        live.textContent = 'Interactive graph unavailable. Showing the accessible concept list.';
      }
    }
    experience.replaceChildren(renderer.element);
    renderer.render();
  }

  function onFilter(event) {
    if (event.target.matches('input[name="network-category"]')) {
      dispatch({ type: NETWORK_ACTIONS.FILTER_CATEGORY, categoryId: event.target.value });
    }
  }

  function onModeChange(event) {
    dispatch({ type: NETWORK_ACTIONS.SET_VIEWPORT_MODE, viewportMode: event.matches ? 'mobile' : 'desktop' });
    mountRenderer();
  }

  filter.addEventListener('change', onFilter);
  if (media?.addEventListener) media.addEventListener('change', onModeChange);
  else media?.addListener?.(onModeChange);
  renderAlternative();
  mountRenderer();

  return {
    dispatch,
    destroy() {
      renderer?.destroy();
      filter.removeEventListener('change', onFilter);
      if (media?.removeEventListener) media.removeEventListener('change', onModeChange);
      else media?.removeListener?.(onModeChange);
      root.replaceChildren();
      documentRef.body.classList.remove('knowledge-network-document');
    },
    getSnapshot: () => ({ status: 'ready', routeId: data.id, ...state }),
  };
}
