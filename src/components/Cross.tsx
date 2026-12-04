import { crossGeometry, type CrossAxis } from '../lib/cross';
import type { AxisResult } from '../lib/scoring';
import { poleTone, poleId } from '../lib/palette';

const SIZE = 340;
const CENTER = SIZE / 2;
const RADIUS = 118;
/** Space around the drawing for pole labels, so none are clipped at the edges. */
const PAD = 44;

interface CrossProps {
  /** Axis results. Labels come from here; positions come from the answers. */
  results: AxisResult[];
  /** Show your marks and the shape. Off on the home page, where the instrument is empty. */
  showPoints?: boolean;
  /** Draw the lines in once on load. Used on the home page only. */
  draw?: boolean;
}

function labelPlace(end: { dir: { x: number; y: number } }) {
  const gap = 16;
  const x = CENTER + end.dir.x * (RADIUS + gap);
  const y = CENTER + end.dir.y * (RADIUS + gap);
  const anchor: 'start' | 'end' | 'middle' =
    end.dir.x > 0.3 ? 'start' : end.dir.x < -0.3 ? 'end' : 'middle';
  const shift = end.dir.y > 0.3 ? 14 : end.dir.y < -0.3 ? -4 : 5;
  return { x, y: y + shift, anchor };
}

export function Cross({ results, showPoints = true, draw = false }: CrossProps) {
  const geometry = crossGeometry(results, CENTER, RADIUS);

  return (
    <svg
      className={draw ? 'cross draw' : 'cross'}
      viewBox={`${-PAD} ${-PAD} ${SIZE + 2 * PAD} ${SIZE + 2 * PAD}`}
      role="img"
      aria-label={showPoints ? describe(geometry.axes) : 'Four axes, each with two poles.'}
    >
      {geometry.axes.map((a, i) => (
        <line
          key={a.id}
          className="cross-line"
          x1={a.poleB.at.x}
          y1={a.poleB.at.y}
          x2={a.poleA.at.x}
          y2={a.poleA.at.y}
          style={draw ? { animationDelay: `${i * 90}ms` } : undefined}
        />
      ))}

      {geometry.axes.map((a) => {
        const pa = labelPlace(a.poleA);
        const pb = labelPlace(a.poleB);
        return (
          <g key={`${a.id}-labels`}>
            <text x={pa.x} y={pa.y} textAnchor={pa.anchor} className="pole" style={{ fill: poleTone(a.id, 'a') }}>{a.poleA.label}</text>
            <text x={pb.x} y={pb.y} textAnchor={pb.anchor} className="pole" style={{ fill: poleTone(a.id, 'b') }}>{a.poleB.label}</text>
          </g>
        );
      })}

      {showPoints && geometry.shape && (
        <polygon
          className="shape"
          points={geometry.shape.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')}
        />
      )}

      {showPoints &&
        geometry.axes.map((a, i) => {
          if (!a.committed) return null;
          const lead = results[i].shareA >= 50 ? 'a' : 'b';
          return (
            <circle
              key={`${a.id}-mark`}
              className="mark"
              cx={a.point.x}
              cy={a.point.y}
              r={7}
              style={{ fill: poleTone(a.id, lead) }}
              data-pole={poleId(a.id, lead)}
            />
          );
        })}
    </svg>
  );
}

function describe(axes: CrossAxis[]): string {
  const parts = axes.map((a) => {
    const pct = Math.round(((a.point.x - CENTER) / RADIUS + 1) * 50);
    return `${a.name}: ${a.poleA.label} ${pct}%`;
  });
  return `Your position on four axes. ${parts.join('. ')}.`;
}
