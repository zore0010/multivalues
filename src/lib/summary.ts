import type { AxisResult } from './scoring';

/**
 * Two neutral sentences that summarise the profile. They name the strongest
 * lean and the most balanced axis. They never assign a label to the person.
 */
export function overallSummary(results: AxisResult[]): string[] {
  const committed = results.filter((r) => r.leader !== 'none');
  if (committed.length === 0) {
    return ['No committed answers yet. Answer a few statements to see a profile.'];
  }

  const byStrength = [...committed].sort(
    (a, b) => Math.abs(b.shareA - 50) - Math.abs(a.shareA - 50),
  );
  const strongest = byStrength[0];
  const balanced = byStrength[byStrength.length - 1];

  const lines: string[] = [];
  if (strongest.leader === 'center') {
    lines.push('Your answers are balanced on every axis you have answered.');
  } else {
    const lean = strongest.leader === 'a' ? strongest.labelA : strongest.labelB;
    lines.push(
      `Your clearest lean is on ${strongest.name}, toward ${lean} (${strongest.strength.toLowerCase()}).`,
    );
  }

  if (balanced.id !== strongest.id) {
    lines.push(`You are closest to balance on ${balanced.name}.`);
  }
  return lines;
}
