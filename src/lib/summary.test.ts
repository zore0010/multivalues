import { describe, it, expect } from 'vitest';
import raw from '../../data/base-60.json';
import type { QuestionSet } from './types';
import { computeAxes } from './scoring';
import { overallSummary } from './summary';

const set = raw as unknown as QuestionSet;

describe('overallSummary', () => {
  it('asks for answers when nothing is committed', () => {
    expect(overallSummary(computeAxes(set, {}))).toEqual([
      'No committed answers yet. Answer a few statements to see a profile.',
    ]);
  });

  it('names the clearest lean and the most balanced axis', () => {
    // Direction is fully committed toward free markets. Ownership is 67 toward private,
    // the closest of the answered axes to balance.
    const lines = overallSummary(computeAxes(set, { DI01: 3, OW01: 3, OW02: 1 }));
    expect(lines[0]).toContain('Direction');
    expect(lines[0]).toContain('Free market');
    expect(lines[1]).toBe('You are closest to balance on Ownership.');
  });

  it('names whichever pole leads, not a fixed side', () => {
    const lines = overallSummary(computeAxes(set, { OW02: 3 }));
    expect(lines[0]).toContain('Ownership');
    expect(lines[0]).toContain('Public');
  });
});
