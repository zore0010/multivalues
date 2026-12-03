import type { QuestionSet } from './types';

/** Seven-point scale. Values are signed: positive means agreement. */
export const SCALE = [
  { value: 3, label: 'Strongly agree' },
  { value: 2, label: 'Agree' },
  { value: 1, label: 'Somewhat agree' },
  { value: 0, label: 'Neutral' },
  { value: -1, label: 'Somewhat disagree' },
  { value: -2, label: 'Disagree' },
  { value: -3, label: 'Strongly disagree' },
] as const;

/** Same options ordered left to right on the dial: strongly disagree first, keys 1 to 7. */
export const DIAL_ORDER = [...SCALE].reverse();

export type Answers = Record<string, number>;

export type Leader = 'a' | 'b' | 'center' | 'none';
export type Strength = 'Centrist' | 'Moderate' | 'Strong' | 'Very strong' | 'Neutral';

export interface AxisResult {
  id: string;
  name: string;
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
 * For a statement with value v: agreement (v > 0) pushes toward its agree_pole,
 * disagreement (v < 0) pushes toward the opposite pole, and neutral (0) adds nothing.
 */
export function computeAxes(set: QuestionSet, answers: Answers): AxisResult[] {
  return Object.entries(set.axes).map(([id, def]) => {
    const [poleA, poleB] = def.poles;
    let a = 0;
    let b = 0;
    let answered = 0;
    let total = 0;

    for (const q of set.questions) {
      if (q.axis !== id) continue;
      total += 1;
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

    const sum = a + b;
    const shareA = sum === 0 ? 50 : Math.round((a / sum) * 100);
    const shareB = 100 - shareA;
    const leader: Leader =
      sum === 0 ? 'none' : shareA > 50 ? 'a' : shareA < 50 ? 'b' : 'center';
    const strength: Strength = sum === 0 ? 'Neutral' : strengthFor(Math.max(shareA, shareB));

    return {
      id,
      name: def.name,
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

/** One plain sentence describing an axis result. */
export function describeAxis(r: AxisResult): string {
  if (r.leader === 'none') return 'Neutral on this axis. No committed answers.';
  if (r.leader === 'center') return 'Balanced between the two poles.';
  const lean = r.leader === 'a' ? r.labelA : r.labelB;
  if (r.strength === 'Centrist') return `Centrist, slightly toward ${lean}.`;
  return `${r.strength} lean toward ${lean}.`;
}
