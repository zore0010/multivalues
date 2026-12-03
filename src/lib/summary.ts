import type { AxisResult } from './scoring';

/**
 * Position on the economy (x) and governance (y) plane, each from -1 to 1.
 * x: positive is toward Markets (pole A of economy).
 * y: positive is toward Authority (pole B of governance).
 * Returns null until both axes have at least one committed answer.
 */
export function compassPoint(results: AxisResult[]): { x: number; y: number } | null {
  const economy = results.find((r) => r.id === 'economy');
  const governance = results.find((r) => r.id === 'governance');
  if (!economy || !governance) return null;
  if (economy.leader === 'none' && governance.leader === 'none') return null;

  const x = (economy.shareA - 50) / 50;
  const y = (governance.shareB - 50) / 50;
  return { x, y };
}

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
