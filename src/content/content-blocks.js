const APPROVED_TYPES = new Set([
  'paragraph', 'heading', 'image', 'code', 'quote',
  'callout', 'steps', 'gallery', 'link-list', 'demo',
]);
const string = (value) => (typeof value === 'string' ? value : '');
const internalHref = (value) => typeof value === 'string' && (
  (value.startsWith('/') && !value.startsWith('//')) || value.startsWith('#')
);
const externalHref = (value) => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};
const imageSrc = (value) => typeof value === 'string' && (
  value.startsWith('/assets/') || value.startsWith('/reference-local/assets/')
);

function normalizeImage(item) {
  if (!item || !imageSrc(item.src) || typeof item.alt !== 'string') return null;
  return { type: 'image', src: item.src, alt: item.alt, caption: string(item.caption) };
}

function normalizeLink(item) {
  if (!item || typeof item.title !== 'string') return null;
  if (item.kind === 'internal' && internalHref(item.href)) {
    return { title: item.title, description: string(item.description), href: item.href, kind: 'internal' };
  }
  if (item.kind === 'external' && externalHref(item.href)) {
    return { title: item.title, description: string(item.description), href: item.href, kind: 'external' };
  }
  return null;
}

export function normalizeContentBlock(block) {
  if (!block || !APPROVED_TYPES.has(block.type)) return null;
  switch (block.type) {
    case 'paragraph':
      return typeof block.text === 'string' ? { type: 'paragraph', text: block.text } : null;
    case 'heading':
      return typeof block.text === 'string'
        ? { type: 'heading', text: block.text, level: block.level === 4 ? 4 : 3 }
        : null;
    case 'image':
      return normalizeImage(block);
    case 'code':
      return typeof block.code === 'string'
        ? { type: 'code', language: string(block.language), code: block.code, label: string(block.label) }
        : null;
    case 'quote':
      return typeof block.text === 'string'
        ? { type: 'quote', text: block.text, cite: string(block.cite) }
        : null;
    case 'callout':
      return typeof block.text === 'string'
        ? { type: 'callout', tone: ['tip', 'note', 'warning'].includes(block.tone) ? block.tone : 'note', title: string(block.title), text: block.text }
        : null;
    case 'steps': {
      const items = Array.isArray(block.items)
        ? block.items.filter((item) => typeof item?.title === 'string' && typeof item?.text === 'string')
          .map((item) => ({ title: item.title, text: item.text }))
        : [];
      return items.length ? { type: 'steps', items } : null;
    }
    case 'gallery': {
      const items = Array.isArray(block.items) ? block.items.map(normalizeImage).filter(Boolean) : [];
      return items.length ? { type: 'gallery', items } : null;
    }
    case 'link-list': {
      const items = Array.isArray(block.items) ? block.items.map(normalizeLink).filter(Boolean) : [];
      return items.length ? { type: 'link-list', items } : null;
    }
    case 'demo':
      return typeof block.title === 'string' && typeof block.description === 'string' && internalHref(block.href)
        ? { type: 'demo', title: block.title, description: block.description, href: block.href }
        : null;
    default:
      return null;
  }
}

function node(documentRef, tag, className, text) {
  const element = documentRef.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function imageButton(documentRef, image) {
  const button = node(documentRef, 'button', 'content-image-button');
  button.type = 'button';
  button.dataset.contentImage = image.src;
  button.dataset.contentImageAlt = image.alt;
  button.dataset.contentImageCaption = image.caption;
  const img = node(documentRef, 'img', 'content-image');
  img.src = image.src;
  img.alt = image.alt;
  img.loading = 'lazy';
  img.addEventListener('error', () => {
    button.disabled = true;
    button.dataset.imageMissing = '';
    button.replaceChildren(node(documentRef, 'span', 'content-image-fallback', 'Image unavailable'));
  }, { once: true });
  button.append(img);
  return button;
}

export function renderContentBlock(documentRef, source) {
  const block = normalizeContentBlock(source);
  if (!block) {
    const fallback = node(documentRef, 'p', 'content-block content-block--unavailable', 'Content block unavailable.');
    fallback.dataset.contentBlock = 'unavailable';
    return fallback;
  }
  const wrapper = node(documentRef, 'div', `content-block content-block--${block.type}`);
  wrapper.dataset.contentBlock = block.type;
  if (block.type === 'paragraph') wrapper.append(node(documentRef, 'p', '', block.text));
  if (block.type === 'heading') wrapper.append(node(documentRef, `h${block.level}`, '', block.text));
  if (block.type === 'image') {
    const figure = node(documentRef, 'figure');
    figure.append(imageButton(documentRef, block));
    if (block.caption) figure.append(node(documentRef, 'figcaption', '', block.caption));
    wrapper.append(figure);
  }
  if (block.type === 'code') {
    const header = node(documentRef, 'div', 'content-code__header');
    header.append(node(documentRef, 'span', '', block.label || block.language || 'Code'));
    const copy = node(documentRef, 'button', 'content-code__copy', 'Copy');
    copy.type = 'button';
    copy.dataset.copyCode = '';
    header.append(copy);
    const pre = node(documentRef, 'pre');
    const code = node(documentRef, 'code', '', block.code);
    code.dataset.codeValue = '';
    if (block.language) code.dataset.language = block.language;
    pre.append(code);
    wrapper.append(header, pre);
  }
  if (block.type === 'quote') {
    const quote = node(documentRef, 'blockquote');
    quote.append(node(documentRef, 'p', '', block.text));
    if (block.cite) quote.append(node(documentRef, 'cite', '', block.cite));
    wrapper.append(quote);
  }
  if (block.type === 'callout') {
    wrapper.dataset.tone = block.tone;
    if (block.title) wrapper.append(node(documentRef, 'strong', '', block.title));
    wrapper.append(node(documentRef, 'p', '', block.text));
  }
  if (block.type === 'steps') {
    const list = node(documentRef, 'ol', 'content-steps');
    block.items.forEach((item) => {
      const entry = node(documentRef, 'li');
      entry.append(node(documentRef, 'strong', '', item.title), node(documentRef, 'p', '', item.text));
      list.append(entry);
    });
    wrapper.append(list);
  }
  if (block.type === 'gallery') {
    const gallery = node(documentRef, 'div', 'content-gallery');
    block.items.forEach((item) => {
      const figure = node(documentRef, 'figure');
      figure.append(imageButton(documentRef, item));
      if (item.caption) figure.append(node(documentRef, 'figcaption', '', item.caption));
      gallery.append(figure);
    });
    wrapper.append(gallery);
  }
  if (block.type === 'link-list') {
    const list = node(documentRef, 'ul', 'content-link-list');
    block.items.forEach((item) => {
      const entry = node(documentRef, 'li');
      const link = node(documentRef, 'a', '', item.title);
      link.href = item.href;
      if (item.kind === 'external') {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.append(documentRef.createTextNode(' ↗'));
      }
      entry.append(link);
      if (item.description) entry.append(node(documentRef, 'p', '', item.description));
      list.append(entry);
    });
    wrapper.append(list);
  }
  if (block.type === 'demo') {
    wrapper.append(node(documentRef, 'h3', '', block.title), node(documentRef, 'p', '', block.description));
    const link = node(documentRef, 'a', 'content-demo__link', 'Open local demo →');
    link.href = block.href;
    wrapper.append(link);
  }
  return wrapper;
}

export function renderContentBlocks(documentRef, blocks) {
  const fragment = documentRef.createDocumentFragment();
  blocks.forEach((block) => fragment.append(renderContentBlock(documentRef, block)));
  return fragment;
}
