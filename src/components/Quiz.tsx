import { SCALE } from '../lib/scoring';
import type { Question } from '../lib/types';

interface QuizProps {
  question: Question;
  index: number;
  total: number;
  selected: number | undefined;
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
  canGoBack,
  onAnswer,
  onBack,
  onExit,
}: QuizProps) {
  const percent = ((index + 1) / total) * 100;

  return (
    <section className="quiz">
      <div
        className="progress"
        role="progressbar"
        aria-label="Test progress"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={index + 1}
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="progress-text">Statement {index + 1} of {total}</p>

      <h1 className="statement">{question.text}</h1>

      <div className="scale" role="radiogroup" aria-label="Your answer">
        {SCALE.map((option, i) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected === option.value}
            className={selected === option.value ? 'option selected' : 'option'}
            onClick={() => onAnswer(option.value)}
          >
            <span>{option.label}</span>
            <kbd aria-hidden="true">{i + 1}</kbd>
          </button>
        ))}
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
