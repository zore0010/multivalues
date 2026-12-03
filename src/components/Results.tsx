import type { CSSProperties } from 'react';
import { describeAxis, type AxisResult } from '../lib/scoring';

interface ResultsProps {
  axes: AxisResult[];
  onBack: () => void;
  onRestart: () => void;
}

export function Results({ axes, onBack, onRestart }: ResultsProps) {
  return (
    <section className="results">
      <h1 className="title">Your results</h1>
      <p className="lede">
        Each axis shows how your answers split between its two poles. The two shares always add up
        to 100 percent.
      </p>

      {axes.map((r) => (
        <section key={r.id} className="axis" aria-labelledby={`axis-${r.id}`}>
          <h2 id={`axis-${r.id}`}>{r.name}</h2>

          <div
            className="line"
            style={{ '--a': `${r.shareA}%` } as CSSProperties}
            role="img"
            aria-label={`${r.labelA} ${r.shareA} percent, ${r.labelB} ${r.shareB} percent`}
          >
            <span className="fill fill-a" />
            <span className="fill fill-b" />
            <span className="marker" />
          </div>

          <div className="poles" aria-hidden="true">
            <span>
              <strong>{r.labelA}</strong> {r.shareA}%
            </span>
            <span>
              {r.shareB}% <strong>{r.labelB}</strong>
            </span>
          </div>

          <p className="band">{describeAxis(r)}</p>
        </section>
      ))}

      <div className="nav">
        <button type="button" className="text-button" onClick={onBack}>
          Review answers
        </button>
        <button type="button" className="text-button" onClick={onRestart}>
          Start over
        </button>
      </div>

      <p className="note">
        This is a quiz for reflection. It is not a scientific measurement and not voting advice.
      </p>
    </section>
  );
}
