import { useState } from 'react';
import { describeAxis, type AxisResult } from '../lib/scoring';
import { overallSummary } from '../lib/summary';
import { AXIS_ICON, groupTone, poleTone } from '../lib/palette';
import { saveAsImage, saveAsPdf } from '../lib/export';
import { Wheel } from './Wheel';
import { IdeologyMatches } from './IdeologyMatches';
import { Matches } from './Matches';
import { Related } from './Related';
import { Icon } from './Icon';

interface ResultsProps {
  axes: AxisResult[];
  onBack: () => void;
  onRestart: () => void;
}

export function Results({ axes, onBack, onRestart }: ResultsProps) {
  const [busy, setBusy] = useState<'image' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const summary = overallSummary(axes);

  async function run(kind: 'image' | 'pdf') {
    setBusy(kind);
    setError(null);
    try {
      if (kind === 'image') await saveAsImage(axes);
      else await saveAsPdf(axes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The file could not be made. Try again.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="results">
      <h1 className="title">Your results</h1>

      <div className="figure">
        <Wheel results={axes} />
      </div>

      <div className="reading">
        {summary.map((line) => (
          <p key={line} className="summary">{line}</p>
        ))}
        <p className="how">
          Each spoke is one axis. Its length, colour and icon show the pole your answers lean
          toward. The arcs mark the four groups: economy, state, society and world.
        </p>
      </div>

      <IdeologyMatches results={axes} />

      <Matches results={axes} />

      <div className="export">
        <button type="button" className="primary" onClick={() => run('image')} disabled={busy !== null}>
          {busy === 'image' ? 'Making image' : 'Save image'}
        </button>
        <button type="button" className="secondary" onClick={() => run('pdf')} disabled={busy !== null}>
          {busy === 'pdf' ? 'Making PDF' : 'Save PDF'}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="rows">
        {axes.map((r) => {
          const leadSide = r.leader === 'a' ? 'a' : r.leader === 'b' ? 'b' : null;
          return (
            <section key={r.id} className="row" aria-labelledby={`row-${r.id}`}>
              <header className="row-head">
                <span className="axis-icon" style={{ color: groupTone(r.id) }}>
                  <Icon name={AXIS_ICON[r.id]} size={28} />
                </span>
                <h2 id={`row-${r.id}`}>{r.name}</h2>
                <span
                  className="strength-word"
                  style={leadSide ? { color: poleTone(r.id, leadSide) } : undefined}
                >
                  {r.strength}
                </span>
              </header>

              <div
                className="split"
                role="img"
                aria-label={`${r.labelA} ${r.shareA} percent, ${r.labelB} ${r.shareB} percent`}
              >
                <span className="split-a" style={{ width: `${r.shareA}%`, background: poleTone(r.id, 'a') }} />
                <span className="split-b" style={{ width: `${r.shareB}%`, background: poleTone(r.id, 'b') }} />
              </div>
              <div className="split-labels" aria-hidden="true">
                <span style={{ color: poleTone(r.id, 'a') }}>{r.labelA} {r.shareA}%</span>
                <span style={{ color: poleTone(r.id, 'b') }}>{r.shareB}% {r.labelB}</span>
              </div>

              <p className="sentence">{describeAxis(r)}</p>

              <Related result={r} />
            </section>
          );
        })}
      </div>

      <div className="nav">
        <button type="button" className="text-button" onClick={onBack}>
          Review answers
        </button>
        <button type="button" className="text-button" onClick={onRestart}>
          Start over
        </button>
      </div>

      <p className="note">
        A quiz for reflection. It is not a scientific measurement and not voting advice.
      </p>
    </section>
  );
}
