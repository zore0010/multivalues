import { DIAL_ORDER } from '../lib/scoring';
import type { AxisResult } from '../lib/scoring';
import type { Question } from '../lib/types';
import { AXIS_GROUP, AXIS_ICON } from '../lib/palette';
import { Icon } from './Icon';

interface QuizProps {
  question: Question;
  index: number;
  total: number;
  selected: number | undefined;
  axes: AxisResult[];
  /** One flag per statement, in order: has it been answered? */
  done: boolean[];
  canGoBack: boolean;
  onAnswer: (value: number) => void;
  onBack: () => void;
  onExit: () => void;
}

/** Left-hand status mark for each answer: agree, neutral, disagree. */
function statusIcon(value: number): string {
  if (value > 0) return 'check';
  if (value < 0) return 'x';
  return 'minus';
}

function sentiment(value: number): 'agree' | 'neutral' | 'disagree' {
  if (value > 0) return 'agree';
  if (value < 0) return 'disagree';
  return 'neutral';
}

export function Quiz({
  question,
  index,
  total,
  selected,
  axes,
  done,
  canGoBack,
  onAnswer,
  onBack,
  onExit,
}: QuizProps) {
  const current = axes.find((a) => a.id === question.axis);
  const answered = done.filter(Boolean).length;
  const percent = Math.round((answered / total) * 100);
  const group = (AXIS_GROUP[question.axis] ?? '').toUpperCase();
  const category = current?.name ? `${group} · ${current.name}` : group;
  const number = String(index + 1).padStart(2, '0');

  return (
    <section className="quiz">
      <div className="quiz-progress">
        <div className="quiz-meta">
          <span>
            Question <strong>{index + 1}</strong> of {total}
          </span>
          <span>{percent}% complete</span>
        </div>
        <div
          className="quiz-bar"
          role="progressbar"
          aria-label="Test progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          {Array.from({ length: total }, (_, i) => {
            const state = i === index ? 'current' : done[i] ? 'done' : 'todo';
            return <span key={i} className={`quiz-seg ${state}`} aria-hidden="true" />;
          })}
        </div>
      </div>

      <article className="question-card">
        <span className="question-watermark" aria-hidden="true">
          {number}
        </span>

        <div className="question-badges">
          <span className="badge badge-category">
            <span className="badge-dot">
              <Icon name={AXIS_ICON[question.axis]} size={14} />
            </span>
            {category}
          </span>

          <details className="badge badge-help">
            <summary>
              <span className="badge-dot">
                <Icon name="question-mark" size={13} />
              </span>
              How it works
            </summary>
            <p>
              Pick the answer closest to your view. Each statement feeds one of twelve axes, and
              your answers stay in this browser until you clear them.
            </p>
          </details>
        </div>

        <h1 className="question-text">{question.text}</h1>

        <div className="options" role="radiogroup" aria-label="Your answer">
          {DIAL_ORDER.map((option, i) => {
            const isSelected = selected === option.value;
            const tone = sentiment(option.value);
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${option.label} (key ${i + 1})`}
                className={`option ${tone}${isSelected ? ' selected' : ''}`}
                onClick={() => onAnswer(option.value)}
              >
                <span className="option-status">
                  <Icon name={statusIcon(option.value)} size={18} />
                </span>
                <span className="option-label">{option.label}</span>
                <kbd className="option-key" aria-hidden="true">
                  {i + 1}
                </kbd>
                <span className="option-radio" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </article>

      <div className="nav">
        <button type="button" className="text-button" onClick={onBack} disabled={!canGoBack}>
          Back
        </button>
        <button type="button" className="text-button" onClick={onExit}>
          Save and leave
        </button>
      </div>
    </section>
  );
}
