import type { AxisResult } from './scoring';
import { AXIS_GROUP, POLE_ICON, POLE_LABEL } from './palette';

export interface Vec {
  x: number;
  y: number;
}

/** Twelve axes, 30 degrees apart, first one pointing up. */
const STEP = 30;
const FIRST = -90;
/** Padding between a group's last axis and the arc end, in degrees. */
const ARC_PAD = 11;

export interface WheelSpoke {
  id: string;
  name: string;
  /** Fixed angle of the axis, 0 = right, 90 = down. Pole A points this way. */
  angle: number;
  /** Angle of the pole you lean toward: the axis angle, or its opposite. */
  tipAngle: number;
  /** Which side leads. Null when the axis has no committed answers. */
  side: 'a' | 'b' | null;
  /** Leading pole, if any. */
  pole: string | null;
  poleLabel: string | null;
  icon: string | null;
  share: number;
  /** 0 at the hub, 1 at the outer guide ring. */
  lean: number;
  tip: Vec;
  tipRadius: number;
}

export interface WheelArc {
  group: string;
  start: number;
  end: number;
  path: string;
}

export interface WheelGeometry {
  center: Vec;
  /** Radius of the outer guide ring, where a full lean lands. */
  radius: number;
  arcRadius: number;
  spokes: WheelSpoke[];
  arcs: WheelArc[];
}

export function pointAt(center: Vec, radius: number, degrees: number): Vec {
  const rad = (degrees * Math.PI) / 180;
  return { x: center.x + Math.cos(rad) * radius, y: center.y + Math.sin(rad) * radius };
}

function arcPath(center: Vec, radius: number, start: number, end: number): string {
  const from = pointAt(center, radius, start);
  const to = pointAt(center, radius, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${from.x.toFixed(2)} ${from.y.toFixed(2)} A ${radius} ${radius} 0 ${large} 1 ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
}

/**
 * Turns axis results into the twelve-spoke wheel. Pure geometry, so the on-screen
 * SVG and the exported image draw exactly the same picture.
 */
export function wheelGeometry(results: AxisResult[], center: Vec, radius: number): WheelGeometry {
  // A no-answer axis sits at the hub. A committed axis moves out with its lean.
  const hub = radius * 0.22;

  const spokes = results.map((r, i): WheelSpoke => {
    const angle = FIRST + i * STEP;
    const side: 'a' | 'b' | null =
      r.leader === 'a' ? 'a' : r.leader === 'b' ? 'b' : null;
    const tipAngle = side === 'b' ? angle + 180 : angle;
    const lean = Math.abs(r.shareA - 50) / 50;
    const tipRadius = side ? hub + lean * (radius - hub) : hub;
    const pole = side === 'a' ? r.poleA : side === 'b' ? r.poleB : null;

    return {
      id: r.id,
      name: r.name,
      angle,
      tipAngle,
      side,
      pole,
      poleLabel: pole ? POLE_LABEL[pole] ?? pole : null,
      icon: pole ? POLE_ICON[pole] ?? null : null,
      share: side === 'b' ? r.shareB : r.shareA,
      lean,
      tip: pointAt(center, tipRadius, tipAngle),
      tipRadius,
    };
  });

  // One arc per contiguous run of axes from the same group.
  const arcs: WheelArc[] = [];
  let runStart = 0;
  for (let i = 1; i <= results.length; i++) {
    const group = AXIS_GROUP[results[runStart]?.id] ?? 'economy';
    const next = i < results.length ? AXIS_GROUP[results[i].id] ?? 'economy' : null;
    if (next !== group) {
      const start = FIRST + runStart * STEP - ARC_PAD;
      const end = FIRST + (i - 1) * STEP + ARC_PAD;
      arcs.push({ group, start, end, path: arcPath(center, radius * 1.26, start, end) });
      runStart = i;
    }
  }

  return { center, radius, arcRadius: radius * 1.26, spokes, arcs };
}
