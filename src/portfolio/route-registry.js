const freezeRoute = (route) => Object.freeze({
  ...route,
  dataModule: route.dataModule ?? null,
  viewportBehavior: route.viewportBehavior ?? 'responsive desktop and mobile',
  primaryInteractions: Object.freeze([...(route.primaryInteractions ?? [])]),
  requiredAssets: Object.freeze([...(route.requiredAssets ?? ['generic mock content'])]),
  referenceScreenshots: Object.freeze([...(route.referenceScreenshots ?? [
    `${route.id}-desktop-1440x900.png`,
    `${route.id}-mobile-390x844.png`,
  ])]),
  implementationStatus: route.implementationStatus ?? 'not-started',
  visualStatus: route.visualStatus ?? 'no-baseline',
});

export const PORTFOLIO_INVENTORY_META = Object.freeze({
  capturedAt: '2026-07-14',
  sourceUrl: 'https://hiesther.me/',
  sourceStatus: 'captured',
  notes: 'Public routes re-audited at 1440x900 and 390x844 from Home desktop entries, OS Canvas, folder windows, and Works; all 17 internal routes returned HTTP 200.',
});

export const PORTFOLIO_ROUTES = Object.freeze([
  freezeRoute({ id: 'domain-basics', sourceRoute: '/tutorials/域名教程/', sourceEntry: 'Home desktop', localRoute: '/tutorials/domain-basics/', pageType: 'article', title: 'Domain Basics', summary: 'A practical domain setup guide.', dataModule: 'domain-basics', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'learning-system', sourceRoute: '/tutorials/人生系统/', sourceEntry: 'Home desktop', localRoute: '/dashboards/learning-system/', pageType: 'dashboard', title: 'Learning System', summary: 'A personal learning system dashboard.', dataModule: 'learning-system', primaryInteractions: ['system views', 'guided workflow'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'deployment-notes', sourceRoute: '/tutorials/部署教程/', sourceEntry: 'Home desktop', localRoute: '/tutorials/deployment-notes/', pageType: 'article', title: 'Deployment Notes', summary: 'A compact deployment workflow.', dataModule: 'deployment-notes', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'live-sharing-notes', sourceRoute: '/tutorials/直播分享/', sourceEntry: 'Home desktop', localRoute: '/tutorials/live-sharing-notes/', pageType: 'article', title: 'Live Sharing Notes', summary: 'A repeatable live sharing process.', dataModule: 'live-sharing-notes', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'creator-workflow-notes', sourceRoute: '/tutorials/cola+ob自媒体分享/', sourceEntry: 'Home desktop', localRoute: '/tutorials/creator-workflow-notes/', pageType: 'article', title: 'Creator Workflow Notes', summary: 'A structured publishing workflow.', dataModule: 'creator-workflow-notes', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'knowledge-library-network', sourceRoute: '/tutorials/09-心理学书库知识网络.html', sourceEntry: 'Home desktop / Works', localRoute: '/knowledge-library-network.html', pageType: 'network', title: 'Knowledge Library Network', summary: 'A connected map of learning references.', dataModule: 'knowledge-library-network', primaryInteractions: ['node selection', 'category filter', 'basic pan'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'local-tool-builder', sourceRoute: '/tutorials/Build-Your-Own-Tool/', sourceEntry: 'Home desktop / Works', localRoute: '/tools/local-tool-builder/', pageType: 'dashboard', title: 'Local Tool Builder', summary: 'A guided tool-building workspace.', dataModule: 'local-tool-builder', primaryInteractions: ['tabs', 'filters', 'expand panels'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'personal-learning-dashboard', sourceRoute: '/tutorials/personal-dashboard/', sourceEntry: 'Home desktop / Works', localRoute: '/dashboards/personal-learning/', pageType: 'dashboard', title: 'Personal Learning Dashboard', summary: 'A dashboard for projects and reflections.', dataModule: 'personal-learning-dashboard', primaryInteractions: ['tabs', 'filters', 'view switch'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'architecture-to-ai', sourceRoute: '/tutorials/arch-to-ai/', sourceEntry: 'Home desktop', localRoute: '/tutorials/architecture-to-ai/', pageType: 'article', title: 'Architecture to AI', summary: 'A visual workflow from spatial ideas to AI studies.', dataModule: 'architecture-to-ai', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'learning-design-system', sourceRoute: '/tutorials/esther-design-system/', sourceEntry: 'Home Design Skill folder / Works', localRoute: '/design-system/', pageType: 'design-showcase', title: 'Learning Design System', summary: 'Tokens and components for learning interfaces.', dataModule: 'learning-design-system', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'readme-cards', sourceRoute: '/tutorials/esther-design-system/demo-readme-cards.html', sourceEntry: 'Home Design Skill folder', localRoute: '/design-system/readme-cards.html', pageType: 'design-showcase', title: 'ReadMe Cards', summary: 'A set of readable project cards.', dataModule: 'readme-cards', primaryInteractions: ['category switch', 'state preview'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'design-skill-story', sourceRoute: '/tutorials/esther-design-system/design-skill-story.html', sourceEntry: 'Home Design Skill folder', localRoute: '/design-system/design-skill-story.html', pageType: 'design-showcase', title: 'Design Skill Story', summary: 'A visual story of a reusable design skill.', dataModule:'design-skill-story', implementationStatus:'implemented', visualStatus:'matched' }),
  freezeRoute({ id: 'components-preview', sourceRoute: '/tutorials/esther-design-system/components-preview.html', sourceEntry: 'Home Design Skill folder', localRoute: '/design-system/components-preview.html', pageType: 'design-showcase', title: 'Components Preview', summary: 'Interactive component states and sizes.', dataModule: 'components-preview', primaryInteractions: ['component category', 'theme switch', 'size switch'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'interface-archive-v1', sourceRoute: '/website-ver1.html', sourceEntry: 'Home website history folder', localRoute: '/interface-archive-v1.html', pageType: 'history', title: 'Interface Archive V1', summary: 'An early interface direction.', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'interface-archive-v2', sourceRoute: '/website-ver2.html', sourceEntry: 'Home website history folder', localRoute: '/interface-archive-v2.html', pageType: 'history', title: 'Interface Archive V2', summary: 'A later interface direction.', implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'hero-type-playground', sourceRoute: '/hero-playground.html', sourceEntry: 'Home website history folder', localRoute: '/hero-type-playground.html', pageType: 'history', title: 'Hero Type Playground', summary: 'A focused typography experiment.', primaryInteractions: ['variant switch'], implementationStatus: 'implemented', visualStatus: 'matched' }),
  freezeRoute({ id: 'infinite-canvas', sourceRoute: '/infinite-canvas.html', sourceEntry: 'OS Canvas / Home system navigation', localRoute: '/infinite-canvas.html', pageType: 'canvas', title: 'Infinite Canvas Lab', summary: 'A local spatial learning canvas.', primaryInteractions: ['pan', 'zoom', 'cards', 'connections'], implementationStatus: 'implemented', visualStatus: 'matched' }),
]);

const ROUTES_BY_ID = new Map(PORTFOLIO_ROUTES.map((route) => [route.id, route]));

export function getPortfolioRoute(id) {
  return ROUTES_BY_ID.get(id) ?? null;
}
