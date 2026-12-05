import { describe, it, expect } from 'vitest';
import { REFERENCES, ALL_POLES, referencesFor } from './references';

const all = [
  ...REFERENCES.thinkers,
  ...REFERENCES.countries,
  ...REFERENCES.ideologies,
];

describe('reference data', () => {
  it('has the expected number of entries', () => {
    expect(REFERENCES.thinkers).toHaveLength(53);
    expect(REFERENCES.countries).toHaveLength(67);
    expect(REFERENCES.ideologies).toHaveLength(43);
  });

  it('gives every pole at least three examples in every category', () => {
    for (const pole of ALL_POLES) {
      expect(referencesFor(pole).thinkers.length).toBeGreaterThanOrEqual(3);
      expect(referencesFor(pole).countries.length).toBeGreaterThanOrEqual(3);
      expect(referencesFor(pole).ideologies.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('tags every entry with one to four real, distinct poles', () => {
    for (const entry of all) {
      expect(entry.poles.length).toBeGreaterThanOrEqual(1);
      expect(entry.poles.length).toBeLessThanOrEqual(4);
      expect(new Set(entry.poles).size).toBe(entry.poles.length);
      for (const pole of entry.poles) {
        expect(ALL_POLES).toContain(pole);
      }
    }
  });

  it('keeps the fields each category needs', () => {
    for (const thinker of REFERENCES.thinkers) {
      expect(thinker.dates.trim().length).toBeGreaterThan(0);
    }
    for (const country of REFERENCES.countries) {
      expect(typeof country.period).toBe('string');
    }
  });

  it('gives every entry a unique id', () => {
    const ids = all.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps notes short and free of empty text', () => {
    for (const entry of all) {
      expect(entry.note.trim().length).toBeGreaterThan(10);
      expect(entry.note.length).toBeLessThan(200);
    }
  });

  it('excludes the ideologies that were ruled out', () => {
    const names = REFERENCES.ideologies.map((i) => i.name.toLowerCase()).join(' | ');
    for (const banned of ['fascism', 'nazism', 'white nationalism', 'ethno-nationalism', 'marxism-leninism']) {
      expect(names).not.toContain(banned);
    }
  });
});
