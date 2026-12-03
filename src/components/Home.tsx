import type { AxisDef } from '../lib/types';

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

      <dl className="axes-list">
        {Object.entries(axes).map(([id, axis]) => (
          <div key={id}>
            <dt>{axis.name}</dt>
            <dd>
              {axis.labels[axis.poles[0]]} or {axis.labels[axis.poles[1]]}
            </dd>
          </div>
        ))}
      </dl>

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
