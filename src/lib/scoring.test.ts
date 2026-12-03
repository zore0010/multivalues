import { describe, it, expect } from 'vitest';
import raw from '../../data/base-60.json';
import type { QuestionSet } from './types';
import { computeAxes, describeAxis, strengthFor } from './scoring';

const set = raw as unknown as QuestionSet;
const ids = set.questions.map((q) => q.id);

function axis(results: ReturnType<typeof computeAxes>, id: string) {
  const found = results.find((r) => r.id === id);
  if (!found) throw new Error(`missing axis ${id}`);
  return found;
}

describe('question set', () => {
  it('has 60 statements across 4 axes with 15 each', () => {
    expect(set.questions).toHaveLength(60);
    expect(Object.keys(set.axes)).toHaveLength(4);
    for (const id of Object.keys(set.axes)) {
      expect(set.questions.filter((q) => q.axis === id)).toHaveLength(15);
    }
  });

  it('has unique ids and an agree pole that belongs to its axis', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of set.questions) {
      const poles = set.axes[q.axis].poles;
      expect(poles).toContain(q.agree_pole);
    }
  });
});

describe('computeAxes', () => {
  it('treats no answers as a neutral 50/50 split', () => {
    const r = axis(computeAxes(set, {}), 'economy');
    expect(r.shareA).toBe(50);
    expect(r.shareB).toBe(50);
    expect(r.leader).toBe('none');
    expect(r.strength).toBe('Neutral');
  });

  it('treats all-neutral answers the same as no answers', () => {
    const all = Object.fromEntries(ids.map((id) => [id, 0]));
    const r = axis(computeAxes(set, all), 'governance');
    expect(r.leader).toBe('none');
    expect(r.shareA).toBe(50);
  });

  it('gives the agreed pole the full share when only that pole is endorsed', () => {
    // E01 agrees with "markets" (pole A of economy).
    const r = axis(computeAxes(set, { E01: 3 }), 'economy');
    expect(r.shareA).toBe(100);
    expect(r.shareB).toBe(0);
    expect(r.leader).toBe('a');
    expect(r.strength).toBe('Very strong');
  });

  it('moves toward the opposite pole when a statement is strongly disagreed with', () => {
    // Disagreeing with E01 (a markets statement) pushes toward equality.
    const r = axis(computeAxes(set, { E01: -3 }), 'economy');
    expect(r.shareA).toBe(0);
    expect(r.leader).toBe('b');
    expect(r.labelB).toBe('Equality');
  });

  it('pushes toward pole B when agreeing with a pole-B statement', () => {
    // E02 is an equality statement (pole B of economy).
    const r = axis(computeAxes(set, { E02: 3 }), 'economy');
    expect(r.shareA).toBe(0);
    expect(r.leader).toBe('b');
  });

  it('balances equal evidence on both poles', () => {
    const r = axis(computeAxes(set, { E01: 2, E02: 2 }), 'economy');
    expect(r.shareA).toBe(50);
    expect(r.leader).toBe('center');
    expect(describeAxis(r)).toBe('Balanced between the two poles.');
  });

  it('weights answers by strength', () => {
    // markets +3 gives 3 to A; equality +1 gives 1 to B. Share A = 75.
    const r = axis(computeAxes(set, { E01: 3, E02: 1 }), 'economy');
    expect(r.shareA).toBe(75);
    expect(r.shareB).toBe(25);
    expect(r.strength).toBe('Strong');
    expect(describeAxis(r)).toBe('Strong lean toward Markets.');
  });

  it('keeps the two shares summing to 100 for any answer pattern', () => {
    for (const value of [-3, -2, -1, 1, 2, 3]) {
      const results = computeAxes(set, Object.fromEntries(ids.map((id) => [id, value])));
      for (const r of results) {
        expect(r.shareA + r.shareB).toBe(100);
      }
    }
  });

  it('does not let other axes affect a result', () => {
    const r = axis(computeAxes(set, { G01: 3 }), 'economy');
    expect(r.answered).toBe(0);
    expect(r.leader).toBe('none');
  });
});

describe('strengthFor', () => {
  it('uses the documented band edges', () => {
    expect(strengthFor(50)).toBe('Centrist');
    expect(strengthFor(55)).toBe('Centrist');
    expect(strengthFor(56)).toBe('Moderate');
    expect(strengthFor(65)).toBe('Moderate');
    expect(strengthFor(66)).toBe('Strong');
    expect(strengthFor(80)).toBe('Strong');
    expect(strengthFor(81)).toBe('Very strong');
    expect(strengthFor(100)).toBe('Very strong');
  });
});
