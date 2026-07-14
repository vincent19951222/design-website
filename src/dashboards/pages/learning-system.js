import { bindTabKeyboard } from '../dashboard-interactions.js';
import { dashboardNode, renderTabs } from '../dashboard-controls.js';

const VIEWS = Object.freeze([
  Object.freeze({ id: 'today', label: 'Today' }),
  Object.freeze({ id: 'projects', label: 'Projects' }),
  Object.freeze({ id: 'review', label: 'Review' }),
]);
const STEPS = Object.freeze([
  Object.freeze({ id: 'capture', label: 'Capture', description: 'Save one concrete signal and its source.' }),
  Object.freeze({ id: 'connect', label: 'Connect', description: 'Relate the signal to one existing idea or project.' }),
  Object.freeze({ id: 'practice', label: 'Practice', description: 'Turn the connection into one small test.' }),
  Object.freeze({ id: 'reflect', label: 'Reflect', description: 'Record what changed and what should happen next.' }),
]);
const PROJECTS = Object.freeze([
  Object.freeze({ title: 'Interface study', stage: 'Practice', next: 'Compare the two mobile navigation versions.' }),
  Object.freeze({ title: 'Reading synthesis', stage: 'Connect', next: 'Link three notes to the current question.' }),
  Object.freeze({ title: 'Writing routine', stage: 'Capture', next: 'Save one useful example from today.' }),
]);

export const LEARNING_SYSTEM_PAGE = Object.freeze({
  routeId: 'learning-system',
  eyebrow: 'LEARNING SYSTEM / 01',
  title: 'Learning System',
  summary: 'A small operating rhythm for turning signals into connected practice and useful reflection.',
  cover: Object.freeze({
    src: '/assets/learning-placeholders/learning-system-map.svg',
    alt: 'Capture, connect, practice, and reflect arranged as a learning system',
  }),
  initialState: Object.freeze({
    activeView: 'today',
    activeWorkflowStep: 'capture',
    completedStepIds: Object.freeze([]),
  }),
});

export function createLearningSystemState() {
  return { activeView: 'today', activeWorkflowStep: 'capture', completedStepIds: [] };
}

export function reduceLearningSystem(state, action) {
  if (action.type === 'SET_VIEW' && VIEWS.some((view) => view.id === action.viewId)) {
    return { ...state, activeView: action.viewId };
  }
  if (action.type === 'SET_STEP' && STEPS.some((step) => step.id === action.stepId)) {
    return { ...state, activeWorkflowStep: action.stepId };
  }
  const index = STEPS.findIndex((step) => step.id === state.activeWorkflowStep);
  if (action.type === 'BACK') {
    return { ...state, activeWorkflowStep: STEPS[Math.max(0, index - 1)].id };
  }
  if (action.type === 'CONTINUE') {
    const completedStepIds = state.completedStepIds.includes(state.activeWorkflowStep)
      ? state.completedStepIds
      : [...state.completedStepIds, state.activeWorkflowStep];
    return {
      ...state,
      completedStepIds,
      activeWorkflowStep: STEPS[Math.min(STEPS.length - 1, index + 1)].id,
    };
  }
  if (action.type === 'RESTART') {
    return { ...state, activeWorkflowStep: 'capture', completedStepIds: [] };
  }
  return state;
}

function renderView(documentRef, state) {
  const panel = dashboardNode(documentRef, 'section', 'learning-system__view');
  panel.id = 'panel-' + state.activeView;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', 'tab-' + state.activeView);
  if (state.activeView === 'today') {
    panel.append(
      dashboardNode(documentRef, 'h2', '', 'Today’s learning focus'),
      dashboardNode(documentRef, 'p', '', 'Turn one observation into a test before collecting more material.'),
      dashboardNode(documentRef, 'strong', 'learning-system__next', 'Next: compare the mobile navigation study.'),
    );
  }
  if (state.activeView === 'projects') {
    panel.append(dashboardNode(documentRef, 'h2', '', 'Current projects'));
    const list = dashboardNode(documentRef, 'div', 'learning-system__projects');
    PROJECTS.forEach((project) => {
      const article = dashboardNode(documentRef, 'article', 'learning-system__project');
      article.append(
        dashboardNode(documentRef, 'p', 'dashboard-eyebrow', project.stage),
        dashboardNode(documentRef, 'h3', '', project.title),
        dashboardNode(documentRef, 'p', '', project.next),
      );
      list.append(article);
    });
    panel.append(list);
  }
  if (state.activeView === 'review') {
    panel.append(
      dashboardNode(documentRef, 'h2', '', 'Weekly review'),
      dashboardNode(documentRef, 'p', '', 'What became clearer after practice?'),
      dashboardNode(documentRef, 'p', '', 'Which open question deserves another loop?'),
      dashboardNode(documentRef, 'p', '', 'What can be reused in the next project?'),
    );
  }
  return panel;
}

