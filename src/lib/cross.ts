import type { AxisResult } from './scoring';

export interface Vec {
  x: number;
  y: number;
}

/**
 * Where pole A of each axis points, in degrees on the page (0 = right, 90 = down).
 * Pole B sits at the opposite end of the same line.
 */
export const AXIS_ANGLE: Record<string, number> = {
  economy: 0, // Markets to the right, Equality to the left
  society: 45, // Tradition to the lower right, Progress to the upper left
  governance: 90, // Liberty below, Authority above
  scope: 135, // National to the lower left, Global to the upper right
};

export interface PoleEnd {
  label: string;
  at: Vec;
  /** Unit vector pointing out from the centre, used to place the label. */
  dir: Vec;
}

export interface CrossAxis {
  id: string;
  name: string;
  poleA: PoleEnd;
  poleB: PoleEnd;
  /** Your position on the line. The centre when there is no committed answer. */
  point: Vec;
  committed: boolean;
}

export interface CrossGeometry {
  center: Vec;
  radius: number;
  axes: CrossAxis[];
  /** Points joined in axis order. Null when no axis has a committed answer. */
  shape: Vec[] | null;
}

/**
 * Turns axis results into positions on the cross. Pure geometry, so the
 * on-screen SVG and the exported image draw exactly the same picture.
 */
export function crossGeometry(
  results: AxisResult[],
  center: number,
  radius: number,
): CrossGeometry {
  const axes = results.map((r): CrossAxis => {
    const rad = ((AXIS_ANGLE[r.id] ?? 0) * Math.PI) / 180;
    const dir = { x: Math.cos(rad), y: Math.sin(rad) };
    const at = (s: number): Vec => ({ x: center + dir.x * radius * s, y: center + dir.y * radius * s });

    // s runs from -1 (pole B end) to 1 (pole A end). t = shareA / 100 maps to s = 2t - 1.
    const t = r.shareA / 100;
    const committed = r.leader !== 'none';

    return {
      id: r.id,
      name: r.name,
      poleA: { label: r.labelA, at: at(1), dir },
      poleB: { label: r.labelB, at: at(-1), dir: { x: -dir.x, y: -dir.y } },
      point: at(2 * t - 1),
      committed,
    };
  });

  const anyCommitted = axes.some((a) => a.committed);
  return {
    center: { x: center, y: center },
    radius,
    axes,
    shape: anyCommitted ? axes.map((a) => a.point) : null,
  };
}
