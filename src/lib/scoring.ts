import type { QuestionSet } from './types';

/** Seven-point scale, top to bottom in the quiz. Values are signed: positive means agreement. */
export const SCALE = [
  { value: 3, label: 'Strongly agree' },
  { value: 2, label: 'Agree' },
  { value: 1, label: 'Somewhat agree' },
  { value: 0, label: 'Neutral' },
  { value: -1, label: 'Somewhat disagree' },
  { value: -2, label: 'Disagree' },
  { value: -3, label: 'Strongly disagree' },
] as const;

/** Same options in the quiz's top-to-bottom order, answered by keys 1 to 7. */
export const DIAL_ORDER = [...SCALE];

export type Answers = Record<string, number>;

export type Leader = 'a' | 'b' | 'center' | 'none';
export type Strength = 'Centrist' | 'Moderate' | 'Strong' | 'Very strong' | 'Neutral';

export interface AxisResult {
  id: string;
  name: string;
  /** Pole id on side A, e.g. 'private'. */
  poleA: string;
  /** Pole id on side B, e.g. 'public'. */
  poleB: string;
  labelA: string;
  labelB: string;
  /** Integer share for pole A. Pole B is 100 - shareA. */
  shareA: number;
  shareB: number;
  leader: Leader;
  strength: Strength;
  answered: number;
  total: number;
}

/**
 * Strength band for the leading pole's share (see docs/scoring.md).
 * Boundaries are inclusive on the lower band: 55 is Centrist, 65 is Moderate, 80 is Strong.
 */
export function strengthFor(share: number): Strength {
  if (share <= 55) return 'Centrist';
  if (share <= 65) return 'Moderate';
  if (share <= 80) return 'Strong';
  return 'Very strong';
}

/**
 * Two-pole split per axis, as in docs/scoring.md.
 *
 * Each pole's evidence is averaged over the statements tagged to it, so an axis
 * written with three statements on one pole and two on the other does not
 * favour the larger side when someone agrees with everything.
 */
export function computeAxes(set: QuestionSet, answers: Answers): AxisResult[] {
  return Object.entries(set.axes).map(([id, def]) => {
    const [poleA, poleB] = def.poles;
    let a = 0;
    let b = 0;
    let countA = 0;
    let countB = 0;
    let answered = 0;
    let total = 0;

    for (const q of set.questions) {
      if (q.axis !== id) continue;
      total += 1;
      if (q.agree_pole === poleA) countA += 1;
      else countB += 1;

      const v = answers[q.id];
      if (typeof v !== 'number') continue;
      answered += 1;

      const towardAgreed = Math.max(v, 0);
      const towardOpposed = Math.max(-v, 0);
      if (q.agree_pole === poleA) {
        a += towardAgreed;
        b += towardOpposed;
      } else {
        b += towardAgreed;
        a += towardOpposed;
      }
    }

    const meanA = countA === 0 ? 0 : a / countA;
    const meanB = countB === 0 ? 0 : b / countB;
    const sum = meanA + meanB;
    const shareA = sum === 0 ? 50 : Math.round((meanA / sum) * 100);
    const shareB = 100 - shareA;
    const leader: Leader =
      sum === 0 ? 'none' : shareA > 50 ? 'a' : shareA < 50 ? 'b' : 'center';
    const strength: Strength = sum === 0 ? 'Neutral' : strengthFor(Math.max(shareA, shareB));

    return {
      id,
      name: def.name,
      poleA,
      poleB,
      labelA: def.labels[poleA],
      labelB: def.labels[poleB],
      shareA,
      shareB,
      leader,
      strength,
      answered,
      total,
    };
  });
}

/** Your share on one pole of an axis, whichever side it is on. */
export function shareForPole(result: AxisResult, pole: string): number | null {
  if (pole === result.poleA) return result.shareA;
  if (pole === result.poleB) return result.shareB;
  return null;
}

/** The pole you lean toward on one axis, or null when there is no lean. */
export function leadingPole(result: AxisResult): string | null {
  if (result.leader === 'a') return result.poleA;
  if (result.leader === 'b') return result.poleB;
  return null;
}

/** How lopsided an axis is, from 0 (50/50) to 1 (100/0). */
export function leanStrength(result: AxisResult): number {
  return Math.abs(result.shareA - 50) / 50;
}

/** One plain sentence describing an axis result. */
export function describeAxis(r: AxisResult): string {
  if (r.leader === 'none') return 'Neutral on this axis. No committed answers.';
  if (r.leader === 'center') return 'Balanced between the two poles.';
  const lean = r.leader === 'a' ? r.labelA : r.labelB;
  if (r.strength === 'Centrist') return `Centrist, slightly toward ${lean}.`;
  return `${r.strength} lean toward ${lean}.`;
}
