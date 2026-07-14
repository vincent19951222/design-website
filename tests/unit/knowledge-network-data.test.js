import { describe, expect, it } from 'vitest';
import {
  NETWORK_DATA,
  assertNetworkData,
  getNetworkConcept,
  validateNetworkData,
} from '../../src/knowledge-network/network-data.js';

describe('knowledge network data', () => {
  it('defines the approved fixed dataset and freezes it deeply', () => {
    expect(validateNetworkData(NETWORK_DATA)).toEqual([]);
    expect(NETWORK_DATA.categories).toHaveLength(4);
    expect(NETWORK_DATA.concepts).toHaveLength(16);
    expect(NETWORK_DATA.resources).toHaveLength(12);
    expect(NETWORK_DATA.edges).toHaveLength(20);
    expect(NETWORK_DATA.categories.map((item) => item.id)).toEqual([
      'foundations', 'practice', 'reflection', 'systems',
    ]);
    expect(Object.isFrozen(NETWORK_DATA)).toBe(true);
    expect(Object.isFrozen(NETWORK_DATA.concepts[0].resourceIds)).toBe(true);
  });

  it('keeps four concepts in every category and resolves concepts safely', () => {
    for (const category of NETWORK_DATA.categories) {
      expect(NETWORK_DATA.concepts.filter((item) => item.categoryId === category.id))
        .toHaveLength(4);
    }
    expect(getNetworkConcept('metacognition')).toMatchObject({
      label: 'Metacognition',
      categoryId: 'reflection',
    });
    expect(getNetworkConcept('missing')).toBeNull();
  });

  it('rejects invalid references, coordinates, duplicate undirected edges, and markup', () => {
    const invalid = structuredClone(NETWORK_DATA);
    invalid.concepts[0].x = 2;
    invalid.concepts[1].resourceIds = ['missing-resource'];
    invalid.resources[0].title = '<script>alert(1)</script>';
    invalid.edges.push({
      id: 'reverse-edge',
      sourceId: invalid.edges[0].targetId,
      targetId: invalid.edges[0].sourceId,
      relationship: 'supports',
    });
    expect(validateNetworkData(invalid)).toEqual(expect.arrayContaining([
      'concept curiosity.x must be between 0 and 1',
      'concept questioning references unknown resource: missing-resource',
      'resource question-ladder.title must not contain markup or executable URLs',
      'duplicate undirected edge: curiosity|questioning',
      'network must define exactly 20 edges',
    ]));
  });

  it('rejects unexpected fields and unsupported enums', () => {
    const invalid = structuredClone(NETWORK_DATA);
    invalid.categories[0].tone = 'neon';
    invalid.concepts[0].size = 'huge';
    invalid.edges[0].relationship = 'owns';
    invalid.concepts[0].html = '<b>unsafe</b>';
    expect(validateNetworkData(invalid)).toEqual(expect.arrayContaining([
      'category foundations.tone is invalid: neon',
      'concept curiosity.size is invalid: huge',
      'edge curiosity-questioning.relationship is invalid: owns',
      'concept curiosity has unexpected field: html',
    ]));
  });

  it('contains only original generic learning copy', () => {
    const copy = JSON.stringify(NETWORK_DATA);
    expect(copy).not.toMatch(/Esther|Bookshelf|心理学|被讨厌的勇气|hiesther\.me/i);
  });

  it('throws one readable assertion error for invalid data', () => {
    expect(() => assertNetworkData({})).toThrow(/Invalid knowledge network data:/);
  });
});
