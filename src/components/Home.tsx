import type { AxisResult } from '../lib/scoring';
import { Cross } from './Cross';
import { Glyph } from './Glyph';

interface HomeProps {
  results: AxisResult[];
  answered: number;
  total: number;
  onStart: () => void;
  onContinue: () => void;
  onResults: () => void;
  onRestart: () => void;
}

export function Home({ results, answered, total, onStart, onContinue, onResults, onRestart }: HomeProps) {
  return (
    <section className="home">
      <h1 className="hero">
        Four lines.
        <br />
        Sixty statements.
      </h1>

      <div className="figure home-figure">
        <Cross results={results} showPoints={false} draw />
      </div>

      <p className="lede">
        Agree or disagree with each statement on a seven-point scale. Answers are saved in this
        browser as you go.
      </p>

      <ul className="poles-list">
        {results.map((r) => (
          <li key={r.id}>
            <Glyph id={r.id} />
            <span className="poles-name">{r.name}</span>
            <span className="poles-pair">
              {r.labelA} or {r.labelB}
            </span>
          </li>
        ))}
      </ul>

      <div className="actions">
        {answered === 0 && (
          <button type="button" className="primary" onClick={onStart}>
            Start
          </button>
        )}
        {answered > 0 && answered < total && (
          <button type="button" className="primary" onClick={onContinue}>
            Continue
          </button>
        )}
        {answered === total && (
          <button type="button" className="primary" onClick={onResults}>
            See results
          </button>
        )}
        {answered > 0 && answered < total && (
          <span className="progress-note">{answered} of {total} answered</span>
        )}
        {answered > 0 && (
          <button type="button" className="text-button" onClick={onRestart}>
            Start over
          </button>
        )}
      </div>

      <p className="note">
        A quiz for reflection. It is not a scientific measurement and not voting advice.
      </p>
    </section>
  );
}
