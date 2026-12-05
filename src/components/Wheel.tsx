import { wheelGeometry, pointAt, type WheelGeometry } from '../lib/wheel';
import type { AxisResult } from '../lib/scoring';
import { AXIS_ICON, groupTone, poleTone } from '../lib/palette';
import { iconInner } from './Icon';

const SIZE = 400;
const CENTER = SIZE / 2;
/** Where a full lean lands. The group arcs sit a little further out. */
const RADIUS = 138;
const HUB = RADIUS * 0.22;

interface WheelProps {
  /** Axis results. Positions and icons come from here. */
  results: AxisResult[];
  /** Show the answer tips. Off on the home page, where the instrument is empty. */
  showPoints?: boolean;
  /** Draw the spokes in once on load. Used on the home page only. */
  draw?: boolean;
}

function SvgIcon({
  name,
  x,
  y,
  size,
  color,
}: {
  name: string;
  x: number;
  y: number;
  size: number;
  color: string;
}) {
  // The Icon component wraps its own <svg>; inside the wheel we need x/y placement.
  return (
    <svg
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="currentColor"
      style={{ color }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: iconInner(name) }}
    />
  );
}

export function Wheel({ results, showPoints = true, draw = false }: WheelProps) {
  const g = wheelGeometry(results, { x: CENTER, y: CENTER }, RADIUS);
  const tips = showPoints ? g.spokes.filter((s) => s.side) : [];

  return (
    <svg
      className={draw ? 'wheel draw' : 'wheel'}
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      role="img"
      aria-label={showPoints ? describe(g) : 'Twelve axes, each with two poles.'}
    >
      <circle cx={CENTER} cy={CENTER} r={HUB} className="wheel-guide" />
      <circle cx={CENTER} cy={CENTER} r={RADIUS} className="wheel-guide" />

      {g.arcs.map((arc) => (
        <path
          key={arc.group}
          className="wheel-arc"
          d={arc.path}
          style={{ stroke: groupToneFromName(arc.group) }}
        />
      ))}

      {g.spokes.map((s, i) => {
        // On the results page an unanswered axis is a stub at the hub; on the home page
        // every spoke runs to the rim so the instrument reads as a complete set.
        const end = showPoints
          ? s.side
            ? s.tip
            : pointAt({ x: CENTER, y: CENTER }, HUB, s.angle)
          : pointAt({ x: CENTER, y: CENTER }, RADIUS, s.angle);
        return (
          <line
            key={s.id}
            className="wheel-spoke"
            x1={CENTER}
            y1={CENTER}
            x2={end.x}
            y2={end.y}
            pathLength={1}
            style={{
              stroke: showPoints && s.side ? poleTone(s.id, s.side) : 'var(--rule)',
              animationDelay: `${i * 45}ms`,
            }}
          />
        );
      })}

      {tips.map((s) => {
        const tone = poleTone(s.id, s.side === 'b' ? 'b' : 'a');
        return (
          <g key={`${s.id}-tip`} className="wheel-tip">
            <circle cx={s.tip.x} cy={s.tip.y} r={16} fill="var(--paper)" />
            <circle
              cx={s.tip.x}
              cy={s.tip.y}
              r={16}
              fill={tone}
              fillOpacity={0.16}
              stroke={tone}
              strokeWidth={1.5}
            />
            <SvgIcon
              name={s.icon ?? ''}
              x={s.tip.x}
              y={s.tip.y}
              size={22}
              color={tone}
            />
          </g>
        );
      })}

      {!showPoints &&
        g.spokes.map((s) => {
          const at = pointAt({ x: CENTER, y: CENTER }, RADIUS, s.angle);
          return (
            <SvgIcon
              key={`${s.id}-axis`}
              name={AXIS_ICON[s.id] ?? ''}
              x={at.x}
              y={at.y}
              size={26}
              color={groupTone(s.id)}
            />
          );
        })}

      <circle cx={CENTER} cy={CENTER} r={4} className="wheel-hub" />
    </svg>
  );
}

function groupToneFromName(group: string): string {
  return `var(--group-${group})`;
}

function describe(g: WheelGeometry): string {
  const parts = g.spokes
    .filter((s) => s.pole && s.poleLabel)
    .map((s) => `${s.name}: ${s.share}% toward ${s.poleLabel}`);
  if (parts.length === 0) return 'No committed answers yet.';
  return `Your position on twelve axes. ${parts.join('. ')}.`;
}
