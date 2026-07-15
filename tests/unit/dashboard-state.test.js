import { describe, expect, it } from 'vitest';
import {
  filterDashboardItems,
  getNextTabId,
  normalizeViewMode,
  selectSingleFilter,
  toggleExclusivePanel,
} from '../../src/dashboards/dashboard-state.js';

describe('dashboard state helpers', () => {
  const tabs = ['today', 'projects', 'review'];

  it('moves tabs left and right with wrapping', () => {
    expect(getNextTabId(tabs, 'today', 'ArrowLeft')).toBe('review');
    expect(getNextTabId(tabs, 'review', 'ArrowRight')).toBe('today');
  });

  it('moves tabs to Home and End', () => {
    expect(getNextTabId(tabs, 'projects', 'Home')).toBe('today');
    expect(getNextTabId(tabs, 'projects', 'End')).toBe('review');
  });

  it('keeps the current tab for unsupported input', () => {
    expect(getNextTabId(tabs, 'projects', 'Enter')).toBe('projects');
    expect(getNextTabId(tabs, 'missing', 'ArrowRight')).toBe('today');
  });

  it('keeps a valid single filter selected', () => {
    expect(selectSingleFilter('all', 'active', ['all', 'active'])).toBe('active');
    expect(selectSingleFilter('active', 'missing', ['all', 'active'])).toBe('active');
  });

  it('allows one accordion panel or none', () => {
    expect(toggleExclusivePanel(null, 'brief-builder')).toBe('brief-builder');
    expect(toggleExclusivePanel('brief-builder', 'decision-log')).toBe('decision-log');
    expect(toggleExclusivePanel('brief-builder', 'brief-builder')).toBeNull();
  });

  it('normalizes the local view mode', () => {
    expect(normalizeViewMode('list')).toBe('list');
    expect(normalizeViewMode('grid')).toBe('grid');
    expect(normalizeViewMode('table')).toBe('grid');
  });

  it('filters without reordering or mutating the source items', () => {
    const items = [
      { id: 'a', status: 'active', topic: 'design' },
      { id: 'b', status: 'paused', topic: 'writing' },
      { id: 'c', status: 'active', topic: 'writing' },
    ];
    const result = filterDashboardItems(items, { status: 'active', topic: 'writing' });
    expect(result.map((item) => item.id)).toEqual(['c']);
    expect(items.map((item) => item.id)).toEqual(['a', 'b', 'c']);
  });
});
