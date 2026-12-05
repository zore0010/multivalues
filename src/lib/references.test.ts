import { describe, it, expect } from 'vitest';
import { REFERENCES, ALL_POLES, referencesFor } from './references';

const all = [
  ...REFERENCES.thinkers,
  ...REFERENCES.countries,
  ...REFERENCES.ideologies,
];

describe('reference data', () => {
  it('has the approved number of entries', () => {
    expect(REFERENCES.thinkers).toHaveLength(32);
    expect(REFERENCES.countries).toHaveLength(40);
    expect(REFERENCES.ideologies).toHaveLength(32);
  });

  it('gives every thinker and ideology four entries per pole', () => {
    for (const pole of ALL_POLES) {
      expect(referencesFor(pole).thinkers).toHaveLength(4);
      expect(referencesFor(pole).ideologies).toHaveLength(4);
    }
  });

  it('gives every pole at least four country examples', () => {
    for (const pole of ALL_POLES) {
      expect(referencesFor(pole).countries.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('tags every entry with a real pole', () => {
    for (const entry of all) {
      expect(ALL_POLES).toContain(entry.pole);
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
