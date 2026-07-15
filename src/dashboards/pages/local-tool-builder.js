import { bindTabKeyboard } from '../dashboard-interactions.js';
import {
  dashboardNode,
  renderAccordionButton,
  renderFilterGroup,
  renderTabs,
} from '../dashboard-controls.js';
import { selectSingleFilter, toggleExclusivePanel } from '../dashboard-state.js';

const TABS = Object.freeze([
  Object.freeze({ id: 'explore', label: 'Explore' }),
  Object.freeze({ id: 'configure', label: 'Configure' }),
  Object.freeze({ id: 'preview', label: 'Preview' }),
]);
const CATEGORIES = Object.freeze([
  Object.freeze({ id: 'all', label: 'All' }),
  Object.freeze({ id: 'writing', label: 'Writing' }),
  Object.freeze({ id: 'research', label: 'Research' }),
  Object.freeze({ id: 'planning', label: 'Planning' }),
]);
const TOOLS = Object.freeze([
  Object.freeze({ id: 'brief-builder', title: 'Brief Builder', category: 'writing', summary: 'Shape one outcome and the constraints around it.', inputs: 'Audience, outcome, constraints', output: 'Reviewable one-page brief', bestFor: 'Starting a focused learning artifact' }),
  Object.freeze({ id: 'reading-synthesizer', title: 'Reading Synthesizer', category: 'research', summary: 'Turn several reading notes into one comparison.', inputs: 'Claims, evidence, open questions', output: 'Comparison and next reading path', bestFor: 'Connecting references without writing a summary pile' }),
  Object.freeze({ id: 'decision-log', title: 'Decision Log', category: 'planning', summary: 'Record a choice, evidence, tradeoff, and revisit date.', inputs: 'Decision, options, evidence', output: 'Compact decision record', bestFor: 'Making reversible project choices visible' }),
  Object.freeze({ id: 'practice-planner', title: 'Practice Planner', category: 'planning', summary: 'Convert a broad goal into repeatable small sessions.', inputs: 'Skill, constraint, feedback signal', output: 'Four-session practice sequence', bestFor: 'Moving from reading to deliberate practice' }),
]);

const PREVIEWS = Object.freeze({
  'brief-builder': Object.freeze({
    compact: Object.freeze(['Name the user and outcome.', 'List three constraints.', 'Write the first review question.']),
    guided: Object.freeze(['Name the user.', 'Describe the outcome.', 'List three constraints.', 'Add one concrete example.', 'Write the first review question.']),
  }),
  'reading-synthesizer': Object.freeze({
    compact: Object.freeze(['Name the shared question.', 'Compare two claims.', 'Record the next source.']),
    guided: Object.freeze(['Name the shared question.', 'List each source.', 'Compare two claims.', 'Record disagreement.', 'Choose the next source.']),
  }),
  'decision-log': Object.freeze({
    compact: Object.freeze(['State the decision.', 'Record the strongest evidence.', 'Set a revisit date.']),
    guided: Object.freeze(['State the decision.', 'List considered options.', 'Record evidence.', 'Name the accepted tradeoff.', 'Set a revisit date.']),
  }),
  'practice-planner': Object.freeze({
    compact: Object.freeze(['Choose one skill.', 'Plan four short sessions.', 'Name the feedback signal.']),
    guided: Object.freeze(['Choose one skill.', 'Define a starting sample.', 'Plan four short sessions.', 'Add feedback after each.', 'Schedule a reflection.']),
  }),
});

export const LOCAL_TOOL_BUILDER_PAGE = Object.freeze({
  routeId: 'local-tool-builder',
  eyebrow: 'LOCAL TOOL BUILDER / 02',
  title: 'Local Tool Builder',
  summary: 'A small workbench for choosing a learning tool, understanding its structure, and previewing a deterministic workflow.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/tool-builder-workbench.svg',
    alt: 'Explore, configure, and preview arranged as a local tool workbench',
  }),
  initialState: Object.freeze({
    activeTab: 'explore',
    activeCategory: 'all',
    expandedToolId: null,
    selectedToolId: 'brief-builder',
    mode: 'compact',
  }),
});