export function renderLearningSystemContent({ root, live, state, dispatch }) {
  const documentRef = root.ownerDocument;
  const page = dashboardNode(documentRef, 'div', 'learning-system');
  const { tablist } = renderTabs(documentRef, {
    label: 'Learning system views',
    items: VIEWS,
    activeId: state.activeView,
    onActivate: (viewId) => dispatch({ type: 'SET_VIEW', viewId }),
  });
  const workflow = dashboardNode(documentRef, 'section', 'learning-system__workflow');
  workflow.append(dashboardNode(documentRef, 'h2', '', 'Guided workflow'));
  const stepList = dashboardNode(documentRef, 'div', 'learning-system__steps');
  STEPS.forEach((step, index) => {
    const button = dashboardNode(documentRef, 'button', 'learning-system__step');
    button.type = 'button';
    button.dataset.workflowStep = step.id;
    button.setAttribute('aria-current', step.id === state.activeWorkflowStep ? 'step' : 'false');
    button.dataset.completed = String(state.completedStepIds.includes(step.id));
    button.append(
      dashboardNode(documentRef, 'span', '', String(index + 1).padStart(2, '0')),
      dashboardNode(documentRef, 'strong', '', step.label),
    );
    button.addEventListener('click', () => dispatch({ type: 'SET_STEP', stepId: step.id }));
    stepList.append(button);
  });
  const activeIndex = STEPS.findIndex((step) => step.id === state.activeWorkflowStep);
  const cycleComplete = state.completedStepIds.length === STEPS.length;
  const detail = dashboardNode(documentRef, 'div', 'learning-system__step-detail');
  detail.append(
    dashboardNode(documentRef, 'p', 'dashboard-eyebrow', cycleComplete ? 'COMPLETE' : 'CURRENT STEP'),
    dashboardNode(documentRef, 'h3', '', STEPS[activeIndex].label),
    dashboardNode(documentRef, 'p', '', STEPS[activeIndex].description),
  );
  const status = dashboardNode(documentRef, 'p', 'learning-system__status', cycleComplete ? 'Cycle complete' : 'Step ' + (activeIndex + 1) + ' of 4');
  status.dataset.workflowStatus = '';
  const actions = dashboardNode(documentRef, 'div', 'learning-system__actions');
  const back = dashboardNode(documentRef, 'button', '', 'Back');
  back.type = 'button';
  back.disabled = activeIndex === 0;
  back.addEventListener('click', () => dispatch({ type: 'BACK' }));
  const next = dashboardNode(documentRef, 'button', '', 'Continue');
  next.type = 'button';
  next.dataset.workflowContinue = '';
  next.disabled = cycleComplete;
  next.addEventListener('click', () => dispatch({ type: 'CONTINUE' }));
  const restart = dashboardNode(documentRef, 'button', '', 'Restart');
  restart.type = 'button';
  restart.dataset.workflowRestart = '';
  restart.addEventListener('click', () => dispatch({ type: 'RESTART' }));
  actions.append(back, next, restart);
  detail.append(status, actions);
  workflow.append(stepList, detail);
  page.append(tablist, renderView(documentRef, state), workflow);
  root.replaceChildren(page);
  live.textContent = cycleComplete ? 'Learning cycle complete.' : STEPS[activeIndex].label + ', step ' + (activeIndex + 1) + ' of 4.';
  return bindTabKeyboard(root.querySelector('[role="tablist"]'), (viewId) => dispatch({ type: 'SET_VIEW', viewId }));
}

export const LEARNING_SYSTEM_REGISTRATION = Object.freeze({
  page: LEARNING_SYSTEM_PAGE,
  createInitialState: createLearningSystemState,
  reducer: reduceLearningSystem,
  renderContent: renderLearningSystemContent,
});
