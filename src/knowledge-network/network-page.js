import { assertNetworkData } from './network-data.js';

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

export function createNetworkPage(root, { data }) {
  assertNetworkData(data);
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('knowledge-network-document');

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
  experience.setAttribute('aria-label', 'Knowledge network experience');
  const live = node(documentRef, 'p', 'network-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');
  main.append(hero, filter, experience, node(documentRef, 'p', 'network-source-note', 'Original generic learning content. No external runtime data.'), live);
  root.replaceChildren(skip, masthead, main);

  return {
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('knowledge-network-document'); },
    getSnapshot: () => ({ status: 'shell', routeId: data.id }),
  };
}
