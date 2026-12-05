import raw from '../../data/references.json';
import { AXIS_POLES } from './palette';

export interface Thinker {
  id: string;
  name: string;
  dates: string;
  pole: string;
  note: string;
}

export interface CountryExample {
  id: string;
  name: string;
  period: string;
  pole: string;
  note: string;
}

export interface Ideology {
  id: string;
  name: string;
  pole: string;
  note: string;
}

export interface References {
  thinkers: Thinker[];
  countries: CountryExample[];
  ideologies: Ideology[];
}

const DATA = raw as unknown as References;

export const REFERENCES: References = DATA;

/** Every pole id that appears in an axis, in order. */
export const ALL_POLES: string[] = Object.values(AXIS_POLES).flat();

/** The references tagged with one pole. */
export function referencesFor(poleId: string): References {
  return {
    thinkers: DATA.thinkers.filter((t) => t.pole === poleId),
    countries: DATA.countries.filter((c) => c.pole === poleId),
    ideologies: DATA.ideologies.filter((i) => i.pole === poleId),
  };
}
