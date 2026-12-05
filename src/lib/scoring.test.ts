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
  it('has 60 statements across 12 axes with five each', () => {
    expect(set.questions).toHaveLength(60);
    expect(Object.keys(set.axes)).toHaveLength(12);
    for (const id of Object.keys(set.axes)) {
      expect(set.questions.filter((q) => q.axis === id)).toHaveLength(5);
    }
  });

  it('keeps statements grouped by axis, so the quiz ticks stay contiguous', () => {
    const seen: string[] = [];
    for (const q of set.questions) {
      if (seen[seen.length - 1] !== q.axis) {
        expect(seen).not.toContain(q.axis);
        seen.push(q.axis);
      }
    }
    expect(seen).toEqual(Object.keys(set.axes));
  });

  it('has unique ids and an agree pole that belongs to its axis', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of set.questions) {
      const poles = set.axes[q.axis].poles;
      expect(poles).toContain(q.agree_pole);
    }
  });

  it('balances statements across both poles, two or three on each', () => {
    for (const [id, def] of Object.entries(set.axes)) {
      const onA = set.questions.filter((q) => q.axis === id && q.agree_pole === def.poles[0]);
      const onB = set.questions.filter((q) => q.axis === id && q.agree_pole === def.poles[1]);
      expect(onA.length).toBeGreaterThanOrEqual(2);
      expect(onB.length).toBeGreaterThanOrEqual(2);
      expect(onA.length + onB.length).toBe(5);
    }
  });
});

describe('computeAxes', () => {
  it('treats no answers as a neutral 50/50 split', () => {
    const r = axis(computeAxes(set, {}), 'ownership');
    expect(r.shareA).toBe(50);
    expect(r.shareB).toBe(50);
    expect(r.leader).toBe('none');
    expect(r.strength).toBe('Neutral');
  });

  it('treats all-neutral answers the same as no answers', () => {
    const all = Object.fromEntries(ids.map((id) => [id, 0]));
    const r = axis(computeAxes(set, all), 'direction');
    expect(r.leader).toBe('none');
    expect(r.shareA).toBe(50);
  });

  it('gives the agreed pole the full share when only that pole is endorsed', () => {
    // OW01 agrees with private ownership (pole A of ownership).
    const r = axis(computeAxes(set, { OW01: 2 }), 'ownership');
    expect(r.shareA).toBe(100);
    expect(r.shareB).toBe(0);
    expect(r.leader).toBe('a');
    expect(r.strength).toBe('Very strong');
    expect(r.labelA).toBe('Private');
  });

  it('moves toward the opposite pole when a statement is strongly disagreed with', () => {
    // Disagreeing with OW01 (a private statement) pushes toward public ownership.
    const r = axis(computeAxes(set, { OW01: -2 }), 'ownership');
    expect(r.shareA).toBe(0);
    expect(r.leader).toBe('b');
    expect(r.labelB).toBe('Public');
  });

  it('pushes toward pole B when agreeing with a pole-B statement', () => {
    // OW02 is a public ownership statement (pole B of ownership).
    const r = axis(computeAxes(set, { OW02: 2 }), 'ownership');
    expect(r.shareA).toBe(0);
    expect(r.leader).toBe('b');
  });

  it('balances equal evidence on both poles', () => {
    // Every private and every public statement endorsed equally: means of 2 and 2.
    const r = axis(
      computeAxes(set, { OW01: 2, OW02: 2, OW03: 2, OW04: 2, OW05: 2 }),
      'ownership',
    );
    expect(r.shareA).toBe(50);
    expect(r.leader).toBe('center');
    expect(describeAxis(r)).toBe('Balanced between the two poles.');
  });

  it('weights answers by strength', () => {
    // Private +2 gives a mean of 0.67 across its three statements; public +1 gives 0.5
    // across its two. Share A = 0.67 / 1.17 = 57.
    const r = axis(computeAxes(set, { OW01: 2, OW02: 1 }), 'ownership');
    expect(r.shareA).toBe(57);
    expect(r.shareB).toBe(43);
    expect(r.strength).toBe('Moderate');
    expect(describeAxis(r)).toBe('Moderate lean toward Private.');
  });

  it('does not favour the side with more statements when both sides get equal support', () => {
    // Every statement endorsed equally: the three-statement side must not outweigh the two.
    const r = axis(computeAxes(set, Object.fromEntries(ids.map((id) => [id, 2]))), 'ownership');
    expect(r.shareA).toBe(50);
    expect(r.leader).toBe('center');
  });

  it('keeps the two shares summing to 100 for any answer pattern', () => {
    for (const value of [-2, -1, 1, 2]) {
      const results = computeAxes(set, Object.fromEntries(ids.map((id) => [id, value])));
      for (const r of results) {
        expect(r.shareA + r.shareB).toBe(100);
      }
    }
  });

  it('does not let other axes affect a result', () => {
    const r = axis(computeAxes(set, { DI01: 2 }), 'ownership');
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
