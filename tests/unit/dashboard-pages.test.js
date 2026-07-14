import { describe, expect, it } from 'vitest';
import {
  LEARNING_SYSTEM_PAGE,
  createLearningSystemState,
  reduceLearningSystem,
} from '../../src/dashboards/pages/learning-system.js';
import { validateDashboardPage } from '../../src/dashboards/dashboard-page.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';
import {
  LOCAL_TOOL_BUILDER_PAGE,
  createLocalToolBuilderState,
  getToolPreview,
  reduceLocalToolBuilder,
} from '../../src/dashboards/pages/local-tool-builder.js';

describe('Learning System page', () => {
  it('defines a valid default dashboard state', () => {
    expect(validateDashboardPage(LEARNING_SYSTEM_PAGE, PORTFOLIO_ROUTES)).toEqual([]);
    expect(createLearningSystemState()).toEqual({
      activeView: 'today',
      activeWorkflowStep: 'capture',
      completedStepIds: [],
    });
  });

  it('switches views and advances the workflow without duplicate completion', () => {
    let state = createLearningSystemState();
    state = reduceLearningSystem(state, { type: 'SET_VIEW', viewId: 'projects' });
    state = reduceLearningSystem(state, { type: 'CONTINUE' });
    state = reduceLearningSystem(state, { type: 'SET_STEP', stepId: 'capture' });
    state = reduceLearningSystem(state, { type: 'CONTINUE' });
    expect(state.activeView).toBe('projects');
    expect(state.activeWorkflowStep).toBe('connect');
    expect(state.completedStepIds).toEqual(['capture']);
  });

  it('moves backward and restarts only the workflow', () => {
    let state = {
      activeView: 'review',
      activeWorkflowStep: 'practice',
      completedStepIds: ['capture', 'connect'],
    };
    state = reduceLearningSystem(state, { type: 'BACK' });
    expect(state.activeWorkflowStep).toBe('connect');
    state = reduceLearningSystem(state, { type: 'RESTART' });
    expect(state).toEqual({
      activeView: 'review',
      activeWorkflowStep: 'capture',
      completedStepIds: [],
    });
  });
});

describe('Local Tool Builder page', () => {
  it('defines a valid workbench default state', () => {
    expect(validateDashboardPage(LOCAL_TOOL_BUILDER_PAGE, PORTFOLIO_ROUTES)).toEqual([]);
    expect(createLocalToolBuilderState()).toEqual({
      activeTab: 'explore',
      activeCategory: 'all',
      expandedToolId: null,
      selectedToolId: 'brief-builder',
      mode: 'compact',
    });
  });

  it('filters tools and folds a hidden expanded row', () => {
    let state = { ...createLocalToolBuilderState(), expandedToolId: 'brief-builder' };
    state = reduceLocalToolBuilder(state, { type: 'SET_CATEGORY', categoryId: 'research' });
    expect(state.activeCategory).toBe('research');
    expect(state.expandedToolId).toBeNull();
  });

  it('toggles one tool and selects it for configuration', () => {
    let state = createLocalToolBuilderState();
    state = reduceLocalToolBuilder(state, { type: 'TOGGLE_TOOL', toolId: 'decision-log' });
    expect(state.expandedToolId).toBe('decision-log');
    state = reduceLocalToolBuilder(state, { type: 'SELECT_TOOL', toolId: 'decision-log' });
    expect(state).toMatchObject({ selectedToolId: 'decision-log', activeTab: 'configure' });
  });

  it('returns deterministic compact and guided previews', () => {
    expect(getToolPreview('brief-builder', 'compact')).toEqual([
      'Name the user and outcome.',
      'List three constraints.',
      'Write the first review question.',
    ]);
    expect(getToolPreview('brief-builder', 'guided')).toHaveLength(5);
  });
});
