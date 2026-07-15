export const GROUP_NAV = Object.freeze([
  Object.freeze({ routeId: 'learning-design-system', label: 'Overview', href: '/design-system/' }),
  Object.freeze({ routeId: 'components-preview', label: 'Components', href: '/design-system/components-preview.html' }),
  Object.freeze({ routeId: 'readme-cards', label: 'ReadMe Cards', href: '/design-system/readme-cards.html' }),
  Object.freeze({ routeId: 'design-skill-story', label: 'Design Story', href: '/design-system/design-skill-story.html' }),
]);
import { DESIGN_TOKENS } from '../design-tokens.js';
export const principles = Object.freeze(['Readable first', 'Warm, not noisy', 'State is visible', 'Responsive by composition']);
export const initialState = Object.freeze({});
export const page = Object.freeze({ routeId: 'learning-design-system', eyebrow: 'LEARNING DESIGN SYSTEM', title: 'Learning Design System', summary: 'A small field guide for turning observed interface patterns into reusable learning tools.', cover: '/assets/learning-placeholders/design-system-map.svg', groupNav: GROUP_NAV, principles, initialState });
export function reducer(state) { return state; }
function element(documentRef, tag, className, text) { const node = documentRef.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; return node; }
export function renderContent(root, { documentRef }) {
  root.className = 'showcase-content design-system-home';
  const principlesSection = element(documentRef, 'section', 'home-principles');
  principles.forEach((title, index) => { const article = element(documentRef, 'article', 'home-principle'); article.dataset.designPrinciple = ''; article.append(element(documentRef, 'span', 'home-principle__number', `0${index + 1}`), element(documentRef, 'h2', '', title), element(documentRef, 'p', '', 'A clear rule that stays useful when the layout changes.')); principlesSection.append(article); });
  const tokens = element(documentRef, 'section', 'home-tokens'); tokens.append(element(documentRef, 'p', 'showcase-eyebrow', 'TOKENS / VISIBLE RULES'), element(documentRef, 'h2', '', 'A palette you can inspect'));
  const swatches = element(documentRef, 'div', 'home-token-grid'); Object.entries(DESIGN_TOKENS.colors).forEach(([name, value]) => { const item = element(documentRef, 'article', 'home-token'); item.dataset.tokenSwatch = name; item.style.setProperty('--token-color', value); item.append(element(documentRef, 'span', 'home-token__color'), element(documentRef, 'strong', '', name), element(documentRef, 'code', '', value)); swatches.append(item); }); tokens.append(swatches);
  const types = element(documentRef, 'div', 'home-type-grid'); Object.entries(DESIGN_TOKENS.type).forEach(([name, value]) => { const item = element(documentRef, 'article', `home-type home-type--${name}`); item.dataset.typeSpecimen = name; item.append(element(documentRef, 'small', '', name), element(documentRef, 'p', '', value)); types.append(item); }); tokens.append(types, element(documentRef, 'p', 'home-scale', `Spacing · ${DESIGN_TOKENS.spacing.join(' / ')}`), element(documentRef, 'p', 'home-scale', `Radius · ${DESIGN_TOKENS.radii.join(' / ')}`));
  const anatomy = element(documentRef, 'section', 'home-anatomy'); anatomy.append(element(documentRef, 'div', '', 'eyebrow / title / summary / state / action'), element(documentRef, 'article', 'home-anatomy__sample')); anatomy.lastChild.append(element(documentRef, 'small', '', 'PRACTICE'), element(documentRef, 'h2', '', 'One clear learning move'), element(documentRef, 'p', '', 'Explain the state, then offer one action.'), element(documentRef, 'button', '', 'Try the pattern'));
  const demos = element(documentRef, 'section', 'home-demos'); [['components-preview','Components Preview','Compare controls and states.','/design-system/components-preview.html'],['readme-cards','ReadMe Cards','Browse readable project summaries.','/design-system/readme-cards.html'],['design-skill-story','Design Skill Story','Follow the process from evidence to verification.','/design-system/design-skill-story.html']].forEach(([id,title,summary,href]) => { const item = element(documentRef, 'a', 'home-demo'); item.dataset.demoLink = id; item.href = href; item.append(element(documentRef, 'span', '', title), element(documentRef, 'small', '', summary), element(documentRef, 'b', '', 'Open →')); demos.append(item); });
  const verification = element(documentRef, 'section', 'home-verification', 'Verified in behavior, layout, and focus states.'); root.append(principlesSection, tokens, anatomy, demos, verification); return () => {};
}
