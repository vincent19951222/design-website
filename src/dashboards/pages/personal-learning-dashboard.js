import { bindTabKeyboard } from '../dashboard-interactions.js';
import {
  dashboardNode,
  renderFilterGroup,
  renderTabs,
  renderViewToggle,
} from '../dashboard-controls.js';
import {
  filterDashboardItems,
  normalizeViewMode,
  selectSingleFilter,
} from '../dashboard-state.js';

const TABS = Object.freeze([
  Object.freeze({ id: 'projects', label: 'Projects' }),
  Object.freeze({ id: 'notes', label: 'Notes' }),
  Object.freeze({ id: 'review', label: 'Review' }),
]);
const STATUSES = Object.freeze([
  Object.freeze({ id: 'all', label: 'All status' }),
  Object.freeze({ id: 'active', label: 'Active' }),
  Object.freeze({ id: 'paused', label: 'Paused' }),
  Object.freeze({ id: 'complete', label: 'Complete' }),
]);
const TOPICS = Object.freeze([
  Object.freeze({ id: 'all', label: 'All topics' }),
  Object.freeze({ id: 'design', label: 'Design' }),
  Object.freeze({ id: 'engineering', label: 'Engineering' }),
  Object.freeze({ id: 'writing', label: 'Writing' }),
]);
const PROJECTS = Object.freeze([
  Object.freeze({ id: 'interface-navigation', title: 'Interface Navigation Study', summary: 'Compare two small-screen navigation patterns.', nextAction: 'Review keyboard order.', progress: 70, updatedLabel: 'today', status: 'active', topic: 'design' }),
  Object.freeze({ id: 'release-checklist', title: 'Release Checklist Lab', summary: 'Turn deployment notes into a reusable verification path.', nextAction: 'Run the rollback exercise.', progress: 45, updatedLabel: 'yesterday', status: 'active', topic: 'engineering' }),
  Object.freeze({ id: 'weekly-field-note', title: 'Weekly Field Note', summary: 'Publish one precise observation from current practice.', nextAction: 'Choose the strongest example.', progress: 55, updatedLabel: '2 days ago', status: 'active', topic: 'writing' }),
  Object.freeze({ id: 'layout-archive', title: 'Layout Archive', summary: 'Record useful layout decisions from previous studies.', nextAction: 'Resume after the current interface test.', progress: 30, updatedLabel: '1 week ago', status: 'paused', topic: 'design' }),
  Object.freeze({ id: 'data-shape-notes', title: 'Data Shape Notes', summary: 'Collect examples of small, testable data contracts.', nextAction: 'Write the final comparison.', progress: 100, updatedLabel: 'last week', status: 'complete', topic: 'engineering' }),
  Object.freeze({ id: 'editing-routine', title: 'Editing Routine', summary: 'Practice removing a second argument from short drafts.', nextAction: 'Reuse the checklist in the next article.', progress: 100, updatedLabel: 'last month', status: 'complete', topic: 'writing' }),
]);

export const PERSONAL_LEARNING_DASHBOARD_PAGE = Object.freeze({
  routeId: 'personal-learning-dashboard',
  eyebrow: 'PERSONAL LEARNING / 03',
  title: 'Personal Learning Dashboard',
  summary: 'A grounded view of current projects, connected notes, and questions for the next review.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/personal-learning-board.svg',
    alt: 'Projects, notes, and review arranged on a personal learning board',
  }),
  initialState: Object.freeze({
    activeTab: 'projects',
    statusFilter: 'all',
    topicFilter: 'all',
    viewMode: 'grid',
  }),
});

export function createPersonalLearningState() {
  return { activeTab: 'projects', statusFilter: 'all', topicFilter: 'all', viewMode: 'grid' };
}

export function getVisibleProjects(state) {
  return filterDashboardItems(PROJECTS, {
    status: state.statusFilter,
    topic: state.topicFilter,
  });
}

export function reducePersonalLearning(state, action) {
  if (action.type === 'SET_TAB' && TABS.some((tab) => tab.id === action.tabId)) {
    return { ...state, activeTab: action.tabId };
  }
  if (action.type === 'SET_STATUS') {
    return { ...state, statusFilter: selectSingleFilter(state.statusFilter, action.status, STATUSES.map((item) => item.id)) };
  }
  if (action.type === 'SET_TOPIC') {
    return { ...state, topicFilter: selectSingleFilter(state.topicFilter, action.topic, TOPICS.map((item) => item.id)) };
  }
  if (action.type === 'SET_VIEW_MODE') {
    return { ...state, viewMode: normalizeViewMode(action.mode) };
  }
  if (action.type === 'CLEAR_FILTERS') {
    return { ...state, statusFilter: 'all', topicFilter: 'all' };
  }
  return state;
}

