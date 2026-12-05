import { describe, it, expect } from 'vitest';
import raw from '../../data/base-60.json';
import type { QuestionSet } from './types';
import { computeAxes } from './scoring';
import { rankMatches } from './match';
import type { ReferenceEntry } from './references';

const set = raw as unknown as QuestionSet;

function entry(id: string, poles: string[]): ReferenceEntry {
  return { id, name: id, poles, note: 'A test reference entry.' };
}

describe('rankMatches', () => {
  it('ranks nothing before any committed answer', () => {
    const ranked = rankMatches([entry('one', ['private', 'free-market'])], computeAxes(set, {}));
    expect(ranked).toEqual([]);
  });

  it('needs at least two answered poles to rank an entry', () => {
    const results = computeAxes(set, { OW01: 3, DI01: 3 });
    const ranked = rankMatches(
      [entry('one', ['private']), entry('two', ['private', 'free-market'])],
      results,
    );
    expect(ranked.map((m) => m.entry.id)).toEqual(['two']);
  });

  it('averages your shares across the poles an entry is tagged with', () => {
    const results = computeAxes(set, { OW01: 3, DI01: 3 });
    const ranked = rankMatches(
      [
        entry('both', ['private', 'free-market']),
        entry('mixed', ['private', 'planning']),
        entry('opposed', ['public', 'planning']),
      ],
      results,
    );
    expect(ranked.map((m) => [m.entry.id, m.fit])).toEqual([
      ['both', 100],
      ['mixed', 50],
      ['opposed', 0],
    ]);
    expect(ranked[0].poles).toHaveLength(2);
    expect(ranked[0].agree).toBe(2);
  });

  it('breaks ties by more evidence, then by name', () => {
    const results = computeAxes(set, { OW01: 3, DI01: 3, OR01: 3 });
    const ranked = rankMatches(
      [
        entry('beta', ['private', 'free-market']),
        entry('alpha', ['private', 'free-market']),
        entry('three', ['private', 'free-market', 'liberty']),
      ],
      results,
    );
    expect(ranked.map((m) => m.entry.id)).toEqual(['three', 'alpha', 'beta']);
  });

  it('honours the limit', () => {
    const results = computeAxes(set, { OW01: 3, DI01: 3 });
    const entries = ['a', 'b', 'c', 'd'].map((id) => entry(id, ['private', 'free-market']));
    expect(rankMatches(entries, results, 2)).toHaveLength(2);
  });
});
