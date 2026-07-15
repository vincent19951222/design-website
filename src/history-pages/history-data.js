const freezeList = (items) => Object.freeze(items.map((item) => Object.freeze({ ...item })));

export const HISTORY_PAGE_LINKS = freezeList([
  { routeId: 'interface-archive-v1', label: 'Archive 01', href: '/interface-archive-v1.html' },
  { routeId: 'interface-archive-v2', label: 'Archive 02', href: '/interface-archive-v2.html' },
  { routeId: 'hero-type-playground', label: 'Hero Lab', href: '/hero-type-playground.html' },
]);

export const HISTORY_ROUTE_IDS = Object.freeze(HISTORY_PAGE_LINKS.map(({ routeId }) => routeId));

export const HERO_VARIANTS = freezeList([
  {
    id: 'editorial',
    label: 'Editorial',
    eyebrow: 'FIELD NOTE 01',
    title: 'Make the idea readable.',
    note: 'A serif-led opening with a handwritten aside.',
    anatomy: 'Serif headline · offset note · warm paper field',
  },
  {
    id: 'index',
    label: 'Index',
    eyebrow: 'STUDY / 02',
    title: 'Observe. Build. Reflect.',
    note: 'A structured index with code-like metadata.',
    anatomy: 'Numbered grid · code labels · aligned baseline',
  },
  {
    id: 'signal',
    label: 'Signal',
    eyebrow: 'NOW TRANSMITTING',
    title: 'Learning leaves a signal.',
    note: 'A high-contrast typographic broadcast.',
    anatomy: 'Dark field · broadcast line · concentrated contrast',
  },
  {
    id: 'quiet',
    label: 'Quiet',
    eyebrow: 'A SMALL PRACTICE',
    title: 'Leave room for the next thought.',
    note: 'A minimal composition led by whitespace.',
    anatomy: 'Open field · restrained scale · quiet annotation',
  },
]);

const linksByRoute = new Map(HISTORY_PAGE_LINKS.map((link) => [link.routeId, link]));
const variantsById = new Map(HERO_VARIANTS.map((variant) => [variant.id, variant]));

export function getHistoryPageLink(routeId) {
  return linksByRoute.get(routeId) ?? null;
}

export function resolveHeroVariant(variantId) {
  return variantsById.get(variantId) ?? HERO_VARIANTS[0];
}
