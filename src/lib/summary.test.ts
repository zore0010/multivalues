import { describe, it, expect } from 'vitest';
import raw from '../../data/base-60.json';
import type { QuestionSet } from './types';
import { computeAxes } from './scoring';
import { compassPoint, overallSummary } from './summary';

const set = raw as unknown as QuestionSet;

describe('compassPoint', () => {
  it('is null before any committed answer', () => {
    expect(compassPoint(computeAxes(set, {}))).toBeNull();
  });

  it('places a markets endorsement to the right and authority to the top', () => {
    // E01 agrees with markets; G02 agrees with authority.
    const p = compassPoint(computeAxes(set, { E01: 3, G02: 3 }));
    expect(p).not.toBeNull();
    expect(p!.x).toBe(1);
    expect(p!.y).toBe(1);
  });

  it('puts equality to the left and liberty to the bottom', () => {
    // E02 agrees with equality; G01 agrees with liberty.
    const p = compassPoint(computeAxes(set, { E02: 3, G01: 3 }));
    expect(p!.x).toBe(-1);
    expect(p!.y).toBe(-1);
  });

  it('stays within the unit square', () => {
    const values = [-3, -1, 0, 1, 3];
    for (const v of values) {
      const answers = Object.fromEntries(set.questions.map((q) => [q.id, v]));
      const p = compassPoint(computeAxes(set, answers));
      if (v === 0) {
        expect(p).toBeNull();
        continue;
      }
      expect(Math.abs(p!.x)).toBeLessThanOrEqual(1);
      expect(Math.abs(p!.y)).toBeLessThanOrEqual(1);
    }
  });
});

describe('overallSummary', () => {
  it('asks for answers when nothing is committed', () => {
    expect(overallSummary(computeAxes(set, {}))).toEqual([
      'No committed answers yet. Answer a few statements to see a profile.',
    ]);
  });

  it('names the clearest lean and the most balanced axis', () => {
    // Governance is fully committed toward authority (share 100 on its own), so it leads.
    // Economy is only 75 toward markets, the closest of the answered axes to balance.
    const lines = overallSummary(computeAxes(set, { E01: 3, E02: 1, G02: 3 }));
    expect(lines[0]).toContain('Governance');
    expect(lines[0]).toContain('Authority');
    expect(lines[1]).toBe('You are closest to balance on Economy.');
  });
});
