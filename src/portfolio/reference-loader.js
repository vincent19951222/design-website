import { normalizeContentBlock } from '../content/content-blocks.js';

const text = (value) => (
  typeof value === 'string' && value.trim() !== '' ? value : null
);
const imageSrc = (value) => typeof value === 'string' && (
  value.startsWith('/assets/') || value.startsWith('/reference-local/assets/')
);

export function shouldLoadReference({ isDevelopment, search }) {
  return Boolean(isDevelopment) && new URLSearchParams(search).get('reference') === '1';
}

function sanitizeCover(value) {
  if (!value || !imageSrc(value.src) || typeof value.alt !== 'string') return null;
  return { src: value.src, alt: value.alt, caption: text(value.caption) ?? '' };
}

function sanitizeSections(value) {
  if (!Array.isArray(value)) return null;
  const sections = [];
  const ids = new Set();
  for (const section of value) {
    if (
      !section
      || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.id ?? '')
      || ids.has(section.id)
      || text(section.title) === null
    ) return null;
    const blocks = Array.isArray(section.blocks)
      ? section.blocks.map(normalizeContentBlock).filter(Boolean)
      : [];
    ids.add(section.id);
    sections.push({ id: section.id, title: section.title, blocks });
  }
  return sections.length ? sections : null;
}

export function sanitizeReferenceOverride(routeId, value) {
  if (!routeId || !value || typeof value !== 'object' || Array.isArray(value)) return null;
  const result = {};
  for (const field of ['eyebrow', 'title', 'summary']) {
    if (!(field in value)) continue;
    const safe = text(value[field]);
    if (safe === null) return null;
    result[field] = safe;
  }
  if ('cover' in value) {
    const cover = sanitizeCover(value.cover);
    if (!cover) return null;
    result.cover = cover;
  }
  if ('sections' in value) {
    const sections = sanitizeSections(value.sections);
    if (!sections) return null;
    result.sections = sections;
  }
  return Object.keys(result).length ? result : null;
}

export async function loadReferencePage({
  routeId,
  basePage,
  isDevelopment,
  search,
  fetchImpl = fetch,
}) {
  if (!shouldLoadReference({ isDevelopment, search })) return basePage;
  try {
    const response = await fetchImpl('/reference-local/portfolio.json');
    if (!response.ok) return basePage;
    const payload = await response.json();
    const override = sanitizeReferenceOverride(routeId, payload?.pages?.[routeId]);
    return override ? { ...basePage, ...override } : basePage;
  } catch {
    return basePage;
  }
}