export function createLocalToolBuilderState() {
  return {
    activeTab: 'explore',
    activeCategory: 'all',
    expandedToolId: null,
    selectedToolId: 'brief-builder',
    mode: 'compact',
  };
}

export function getToolPreview(toolId, mode) {
  return [...(PREVIEWS[toolId]?.[mode] ?? PREVIEWS['brief-builder'].compact)];
}

export function reduceLocalToolBuilder(state, action) {
  if (action.type === 'SET_TAB' && TABS.some((tab) => tab.id === action.tabId)) {
    return { ...state, activeTab: action.tabId };
  }
  if (action.type === 'SET_CATEGORY') {
    const activeCategory = selectSingleFilter(state.activeCategory, action.categoryId, CATEGORIES.map((item) => item.id));
    const expanded = TOOLS.find((tool) => tool.id === state.expandedToolId);
    return {
      ...state,
      activeCategory,
      expandedToolId: expanded && activeCategory !== 'all' && expanded.category !== activeCategory
        ? null
        : state.expandedToolId,
    };
  }
  if (action.type === 'TOGGLE_TOOL' && TOOLS.some((tool) => tool.id === action.toolId)) {
    return { ...state, expandedToolId: toggleExclusivePanel(state.expandedToolId, action.toolId) };
  }
  if (action.type === 'SELECT_TOOL' && TOOLS.some((tool) => tool.id === action.toolId)) {
    return { ...state, selectedToolId: action.toolId, activeTab: 'configure' };
  }
  if (action.type === 'SET_MODE' && ['compact', 'guided'].includes(action.mode)) {
    return { ...state, mode: action.mode };
  }
  return state;
}

function renderExplore(documentRef, state, dispatch) {
  const panel = dashboardNode(documentRef, 'section', 'tool-builder__panel');
  panel.id = 'panel-explore';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-explore');
  panel.append(renderFilterGroup(documentRef, {
    label: 'Tool category',
    items: CATEGORIES,
    activeId: state.activeCategory,
    onSelect: (categoryId) => dispatch({ type: 'SET_CATEGORY', categoryId }),
  }));
  const visible = TOOLS.filter((tool) => state.activeCategory === 'all' || tool.category === state.activeCategory);
  const count = dashboardNode(documentRef, 'p', 'tool-builder__count', visible.length + (visible.length === 1 ? ' tool' : ' tools'));
  count.dataset.toolResultCount = '';
  const list = dashboardNode(documentRef, 'div', 'tool-builder__list');
  visible.forEach((tool) => {
    const row = dashboardNode(documentRef, 'article', 'tool-builder__row');
    row.dataset.toolRow = tool.id;
    const expanded = state.expandedToolId === tool.id;
    row.append(
      dashboardNode(documentRef, 'p', 'dashboard-eyebrow', tool.category),
      dashboardNode(documentRef, 'h3', '', tool.title),
      dashboardNode(documentRef, 'p', '', tool.summary),
      renderAccordionButton(documentRef, {
        id: tool.id,
        label: expanded ? 'Hide details' : 'Show details',
        expanded,
        onToggle: (toolId) => dispatch({ type: 'TOGGLE_TOOL', toolId }),
      }),
    );
    if (expanded) {
      const details = dashboardNode(documentRef, 'div', 'tool-builder__details');
      details.id = 'accordion-panel-' + tool.id;
      details.dataset.toolDetails = '';
      details.setAttribute('role', 'region');
      details.setAttribute('aria-labelledby', 'accordion-control-' + tool.id);
      details.append(
        dashboardNode(documentRef, 'p', '', 'Inputs: ' + tool.inputs),
        dashboardNode(documentRef, 'p', '', 'Output: ' + tool.output),
        dashboardNode(documentRef, 'p', '', 'Best for: ' + tool.bestFor),
      );
      const select = dashboardNode(documentRef, 'button', '', 'Select tool');
      select.type = 'button';
      select.dataset.selectTool = '';
      select.addEventListener('click', () => dispatch({ type: 'SELECT_TOOL', toolId: tool.id }));
      details.append(select);
      row.append(details);
    }
    list.append(row);
  });
  panel.append(count, list);
  return panel;
}

