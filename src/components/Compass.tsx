interface CompassProps {
  point: { x: number; y: number } | null;
}

/** Economy (left to right) against governance (bottom to top). Both axes run from -1 to 1. */
export function Compass({ point }: CompassProps) {
  const c = 150;
  const r = 110;
  const label = point
    ? `Your position: ${point.x >= 0 ? 'toward Markets' : 'toward Equality'} on economy, ${
        point.y >= 0 ? 'toward Authority' : 'toward Liberty'
      } on governance.`
    : 'No position yet. Answer more statements on economy and governance.';

  return (
    <svg className="compass" viewBox="0 0 300 300" role="img" aria-label={label}>
      <rect x={c - r} y={c - r} width={2 * r} height={2 * r} className="compass-field" />
      <circle cx={c} cy={c} r={r / 2} className="compass-ring" />
      <circle cx={c} cy={c} r={r} className="compass-ring" />
      <line x1={c} y1={c - r} x2={c} y2={c + r} className="compass-axis" />
      <line x1={c - r} y1={c} x2={c + r} y2={c} className="compass-axis" />

      <text x={c} y={22} className="compass-label" textAnchor="middle">Authority</text>
      <text x={c} y={292} className="compass-label" textAnchor="middle">Liberty</text>
      <text x={4} y={c + 5} className="compass-label" textAnchor="start">Equality</text>
      <text x={296} y={c + 5} className="compass-label" textAnchor="end">Markets</text>

      {point && (
        <circle
          cx={c + point.x * r}
          cy={c - point.y * r}
          r={9}
          className="compass-point"
        />
      )}
    </svg>
  );
}
