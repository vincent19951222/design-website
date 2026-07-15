import { HISTORY_PAGE_LINKS } from './history-data.js';

const PAGE_CLASSES = Object.freeze({
  'interface-archive-v1': 'history-page--archive-v1',
  'interface-archive-v2': 'history-page--archive-v2',
  'hero-type-playground': 'history-page--hero-playground',
});

function createLink({ label, href, current = false, className = '' }) {
  const link = document.createElement('a');
  link.textContent = label;
  link.href = href;
  link.className = className;
  if (current) link.setAttribute('aria-current', 'page');
  return link;
}

export function renderHistoryUnavailable(root) {
  root.replaceChildren();
  const page = document.createElement('div');
  page.className = 'history-page history-page--unavailable';
  page.dataset.testid = 'history-page';
  const main = document.createElement('main');
  const heading = document.createElement('h1');
  heading.textContent = 'This history page is unavailable.';
  main.append(heading, createLink({ label: 'Back to Works', href: '/#works' }));
  page.append(main);
  root.append(page);
  return page;
}

export function renderHistoryShell({ root, routeId, renderContent }) {
  const pageClass = PAGE_CLASSES[routeId];
  if (!pageClass || typeof renderContent !== 'function') return renderHistoryUnavailable(root);

  root.replaceChildren();
  const page = document.createElement('div');
  page.className = `history-page ${pageClass}`;
  page.dataset.testid = 'history-page';

  const skip = createLink({ label: 'Skip to content', href: '#history-content', className: 'history-skip-link' });
  const header = document.createElement('header');
  header.className = 'history-header';
  const brand = document.createElement('p');
  brand.className = 'history-header__brand';
  brand.textContent = 'Learning Portfolio / History';
  const nav = document.createElement('nav');
  nav.className = 'history-nav';
  nav.dataset.historyNav = '';
  nav.setAttribute('aria-label', 'History pages');
  HISTORY_PAGE_LINKS.forEach((link) => nav.append(createLink({ ...link, current: link.routeId === routeId })));
  const back = createLink({ label: 'Back to Works', href: '/#works', className: 'history-header__back' });
  back.dataset.backToWorks = '';
  header.append(brand, nav, back);

  const main = document.createElement('main');
  main.id = 'history-content';
  main.tabIndex = -1;
  renderContent(main);
  page.append(skip, header, main);
  root.append(page);
  return page;
}
