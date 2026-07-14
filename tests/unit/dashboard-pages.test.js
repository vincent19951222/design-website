import { describe, expect, it } from 'vitest';
import {
  LEARNING_SYSTEM_PAGE,
  createLearningSystemState,
  reduceLearningSystem,
} from '../../src/dashboards/pages/learning-system.js';
import { validateDashboardPage } from '../../src/dashboards/dashboard-page.js';
import { PORTFOLIO_ROUTES } from '../../src/portfolio/route-registry.js';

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
