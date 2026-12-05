export interface SavedProgress {
  answers: Record<string, number>;
  index: number;
}

// v3: the quiz moved from a seven-point to a five-point scale, so v2 values must not load.
const KEY = 'multivalues:base-60:progress:v3';

/**
 * Reads saved progress. Anything malformed is ignored, so a corrupted
 * entry never blocks the app: the test simply starts fresh.
 */
export function loadProgress(validIds: Set<string>, total: number): SavedProgress | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    const { answers: rawAnswers, index: rawIndex } = parsed as {
      answers?: unknown;
      index?: unknown;
    };

    const answers: Record<string, number> = {};
    if (rawAnswers && typeof rawAnswers === 'object') {
      for (const [id, value] of Object.entries(rawAnswers as Record<string, unknown>)) {
        if (
          validIds.has(id) &&
          typeof value === 'number' &&
          Number.isInteger(value) &&
          value >= -2 &&
          value <= 2
        ) {
          answers[id] = value;
        }
      }
    }

    const index =
      typeof rawIndex === 'number' && Number.isInteger(rawIndex)
        ? Math.min(Math.max(rawIndex, 0), total - 1)
        : 0;

    return { answers, index };
  } catch {
    return null;
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage can be unavailable (private mode, quota). The test keeps working in memory.
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear if storage is unavailable.
  }
}
