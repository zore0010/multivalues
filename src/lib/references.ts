import raw from '../../data/references.json';
import { ALL_POLES as POLES } from './palette';

export interface ReferenceEntry {
  id: string;
  name: string;
  /** The poles this entry is associated with. At least one. */
  poles: string[];
  note: string;
}

export interface Thinker extends ReferenceEntry {
  dates: string;
}

export interface CountryExample extends ReferenceEntry {
  period: string;
}

export interface Ideology extends ReferenceEntry {}

export interface References {
  thinkers: Thinker[];
  countries: CountryExample[];
  ideologies: Ideology[];
}

const DATA = raw as unknown as References;

export const REFERENCES: References = DATA;

/** Every pole id that appears in an axis, in order. */
export const ALL_POLES: string[] = POLES;

/** Every entry tagged with one pole. */
export function referencesFor(poleId: string): References {
  const tagged = (entry: ReferenceEntry) => entry.poles.includes(poleId);
  return {
    thinkers: DATA.thinkers.filter(tagged),
    countries: DATA.countries.filter(tagged),
    ideologies: DATA.ideologies.filter(tagged),
  };
}
