import { useState } from 'react';
import type { CSSProperties } from 'react';
import { FileImage, FileText, RotateCcw, ArrowLeft } from 'lucide-react';
import { describeAxis, type AxisResult, type Strength } from '../lib/scoring';
import { compassPoint, overallSummary } from '../lib/summary';
import { visualFor } from '../lib/axes';
import { saveAsImage, saveAsPdf } from '../lib/export';
import { Compass } from './Compass';

interface ResultsProps {
  axes: AxisResult[];
  onBack: () => void;
  onRestart: () => void;
}

const STRENGTH_LEVELS: Strength[] = ['Centrist', 'Moderate', 'Strong', 'Very strong'];

function StrengthMeter({ strength }: { strength: Strength }) {
  const level = STRENGTH_LEVELS.indexOf(strength);
  return (
    <span className="strength" aria-hidden="true">
      {STRENGTH_LEVELS.map((name, i) => (
        <span key={name} className={i <= level && level >= 0 ? 'bar on' : 'bar'} />
      ))}
    </span>
  );
}

export function Results({ axes, onBack, onRestart }: ResultsProps) {
  const [exporting, setExporting] = useState<'image' | 'pdf' | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const point = compassPoint(axes);
  const summary = overallSummary(axes);

  async function runExport(kind: 'image' | 'pdf') {
    setExporting(kind);
    setExportError(null);
    try {
      if (kind === 'image') await saveAsImage(axes);
      else await saveAsPdf(axes);
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : 'Something went wrong while saving. Try again.',
      );
    } finally {
      setExporting(null);
    }
  }

  return (
    <section className="results">
      <h1 className="title">Your results</h1>

      <div className="profile">
        <Compass point={point} />
        <div className="profile-text">
          {summary.map((line) => (
            <p key={line} className="summary">{line}</p>
          ))}
          <p className="note">The compass places economy left to right and governance bottom to top.</p>
        </div>
      </div>

      <div className="export" role="group" aria-label="Save your results">
        <button type="button" className="primary" onClick={() => runExport('image')} disabled={exporting !== null}>
          <FileImage size={18} aria-hidden="true" />
          {exporting === 'image' ? 'Making image…' : 'Save as image'}
        </button>
        <button type="button" className="secondary" onClick={() => runExport('pdf')} disabled={exporting !== null}>
          <FileText size={18} aria-hidden="true" />
          {exporting === 'pdf' ? 'Making PDF…' : 'Save as PDF'}
        </button>
      </div>
      {exportError && <p className="error" role="alert">{exportError}</p>}

      <div className="axis-list">
        {axes.map((r) => {
          const { icon: Icon, token } = visualFor(r.id);
          return (
            <section
              key={r.id}
              className="axis"
              style={{ '--tone': token } as CSSProperties}
              aria-labelledby={`axis-${r.id}`}
            >
              <header className="axis-head">
                <span className="axis-chip" aria-hidden="true">
                  <Icon size={20} strokeWidth={1.75} />
                </span>
                <h2 id={`axis-${r.id}`}>{r.name}</h2>
                <span className="axis-strength">
                  <StrengthMeter strength={r.strength} />
                  <span>{r.strength}</span>
                </span>
              </header>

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
                <span><strong>{r.labelA}</strong> {r.shareA}%</span>
                <span>{r.shareB}% <strong>{r.labelB}</strong></span>
              </div>

              <p className="band">{describeAxis(r)}</p>
            </section>
          );
        })}
      </div>

      <div className="nav">
        <button type="button" className="text-button" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> Review answers
        </button>
        <button type="button" className="text-button" onClick={onRestart}>
          <RotateCcw size={16} aria-hidden="true" /> Start over
        </button>
      </div>

      <p className="note">
        This is a quiz for reflection. It is not a scientific measurement and not voting advice.
      </p>
    </section>
  );
}
