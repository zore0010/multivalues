import type { AxisResult } from './scoring';
import { shareForPole } from './scoring';
import { POLE_AXIS, POLE_LABEL } from './palette';
import type { ReferenceEntry, References } from './references';

export interface PoleMatch {
  pole: string;
  label: string;
  /** Your share on that pole. */
  share: number;
}

export interface Match<T extends ReferenceEntry> {
  entry: T;
  /** Average of your shares on the poles the entry is tagged with, 0 to 100. */
  fit: number;
  /** How many of those poles you actually lean toward. */
  agree: number;
  /** One entry per tagged axis the profile has an answer for. */
  poles: PoleMatch[];
}

/**
 * Ranks reference entries against a whole profile.
 *
 * An entry is only ranked when it takes a position on at least two axes the
 * person has answered, so a single tag cannot produce a perfect "match".
 * Fit is the average of the person's shares on those poles: 50 means the
 * person is neutral across the entry's positions, 100 means they lean fully
 * toward every one of them.
 */
export function rankMatches<T extends ReferenceEntry>(
  entries: T[],
  results: AxisResult[],
  limit = 6,
): Match<T>[] {
  const byId = new Map(results.map((r) => [r.id, r]));

  const ranked: Match<T>[] = [];
  for (const entry of entries) {
    const poles: PoleMatch[] = [];
    for (const pole of entry.poles) {
      const axisId = POLE_AXIS[pole];
      const result = axisId ? byId.get(axisId) : undefined;
      if (!result || result.leader === 'none') continue;
      const share = shareForPole(result, pole);
      if (share === null) continue;
      poles.push({ pole, label: POLE_LABEL[pole] ?? pole, share });
    }
    if (poles.length < 2) continue;

    const fit = Math.round(poles.reduce((sum, p) => sum + p.share, 0) / poles.length);
    const agree = poles.filter((p) => p.share > 50).length;
    ranked.push({ entry, fit, agree, poles });
  }

  return ranked
    .sort((a, b) => b.fit - a.fit || b.poles.length - a.poles.length || a.entry.name.localeCompare(b.entry.name))
    .slice(0, limit);
}

/** Split ranked entries into the card row and the compact remainder. */
export function splitRanked<T extends ReferenceEntry>(ranked: Match<T>[], cards = 3) {
  return {
    cards: ranked.slice(0, cards),
    more: ranked.slice(cards),
  };
}

/** Top matches in each category, ready for the results page. */
export function topMatches(references: References, results: AxisResult[], limit = 6) {
  return {
    ideologies: rankMatches(references.ideologies, results, limit),
    thinkers: rankMatches(references.thinkers, results, limit),
    countries: rankMatches(references.countries, results, limit),
  };
}
