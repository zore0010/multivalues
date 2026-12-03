import type { AxisDef } from '../lib/types';
import { visualFor } from '../lib/axes';

interface HomeProps {
  axes: Record<string, AxisDef>;
  answered: number;
  total: number;
  onStart: () => void;
  onContinue: () => void;
  onResults: () => void;
  onRestart: () => void;
}

export function Home({ axes, answered, total, onStart, onContinue, onResults, onRestart }: HomeProps) {
  return (
    <section className="home">
      <h1 className="hero">Four axes, sixty statements.</h1>
      <p className="lede">
        Answer each statement on a seven-point scale. Your answers are saved in this browser after
        every answer, so you can stop and come back later.
      </p>

      <ul className="axis-grid" aria-label="The four axes">
        {Object.entries(axes).map(([id, axis]) => {
          const { icon: Icon, token } = visualFor(id);
          const [poleA, poleB] = axis.poles.map((p) => axis.labels[p]);
          return (
            <li key={id} className="axis-card" style={{ '--tone': token } as React.CSSProperties}>
              <span className="axis-chip" aria-hidden="true">
                <Icon size={20} strokeWidth={1.75} />
              </span>
              <h2 className="axis-card-name">{axis.name}</h2>
              <div className="spectrum" aria-hidden="true">
                <span className="spectrum-label">{poleA}</span>
                <span className="spectrum-track">
                  <span className="spectrum-mid" />
                </span>
                <span className="spectrum-label">{poleB}</span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="actions">
        {answered === 0 && (
          <button type="button" className="primary" onClick={onStart}>
            Start the test
          </button>
        )}
        {answered > 0 && answered < total && (
          <button type="button" className="primary" onClick={onContinue}>
            Continue, {answered} of {total} answered
          </button>
        )}
        {answered === total && (
          <button type="button" className="primary" onClick={onResults}>
            See your results
          </button>
        )}
        {answered > 0 && (
          <button type="button" className="text-button" onClick={onRestart}>
            Start over
          </button>
        )}
      </div>

      <p className="note">
        This is a quiz for reflection. It is not a scientific measurement and not voting advice.
      </p>
    </section>
  );
}
