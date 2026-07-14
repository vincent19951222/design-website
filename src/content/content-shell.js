import { renderContentBlocks } from './content-blocks.js';
import { getArticleNavigation } from './content-navigation.js';

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function navItem(documentRef, descriptor, direction) {
  if (!descriptor) {
    const boundary = node(documentRef, 'span', `content-pagination__item content-pagination__item--${direction}`, direction === 'previous' ? 'Start of series' : 'End of series');
    boundary.dataset[`article${direction[0].toUpperCase()}${direction.slice(1)}`] = '';
    return boundary;
  }
  const item = descriptor.href
    ? node(documentRef, 'a', `content-pagination__item content-pagination__item--${direction}`)
    : node(documentRef, 'span', `content-pagination__item content-pagination__item--${direction} is-disabled`);
  item.dataset[`article${direction[0].toUpperCase()}${direction.slice(1)}`] = '';
  if (descriptor.href) item.href = descriptor.href;
  else item.setAttribute('aria-disabled', 'true');
  item.append(
    node(documentRef, 'span', 'content-pagination__label', direction === 'previous' ? 'Previous' : 'Next'),
    node(documentRef, 'strong', '', descriptor.title),
  );
  return item;
}

function createToc(documentRef, sections) {
  const details = node(documentRef, 'details', 'content-toc');
  details.dataset.contentToc = '';
  const summary = node(documentRef, 'summary', 'content-toc__summary', 'On this page');
  const nav = node(documentRef, 'nav', 'content-toc__nav');
  nav.setAttribute('aria-label', 'Article sections');
  const list = node(documentRef, 'ol');
  const links = new Map();
  sections.forEach((section) => {
    const entry = node(documentRef, 'li');
    const link = node(documentRef, 'a', '', section.title);
    link.href = `#${section.id}`;
    link.dataset.tocLink = section.id;
    links.set(section.id, link);
    entry.append(link);
    list.append(entry);
  });
  nav.append(list);
  details.append(summary, nav);
  return { details, links };
}

export function createContentErrorPage(root, message = 'This article is unavailable.') {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('content-document');
  const main = node(documentRef, 'main', 'content-error');
  const back = node(documentRef, 'a', 'content-masthead__back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  main.append(back, node(documentRef, 'p', 'content-eyebrow', 'CONTENT / UNAVAILABLE'), node(documentRef, 'h1', '', 'Article unavailable'), node(documentRef, 'p', '', message));
  root.replaceChildren(main);
  return {
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('content-document'); },
    getSnapshot: () => ({ status: 'error' }),
  };
}

export function createContentPage(root, { page, routes }) {
  const documentRef = root.ownerDocument;
  documentRef.body.classList.add('content-document');
  const skip = node(documentRef, 'a', 'content-skip', 'Skip to article');
  skip.href = '#article-content';
  const masthead = node(documentRef, 'header', 'content-masthead');
  const back = node(documentRef, 'a', 'content-masthead__back', '← Back to Works');
  back.href = '/#works';
  back.dataset.backToWorks = '';
  masthead.append(back, node(documentRef, 'span', 'content-masthead__marker', 'ARTICLE / LOCAL'));

  const article = node(documentRef, 'article', 'content-article');
  article.dataset.testid = 'content-page';
  const header = node(documentRef, 'header', 'content-header');
  header.append(node(documentRef, 'p', 'content-eyebrow', page.eyebrow), node(documentRef, 'h1', 'content-title', page.title), node(documentRef, 'p', 'content-summary', page.summary));
  const cover = node(documentRef, 'figure', 'content-cover');
  const coverImage = node(documentRef, 'img');
  coverImage.src = page.cover.src;
  coverImage.alt = page.cover.alt;
  coverImage.addEventListener('error', () => {
    coverImage.replaceWith(node(documentRef, 'span', 'content-image-fallback', 'Image unavailable'));
  }, { once: true });
  cover.append(coverImage);
  if (page.cover.caption) cover.append(node(documentRef, 'figcaption', '', page.cover.caption));
  header.append(cover);

  const layout = node(documentRef, 'div', 'content-layout');
  const { details: toc, links: tocLinks } = createToc(documentRef, page.sections);
  const body = node(documentRef, 'div', 'content-body');
  body.id = 'article-content';
  body.tabIndex = -1;
  const sectionElements = new Map();
  page.sections.forEach((section) => {
    const element = node(documentRef, 'section', 'content-section');
    element.id = section.id;
    element.dataset.contentSection = section.id;
    element.append(node(documentRef, 'h2', '', section.title), renderContentBlocks(documentRef, section.blocks));
    sectionElements.set(section.id, element);
    body.append(element);
  });
  layout.append(toc, body);

  const navigation = getArticleNavigation(page, routes);
  const footer = node(documentRef, 'footer', 'content-pagination');
  footer.append(navItem(documentRef, navigation.previous, 'previous'), navItem(documentRef, navigation.next, 'next'));

  const dialog = node(documentRef, 'dialog', 'content-viewer');
  dialog.dataset.contentViewer = '';
  dialog.setAttribute('aria-label', 'Image preview');
  const close = node(documentRef, 'button', 'content-viewer__close', 'Close');
  close.type = 'button';
  close.dataset.closeViewer = '';
  const dialogImage = node(documentRef, 'img');
  const dialogCaption = node(documentRef, 'p', 'content-viewer__caption');
  dialog.append(close, dialogImage, dialogCaption);
  const live = node(documentRef, 'p', 'content-live');
  live.setAttribute('aria-live', 'polite');
  live.setAttribute('aria-atomic', 'true');

  article.append(header, layout, footer);
  root.replaceChildren(skip, masthead, article, dialog, live);
  return {
    refs: { toc, tocLinks, sectionElements, dialog, dialogImage, dialogCaption, live },
    destroy() { root.replaceChildren(); documentRef.body.classList.remove('content-document'); },
    getSnapshot: () => ({ status: 'ready', routeId: page.routeId, sectionCount: page.sections.length }),
  };
}