function renderProjects(documentRef, state, dispatch) {
  const panel = dashboardNode(documentRef, 'section', 'personal-dashboard__panel');
  panel.id = 'panel-projects';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-projects');
  const controls = dashboardNode(documentRef, 'div', 'personal-dashboard__controls');
  controls.append(
    renderFilterGroup(documentRef, { label: 'Project status', items: STATUSES, activeId: state.statusFilter, onSelect: (status) => dispatch({ type: 'SET_STATUS', status }) }),
    renderFilterGroup(documentRef, { label: 'Project topic', items: TOPICS, activeId: state.topicFilter, onSelect: (topic) => dispatch({ type: 'SET_TOPIC', topic }) }),
    renderViewToggle(documentRef, { activeMode: state.viewMode, onSelect: (mode) => dispatch({ type: 'SET_VIEW_MODE', mode }) }),
  );
  const projects = getVisibleProjects(state);
  const count = dashboardNode(documentRef, 'p', 'personal-dashboard__count', projects.length + (projects.length === 1 ? ' project' : ' projects'));
  count.dataset.projectCount = '';
  panel.append(controls, count);
  if (projects.length === 0) {
    const empty = dashboardNode(documentRef, 'div', 'dashboard-empty');
    empty.dataset.projectEmpty = '';
    empty.append(
      dashboardNode(documentRef, 'h2', '', 'No projects match'),
      dashboardNode(documentRef, 'p', '', 'Clear the current filters to return to the complete project list.'),
    );
    const clear = dashboardNode(documentRef, 'button', '', 'Clear filters');
    clear.type = 'button';
    clear.dataset.clearProjectFilters = '';
    clear.addEventListener('click', () => dispatch({ type: 'CLEAR_FILTERS' }));
    empty.append(clear);
    panel.append(empty);
    return panel;
  }
  const list = dashboardNode(documentRef, 'div', 'personal-dashboard__projects');
  list.dataset.projectList = '';
  list.dataset.viewMode = state.viewMode;
  projects.forEach((project) => {
    const article = dashboardNode(documentRef, 'article', 'personal-dashboard__project');
    article.dataset.projectItem = project.id;
    article.append(
      dashboardNode(documentRef, 'p', 'dashboard-eyebrow', project.topic + ' · ' + project.status),
      dashboardNode(documentRef, 'h3', '', project.title),
      dashboardNode(documentRef, 'p', '', project.summary),
      dashboardNode(documentRef, 'p', 'personal-dashboard__next', 'Next: ' + project.nextAction),
      dashboardNode(documentRef, 'span', 'personal-dashboard__updated', project.progress + '% · ' + project.updatedLabel),
    );
    list.append(article);
  });
  panel.append(list);
  return panel;
}

function renderNotes(documentRef) {
  const panel = dashboardNode(documentRef, 'section', 'personal-dashboard__panel personal-dashboard__notes');
  panel.id = 'panel-notes';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-notes');
  for (const [title, text] of [
    ['Design notes', 'Navigation hierarchy, focus order, and responsive composition.'],
    ['Engineering notes', 'Data contracts, release checks, and observable state changes.'],
    ['Writing notes', 'Useful promises, concrete examples, and revision questions.'],
  ]) {
    const article = dashboardNode(documentRef, 'article', '');
    article.append(dashboardNode(documentRef, 'h2', '', title), dashboardNode(documentRef, 'p', '', text));
    panel.append(article);
  }
  return panel;
}

function renderReview(documentRef) {
  const panel = dashboardNode(documentRef, 'section', 'personal-dashboard__panel personal-dashboard__review');
  panel.id = 'panel-review';
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-review');
  panel.append(
    dashboardNode(documentRef, 'h2', '', 'Review the actual work'),
    dashboardNode(documentRef, 'p', '', 'Completed: Data Shape Notes and Editing Routine.'),
    dashboardNode(documentRef, 'p', '', 'Blocked: Layout Archive is paused while the navigation study is active.'),
    dashboardNode(documentRef, 'p', '', 'Next question: Which practice produced evidence worth reusing?'),
  );
  return panel;
}

export function renderPersonalLearningContent({ root, live, state, dispatch }) {
  const documentRef = root.ownerDocument;
  const page = dashboardNode(documentRef, 'div', 'personal-dashboard');
  const { tablist } = renderTabs(documentRef, { label: 'Personal learning views', items: TABS, activeId: state.activeTab, onActivate: (tabId) => dispatch({ type: 'SET_TAB', tabId }) });
  const panel = state.activeTab === 'projects'
    ? renderProjects(documentRef, state, dispatch)
    : state.activeTab === 'notes'
      ? renderNotes(documentRef)
      : renderReview(documentRef);
  page.append(tablist, panel);
  root.replaceChildren(page);
  live.textContent = state.activeTab === 'projects'
    ? getVisibleProjects(state).length + ' projects, ' + state.viewMode + ' view.'
    : state.activeTab + ' view opened.';
  return bindTabKeyboard(root.querySelector('[role="tablist"]'), (tabId) => dispatch({ type: 'SET_TAB', tabId }));
}

export const PERSONAL_LEARNING_DASHBOARD_REGISTRATION = Object.freeze({
  page: PERSONAL_LEARNING_DASHBOARD_PAGE,
  createInitialState: createPersonalLearningState,
  reducer: reducePersonalLearning,
  renderContent: renderPersonalLearningContent,
});
