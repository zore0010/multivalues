import { useState } from 'react';
import type { CSSProperties } from 'react';
import { describeAxis, type AxisResult } from '../lib/scoring';
import { overallSummary } from '../lib/summary';
import { saveAsImage, saveAsPdf } from '../lib/export';
import { Cross } from './Cross';
import { Glyph } from './Glyph';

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
        <Cross results={axes} />
      </div>

      <div className="reading">
        {summary.map((line) => (
          <p key={line} className="summary">{line}</p>
        ))}
        <p className="how">
          Each line is one axis. The mark shows where your answers fall between its two poles.
        </p>
      </div>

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
        {axes.map((r) => (
          <section key={r.id} className="row" aria-labelledby={`row-${r.id}`}>
            <header className="row-head">
              <Glyph id={r.id} size={20} />
              <h2 id={`row-${r.id}`}>{r.name}</h2>
              <span className="strength-word">{r.strength}</span>
            </header>

            <div
              className="split"
              role="img"
              aria-label={`${r.labelA} ${r.shareA} percent, ${r.labelB} ${r.shareB} percent`}
              style={{ '--a': `${r.shareA}%` } as CSSProperties}
            >
              <span className="split-a" />
            </div>
            <div className="split-labels" aria-hidden="true">
              <span>{r.labelA} {r.shareA}%</span>
              <span>{r.shareB}% {r.labelB}</span>
            </div>

            <p className="sentence">{describeAxis(r)}</p>
          </section>
        ))}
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
