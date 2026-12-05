import type { AxisResult } from '../lib/scoring';
import { AXIS_ICON, groupTone, poleTone } from '../lib/palette';
import { Wheel } from './Wheel';
import { Icon } from './Icon';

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
        Twelve axes.
        <br />
        Sixty statements.
      </h1>

      <div className="figure home-figure">
        <Wheel results={results} showPoints={false} draw />
      </div>

      <p className="lede">
        Agree or disagree with each statement on a seven-point scale. Answers are saved in this
        browser as you go.
      </p>

      <ul className="poles-list">
        {results.map((r) => (
          <li key={r.id}>
            <span className="axis-icon" style={{ color: groupTone(r.id) }}>
              <Icon name={AXIS_ICON[r.id]} size={26} />
            </span>
            <span className="poles-name">{r.name}</span>
            <span className="poles-pair">
              <span style={{ color: poleTone(r.id, 'a') }}>{r.labelA}</span>
              {' or '}
              <span style={{ color: poleTone(r.id, 'b') }}>{r.labelB}</span>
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
