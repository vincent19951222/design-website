import { PORTFOLIO_ROUTES } from '../portfolio/route-registry.js';
import {
  WORKFLOW_COLUMNS,
  WORKS_DIMENSIONS,
  resolveWorksItem,
} from './works-data.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderWorkItem(documentRef, definition, routes) {
  const item = resolveWorksItem(definition, routes);
  const element = item.interactive
    ? node(documentRef, 'a', 'work-item')
    : node(documentRef, 'div', 'work-item work-item--placeholder');
  element.dataset.workItem = item.id;
  element.dataset.workItemKind = item.kind;
  if (item.interactive) {
    element.href = item.href;
    if (item.target) element.target = item.target;
    if (item.rel) element.rel = item.rel;
  }
  const icon = node(documentRef, 'span', 'work-item__icon', item.icon);
  icon.setAttribute('aria-hidden', 'true');
  const title = node(documentRef, 'span', 'work-item__title', item.title);
  element.append(icon, title);
  if (item.kind === 'external') {
    element.append(node(documentRef, 'span', 'work-item__status', 'External ↗'));
  } else if (!item.interactive) {
    element.append(node(documentRef, 'span', 'work-item__status', item.statusLabel ?? '整理中'));
  } else {
    const arrow = node(documentRef, 'span', 'work-item__status', 'Open →');
    arrow.setAttribute('aria-hidden', 'true');
    element.append(arrow);
  }
  return element;
}

function renderDimension(documentRef, definition, routes) {
  const article = node(documentRef, 'article', 'works-dimension');
  article.dataset.worksDimension = definition.id;
  const header = node(documentRef, 'header', 'works-dimension__header');
  const number = node(documentRef, 'span', 'works-dimension__number', definition.number);
  const status = node(documentRef, 'span', 'works-dimension__status', definition.status);
  const title = node(documentRef, 'h2', 'works-dimension__title', definition.title);
  const description = node(documentRef, 'p', 'works-dimension__description', definition.description);
  header.append(number, status, title, description);
  const list = node(documentRef, 'div', 'works-dimension__items');
  definition.items.forEach((workItem) => list.append(renderWorkItem(documentRef, workItem, routes)));
  article.append(header, list);
  return article;
}

export function createWorksPage(root, {
  mode = 'embedded',
  workflow = WORKFLOW_COLUMNS,
  dimensions = WORKS_DIMENSIONS,
  routes = PORTFOLIO_ROUTES,
} = {}) {
  const documentRef = root.ownerDocument;
  const documentClassTarget = mode === 'standalone' ? documentRef.body : root;
  documentClassTarget.classList.add('works-document');
  const fragment = documentRef.createDocumentFragment();
  const page = node(documentRef, 'main', 'works-page');
  page.dataset.testid = 'works-page';
  page.id = 'portfolio-content';

  const skip = node(documentRef, 'a', 'works-skip', 'Skip to portfolio content');
  skip.href = '#portfolio-content';
  const masthead = node(documentRef, 'header', 'works-masthead');
  const homeLink = node(documentRef, 'a', 'works-masthead__home', '← Learning OS');
  homeLink.href = '/';
  const marker = node(documentRef, 'span', 'works-masthead__marker', 'PORTFOLIO / LOCAL');
  masthead.append(homeLink, marker);

  const hero = node(documentRef, 'section', 'workflow-screen');
  hero.setAttribute('aria-labelledby', 'works-title');
  const eyebrow = node(documentRef, 'p', 'workflow-screen__eyebrow', 'LEARNING PRACTICE / 04');
  const heading = node(documentRef, 'h1', 'workflow-screen__title', 'Make, observe, and learn in public.');
  heading.id = 'works-title';
  const subtitle = node(documentRef, 'p', 'workflow-screen__subtitle', 'A local portfolio of learning systems, interactive tools, visual experiments, and practical notes.');
  const workflowGrid = node(documentRef, 'div', 'workflow-grid');
  workflow.forEach((column) => {
    const section = node(documentRef, 'section', 'workflow-column');
    section.dataset.workflowColumn = column.label.toLowerCase();
    section.append(
      node(documentRef, 'p', 'workflow-column__label', column.label),
      node(documentRef, 'span', 'workflow-column__rule', ''),
      node(documentRef, 'h2', 'workflow-column__title', column.title),
      node(documentRef, 'p', 'workflow-column__description', column.description),
    );
    workflowGrid.append(section);
  });
  hero.append(eyebrow, heading, subtitle, workflowGrid);

  const introduction = node(documentRef, 'section', 'works-introduction');
  introduction.append(
    node(documentRef, 'p', 'works-section-label', 'SELECTED LEARNING WORKS'),
    node(documentRef, 'h2', 'works-introduction__title', 'Four dimensions of practice'),
    node(documentRef, 'p', 'works-introduction__description', 'Projects are grouped by the kind of learning they make possible, not by artificial popularity metrics.'),
  );
  const grid = node(documentRef, 'section', 'works-grid');
  grid.setAttribute('aria-label', 'Portfolio dimensions');
  dimensions.forEach((entry) => grid.append(renderDimension(documentRef, entry, routes)));

  page.append(masthead, hero, introduction, grid);
  fragment.append(skip, page);
  root.replaceChildren(fragment);

  const onHomeClick = (event) => {
    if (mode !== 'embedded') return;
    event.preventDefault();
    homeLink.dispatchEvent(new CustomEvent('site:navigation-intent', {
      bubbles: true,
      detail: { route: 'home' },
    }));
  };
  homeLink.addEventListener('click', onHomeClick);

  return {
    destroy() {
      homeLink.removeEventListener('click', onHomeClick);
      root.replaceChildren();
      documentClassTarget.classList.remove('works-document');
    },
    getSnapshot() {
      return {
        mode,
        workflowCount: workflow.length,
        dimensionCount: dimensions.length,
        itemCount: dimensions.reduce((total, dimension) => total + dimension.items.length, 0),
        interactiveCount: root.querySelectorAll('a[data-work-item]').length,
        placeholderCount: root.querySelectorAll('[data-work-item-kind="placeholder"]').length,
      };
    },
  };
}
