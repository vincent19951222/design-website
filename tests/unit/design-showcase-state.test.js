import { describe, expect, it } from 'vitest';
import { COMPONENT_CATEGORIES, PREVIEW_SIZES, PREVIEW_THEMES, README_CATEGORIES, README_STATES } from '../../src/design-showcase/design-tokens.js';
import { filterReadmeCards, moveControlValue, resolveAllowedValue } from '../../src/design-showcase/showcase-state.js';
import { initialState as componentInitialState, reducer as reduceComponents } from '../../src/design-showcase/pages/components-preview.js';
import { componentsByCategory } from '../../src/design-showcase/pages/components-preview.js';
import { cards, initialState as readmeInitialState, reducer as reduceReadme } from '../../src/design-showcase/pages/readme-cards.js';

describe('Showcase control state', () => {
  it('defines the exact approved allowed values', () => {
    expect(COMPONENT_CATEGORIES).toEqual(['actions', 'inputs', 'feedback', 'navigation']);
    expect(PREVIEW_THEMES).toEqual(['paper', 'ink']);
    expect(PREVIEW_SIZES).toEqual(['compact', 'comfortable']);
    expect(README_CATEGORIES).toEqual(['all', 'starter', 'guide', 'reference']);
    expect(README_STATES).toEqual(['default', 'hover', 'focus']);
  });
  it('keeps a valid value and falls back from an invalid value', () => {
    expect(resolveAllowedValue(PREVIEW_THEMES, 'ink', 'paper')).toBe('ink');
    expect(resolveAllowedValue(PREVIEW_THEMES, 'neon', 'paper')).toBe('paper');
  });
  it('moves roving controls with Arrow, Home, and End keys', () => {
    expect(moveControlValue(PREVIEW_THEMES, 'paper', 'ArrowRight')).toBe('ink');
    expect(moveControlValue(PREVIEW_THEMES, 'paper', 'ArrowLeft')).toBe('ink');
    expect(moveControlValue(COMPONENT_CATEGORIES, 'feedback', 'Home')).toBe('actions');
    expect(moveControlValue(COMPONENT_CATEGORIES, 'inputs', 'End')).toBe('navigation');
    expect(moveControlValue(COMPONENT_CATEGORIES, 'inputs', 'Enter')).toBe('inputs');
  });
  it('filters ReadMe cards without changing source order or source data', () => {
    const before = structuredClone(cards);
    expect(filterReadmeCards(cards, 'guide').map((card) => card.id)).toEqual(['field-guide', 'review-loop']);
    expect(filterReadmeCards(cards, 'all')).toHaveLength(6);
    expect(cards).toEqual(before);
  });
  it('changes component controls independently', () => {
    const category = reduceComponents(componentInitialState, { type: 'select-category', value: 'feedback' });
    const theme = reduceComponents(category, { type: 'select-theme', value: 'ink' });
    const size = reduceComponents(theme, { type: 'select-size', value: 'compact' });
    expect(size).toEqual({ activeCategory: 'feedback', activeTheme: 'ink', activeSize: 'compact' });
    expect(reduceComponents(size, { type: 'select-theme', value: 'neon' })).toBe(size);
    expect(reduceComponents(size, { type: 'unknown' })).toBe(size);
  });
  it('keeps four frozen samples in every component category', () => {
    COMPONENT_CATEGORIES.forEach((category) => {
      expect(componentsByCategory[category]).toHaveLength(4);
      expect(Object.isFrozen(componentsByCategory[category])).toBe(true);
    });
    const before = structuredClone(componentInitialState);
    reduceComponents(componentInitialState, { type: 'select-category', value: 'inputs' });
    expect(componentInitialState).toEqual(before);
  });
  it('changes ReadMe filter and preview state independently', () => {
    const filtered = reduceReadme(readmeInitialState, { type: 'select-category', value: 'reference' });
    const focused = reduceReadme(filtered, { type: 'select-preview-state', value: 'focus' });
    expect(focused).toEqual({ activeCategory: 'reference', previewState: 'focus' });
    expect(reduceReadme(focused, { type: 'select-category', value: 'missing' })).toBe(focused);
    expect(reduceReadme(focused, { type: 'unknown' })).toBe(focused);
  });
});