function renderConfigure(documentRef, state, dispatch) {
  const tool = TOOLS.find((item) => item.id === state.selectedToolId) ?? TOOLS[0];
  const panel = dashboardNode(documentRef, 'section', 'tool-builder__panel tool-builder__configure');
  panel.id = 'panel-configure';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-configure');
  panel.append(
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', 'SELECTED TOOL'),
    dashboardNode(documentRef, 'h2', '', tool.title),
    dashboardNode(documentRef, 'p', '', tool.summary),
  );
  const modes = dashboardNode(documentRef, 'div', 'tool-builder__modes');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Preview mode');
  for (const mode of ['compact', 'guided']) {
    const button = dashboardNode(documentRef, 'button', '', mode === 'compact' ? 'Compact' : 'Guided');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(state.mode === mode));
    button.addEventListener('click', () => dispatch({ type: 'SET_MODE', mode }));
    modes.append(button);
  }
  const preview = dashboardNode(documentRef, 'button', '', 'Open preview');
  preview.type = 'button';
  preview.addEventListener('click', () => dispatch({ type: 'SET_TAB', tabId: 'preview' }));
  panel.append(modes, preview);
  return panel;
}

function renderPreview(documentRef, state, dispatch) {
  const tool = TOOLS.find((item) => item.id === state.selectedToolId) ?? TOOLS[0];
  const panel = dashboardNode(documentRef, 'section', 'tool-builder__panel tool-builder__preview');
  panel.id = 'panel-preview';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-preview');
  const title = dashboardNode(documentRef, 'h2', '', tool.title + ' · ' + (state.mode === 'guided' ? 'Guided' : 'Compact'));
  title.dataset.previewTitle = '';
  const list = dashboardNode(documentRef, 'ol', 'tool-builder__preview-list');
  getToolPreview(tool.id, state.mode).forEach((step) => {
    const item = dashboardNode(documentRef, 'li', '', step);
    item.dataset.previewStep = '';
    list.append(item);
  });
  const back = dashboardNode(documentRef, 'button', '', 'Back to Explore');
  back.type = 'button';
  back.addEventListener('click', () => dispatch({ type: 'SET_TAB', tabId: 'explore' }));
  panel.append(title, list, back);
  return panel;
}

export function renderLocalToolBuilderContent({ root, live, state, dispatch }) {
  const documentRef = root.ownerDocument;
  const page = dashboardNode(documentRef, 'div', 'tool-builder');
  const { tablist } = renderTabs(documentRef, {
    label: 'Tool builder views',
    items: TABS,
    activeId: state.activeTab,
    onActivate: (tabId) => dispatch({ type: 'SET_TAB', tabId }),
  });
  const panel = state.activeTab === 'explore'
    ? renderExplore(documentRef, state, dispatch)
    : state.activeTab === 'configure'
      ? renderConfigure(documentRef, state, dispatch)
      : renderPreview(documentRef, state, dispatch);
  page.append(tablist, panel);
  root.replaceChildren(page);
  live.textContent = state.activeTab === 'explore'
    ? 'Showing ' + root.querySelectorAll('[data-tool-row]').length + ' tools.'
    : 'Opened ' + state.activeTab + ' for ' + state.selectedToolId + '.';
  return bindTabKeyboard(root.querySelector('[role="tablist"]'), (tabId) => dispatch({ type: 'SET_TAB', tabId }));
}

export const LOCAL_TOOL_BUILDER_REGISTRATION = Object.freeze({
  page: LOCAL_TOOL_BUILDER_PAGE,
  createInitialState: createLocalToolBuilderState,
  reducer: reduceLocalToolBuilder,
  renderContent: renderLocalToolBuilderContent,
});
