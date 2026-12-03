import { DIAL_ORDER, SCALE } from '../lib/scoring';
import type { AxisResult } from '../lib/scoring';
import type { Question } from '../lib/types';
import { visualFor } from '../lib/axes';

interface QuizProps {
  question: Question;
  index: number;
  total: number;
  selected: number | undefined;
  axes: AxisResult[];
  canGoBack: boolean;
  onAnswer: (value: number) => void;
  onBack: () => void;
  onExit: () => void;
}

export function Quiz({
  question,
  index,
  total,
  selected,
  axes,
  canGoBack,
  onAnswer,
  onBack,
  onExit,
}: QuizProps) {
  const current = axes.find((a) => a.id === question.axis);
  const { icon: Icon, token } = visualFor(question.axis);
  const selectedLabel = SCALE.find((s) => s.value === selected)?.label;

  return (
    <section className="quiz" style={{ '--tone': token } as React.CSSProperties}>
      <div className="quiz-top">
        <span className="axis-tag">
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
          {current?.name}
        </span>
        <span className="progress-text">{index + 1} of {total}</span>
      </div>

      <div className="segments" role="progressbar" aria-label="Progress through the four axes" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + 1}>
        {axes.map((a) => {
          const share = a.total === 0 ? 0 : (a.answered / a.total) * 100;
          const isCurrent = a.id === question.axis;
          return (
            <span key={a.id} className={isCurrent ? 'segment current' : 'segment'} style={{ '--tone': visualFor(a.id).token } as React.CSSProperties}>
              <span className="segment-fill" style={{ width: `${share}%` }} />
            </span>
          );
        })}
      </div>

      <h1 className="statement">{question.text}</h1>

      <div className="dial" role="radiogroup" aria-label="Your answer">
        {DIAL_ORDER.map((option, i) => {
          const key = i + 1;
          const isSelected = selected === option.value;
          const magnitude = Math.abs(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${option.label} (key ${key})`}
              className={isSelected ? 'dial-option selected' : 'dial-option'}
              onClick={() => onAnswer(option.value)}
            >
              <span className={`dot mag-${magnitude}`} aria-hidden="true" />
              <kbd aria-hidden="true">{key}</kbd>
            </button>
          );
        })}
      </div>
      <div className="dial-ends" aria-hidden="true">
        <span>Strongly disagree</span>
        <span className="dial-selected">{selectedLabel ?? 'Choose an answer'}</span>
        <span>Strongly agree</span>
      </div>

      <div className="nav">
        <button type="button" className="text-button" onClick={onBack} disabled={!canGoBack}>
          Back
        </button>
        <button type="button" className="text-button" onClick={onExit}>
          Save and exit
        </button>
      </div>
    </section>
  );
}
